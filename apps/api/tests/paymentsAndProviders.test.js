import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import connect from '../src/config/db.js';
import { User, Booking, Gig, Payment } from '../src/models/index.js';
import { createOrder, verifyPaymentSignature } from '../src/services/providers/paymentProvider.js';
import { uploadBuffer } from '../src/services/providers/uploadProvider.js';
import { sendEmail } from '../src/services/providers/notificationProvider.js';

let customerToken;
let customerId;
let workerId;
let testBookingId;

beforeAll(async () => {
  await connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest');

  // Customer login
  const custRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'customer@worknest.in', password: 'Demo@1234' });
  customerToken = custRes.body.token;
  customerId = custRes.body.user.id;

  // Find worker
  const worker = await User.findOne({ role: 'Worker' });
  workerId = worker._id;

  // Create a gig & booking for testing
  const gig = await Gig.create({
    posterId: customerId,
    title: 'Test Payment Gig',
    description: 'Testing payment flows and webhook handlers',
    category: 'Home Services',
    requiredSkill: 'Cleaning',
    city: 'Bangalore',
    durationHours: 3,
    budget: 650,
    startTime: new Date(Date.now() + 86400000),
    status: 'Booked',
    location: { type: 'Point', coordinates: [77.5946, 12.9716] },
  });

  const booking = await Booking.create({
    gigId: gig._id,
    posterId: customerId,
    workerId,
    amount: 650,
    status: 'Assigned',
    paymentStatus: 'Pending',
    history: [{ status: 'Assigned', by: customerId, at: new Date() }],
  });
  testBookingId = booking._id;
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Phase 7: Providers & Payments', () => {
  test('PaymentProvider creates order in zero-key mock fallback mode', async () => {
    const order = await createOrder({ bookingId: testBookingId, amount: 650 });
    expect(order).toBeDefined();
    expect(order.id).toMatch(/^order_mock_/);
    expect(order.amount).toBe(65000); // 650 * 100 paise
    expect(order.isMock).toBe(true);
  });

  test('PaymentProvider verifies mock payment signature deterministically', () => {
    const valid = verifyPaymentSignature({
      orderId: 'order_mock_12345678',
      paymentId: 'pay_mock_12345678',
      signature: 'mock_valid_signature',
    });
    expect(valid).toBe(true);
  });

  test('POST /api/payments/create-order creates order and pending payment record', async () => {
    const res = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId: testBookingId });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.order.id).toBeDefined();
    expect(res.body.paymentId).toBeDefined();
  });

  test('POST /api/payments/verify marks booking and payment as Paid', async () => {
    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId: testBookingId });

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        bookingId: testBookingId,
        razorpayOrderId: orderRes.body.order.id,
        razorpayPaymentId: 'pay_mock_verified',
        razorpaySignature: 'mock_valid_signature',
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.ok).toBe(true);
    expect(verifyRes.body.booking.paymentStatus).toBe('Paid');

    const updatedBooking = await Booking.findById(testBookingId);
    expect(updatedBooking.paymentStatus).toBe('Paid');
  });

  test('POST /api/payments/webhook handles payment events with idempotency', async () => {
    const orderId = `order_mock_test_webhook_${Date.now()}`;
    const eventId = `evt_test_${Date.now()}`;
    const payload = {
      id: eventId,
      event: 'order.paid',
      payload: {
        order: {
          entity: {
            id: orderId,
          },
        },
      },
    };

    // Pre-create pending payment for this order
    await Payment.create({
      bookingId: testBookingId,
      payerId: customerId,
      payeeId: workerId,
      amount: 650,
      razorpayOrderId: orderId,
      status: 'Pending',
    });

    // First call: processed
    const res1 = await request(app).post('/api/payments/webhook').send(payload);
    expect(res1.status).toBe(200);
    expect(res1.body.ok).toBe(true);
    expect(res1.body.received).toBe(true);

    // Second call: recognized as duplicate
    const res2 = await request(app).post('/api/payments/webhook').send(payload);
    expect(res2.status).toBe(200);
    expect(res2.body.ok).toBe(true);
    expect(res2.body.duplicate).toBe(true);
  });

  test('UploadProvider writes to disk and returns static URL in zero-key mode', async () => {
    const buffer = Buffer.from('test worknest image file content');
    const result = await uploadBuffer(buffer, 'test.txt', 'text/plain');
    expect(result.url).toMatch(/\/uploads\/.*\.txt/);
    expect(result.provider).toBe('local_disk');
  });

  test('NotificationProvider logs email dispatch cleanly in zero-key fallback mode', async () => {
    const res = await sendEmail({
      to: 'customer@worknest.in',
      subject: 'Booking Confirmed',
      text: 'Your gig has been booked!',
    });
    expect(res.ok).toBe(true);
    expect(res.provider).toBe('console');
  });
});
