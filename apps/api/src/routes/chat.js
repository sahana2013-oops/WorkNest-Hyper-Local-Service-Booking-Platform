import express from 'express';
import { Conversation, Message, Booking } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { sendError, wrap } from '../util.js';
import { emitToBooking } from '../socket.js';

const router = express.Router();

// Get conversation & messages for a booking
router.get(
  '/booking/:bookingId',
  auth('Worker', 'Customer', 'Admin'),
  wrap(async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Booking not found');
    }

    // Verify caller is participant or admin
    const userId = req.user.id;
    if (
      req.user.role !== 'Admin' &&
      String(booking.posterId) !== userId &&
      String(booking.workerId) !== userId
    ) {
      return sendError(res, 403, 'FORBIDDEN', 'You are not a participant in this booking');
    }

    let conv = await Conversation.findOne({ bookingId });
    if (!conv) {
      conv = await Conversation.create({
        bookingId,
        participants: [booking.posterId, booking.workerId],
      });
    }

    const messages = await Message.find({ conversationId: conv._id })
      .populate('senderId', 'name avatarUrl role')
      .sort({ createdAt: 1 })
      .limit(100);

    res.json({ ok: true, conversation: conv, messages });
  })
);

// Send message via REST
router.post(
  '/booking/:bookingId',
  auth('Worker', 'Customer', 'Admin'),
  wrap(async (req, res) => {
    const { bookingId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return sendError(res, 400, 'INVALID_INPUT', 'Message text cannot be empty');
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return sendError(res, 404, 'BOOKING_NOT_FOUND', 'Booking not found');
    }

    const userId = req.user.id;
    if (
      req.user.role !== 'Admin' &&
      String(booking.posterId) !== userId &&
      String(booking.workerId) !== userId
    ) {
      return sendError(res, 403, 'FORBIDDEN', 'You are not a participant in this booking');
    }

    let conv = await Conversation.findOne({ bookingId });
    if (!conv) {
      conv = await Conversation.create({
        bookingId,
        participants: [booking.posterId, booking.workerId],
      });
    }

    const msg = await Message.create({
      conversationId: conv._id,
      senderId: userId,
      text: text.trim(),
    });

    await Conversation.findByIdAndUpdate(conv._id, { lastMessageAt: new Date() });

    const populated = await Message.findById(msg._id).populate('senderId', 'name avatarUrl role');

    // Notify connected sockets in room
    emitToBooking(bookingId, 'chat:message', { bookingId, message: populated });

    res.status(201).json({ ok: true, message: populated });
  })
);

export default router;
