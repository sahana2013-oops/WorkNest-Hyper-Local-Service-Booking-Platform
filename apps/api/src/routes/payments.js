import express from 'express';
import { Payment, Booking, User } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { sendError, wrap } from '../util.js';
import { createOrder, verifyPaymentSignature } from '../services/providers/paymentProvider.js';
import { emitToBooking } from '../socket.js';

const router = express.Router();

// 1. Create Payment Order
router.post(
  '/create-order',
  auth('Customer'),
  wrap(async (req, res) => {
    const { bookingId } = req.body;
    if (!bookingId) {
      return sendError(res, 400, 'INVALID_INPUT', 'bookingId is required');
    }

    const booking = await Booking.findOne({ _id: bookingId, posterId: req.user.id });
    if (!booking) {
      return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Booking not found or not owned by you');
    }

    if (booking.paymentStatus === 'Paid') {
      return sendError(res, 400, 'ALREADY_PAID', 'This booking is already paid');
    }

    const amount = booking.amount || 500;
    const order = await createOrder({
      bookingId: booking._id,
      amount,
      notes: {
        bookingId: String(booking._id),
        posterId: String(req.user.id),
      },
    });

    // Create or update pending payment record
    const payment = await Payment.findOneAndUpdate(
      { bookingId: booking._id, status: 'Pending' },
      {
        bookingId: booking._id,
        payerId: req.user.id,
        payeeId: booking.workerId,
        amount,
        currency: order.currency,
        razorpayOrderId: order.id,
      },
      { upsert: true, new: true }
    );

    res.json({
      ok: true,
      order,
      paymentId: payment._id,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock',
    });
  })
);

// 2. Verify Payment Signature
router.post(
  '/verify',
  auth('Customer'),
  wrap(async (req, res) => {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!bookingId || !razorpayOrderId) {
      return sendError(res, 400, 'INVALID_INPUT', 'Missing payment verification details');
    }

    const booking = await Booking.findOne({ _id: bookingId, posterId: req.user.id });
    if (!booking) {
      return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Booking not found');
    }

    const valid = verifyPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId || `pay_mock_${Date.now()}`,
      signature: razorpaySignature || 'mock_valid_signature',
    });

    if (!valid) {
      return sendError(res, 400, 'PAYMENT_VERIFICATION_FAILED', 'Invalid payment signature');
    }

    // Update payment record
    await Payment.findOneAndUpdate(
      { razorpayOrderId },
      {
        status: 'Paid',
        razorpayPaymentId: razorpayPaymentId || `pay_mock_${Date.now()}`,
        razorpaySignature,
      }
    );

    // Atomically mark booking as Paid
    booking.paymentStatus = 'Paid';
    await booking.save();

    // Emit live socket event to booking room
    emitToBooking(bookingId, 'payment:success', {
      bookingId,
      amount: booking.amount,
      paymentStatus: 'Paid',
    });

    res.json({ ok: true, booking });
  })
);

// 3. Idempotent Payment Webhook
router.post(
  '/webhook',
  wrap(async (req, res) => {
    const event = req.body;
    const eventId = event?.id || req.headers['x-razorpay-event-id'];

    if (!eventId) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    // Idempotency check
    const existing = await Payment.findOne({ idempotencyKey: eventId });
    if (existing) {
      return res.status(200).json({ ok: true, duplicate: true });
    }

    if (event?.event === 'payment.captured' || event?.event === 'order.paid') {
      const orderId = event.payload?.payment?.entity?.order_id || event.payload?.order?.entity?.id;
      if (orderId) {
        const payment = await Payment.findOneAndUpdate(
          { razorpayOrderId: orderId },
          {
            status: 'Paid',
            idempotencyKey: eventId,
            razorpayPaymentId: event.payload?.payment?.entity?.id,
          },
          { new: true }
        );

        if (payment) {
          await Booking.findByIdAndUpdate(payment.bookingId, { paymentStatus: 'Paid' });
          emitToBooking(String(payment.bookingId), 'payment:success', {
            bookingId: payment.bookingId,
            paymentStatus: 'Paid',
          });
        }
      }
    }

    res.status(200).json({ ok: true, received: true });
  })
);

export default router;
