import express from 'express';
import { Booking, Gig, Rating, WorkerProfile } from '../models/index.js';
import { checkStatusChange, checkRating } from '../engines/ruleEngine.js';
import { auth } from '../middleware/auth.js';
import { sendError, wrap, failResponse } from '../util.js';

const router = express.Router();

const mine = (req) =>
  req.user.role === 'Worker' ? { workerId: req.user.id } : { posterId: req.user.id };

router.get(
  '/mine',
  auth('Worker', 'Customer'),
  wrap(async (req, res) => {
    const bs = await Booking.find(mine(req))
      .populate('gigId', 'title city budget startTime durationHours address')
      .populate('workerId posterId', 'name avatarUrl email phone')
      .sort({ createdAt: -1 });
    const rated = await Rating.find({
      bookingId: { $in: bs.map((b) => b._id) },
      raterId: req.user.id,
    }).select('bookingId score');
    const doneMap = Object.fromEntries(rated.map((r) => [String(r.bookingId), r.score]));
    res.json({
      ok: true,
      bookings: bs.map((b) => ({
        ...b.toObject(),
        rated: doneMap[String(b._id)] !== undefined,
        myRatingScore: doneMap[String(b._id)] ?? null,
      })),
    });
  })
);

const load = async (req, res) => {
  const b = await Booking.findOne({ _id: req.params.id, ...mine(req) });
  if (!b) {
    sendError(res, 404, 'BOOKING_NOT_FOUND', 'Booking not found.');
    return null;
  }
  return b;
};

// FR-16 status lifecycle (R-13), with who and when
router.patch(
  '/:id/status',
  auth('Worker', 'Customer'),
  wrap(async (req, res) => {
    const b = await load(req, res);
    if (!b) return;
    const chk = checkStatusChange(b.status, req.body.status);
    if (!chk.valid) return failResponse(res, chk.results);
    b.status = req.body.status;
    b.history.push({ status: b.status, by: req.user.id, at: new Date() });
    if (b.status === 'In-Progress') {
      b.startedAt = new Date();
    }
    if (b.status === 'Completed') {
      b.completedAt = new Date();
      await Gig.findByIdAndUpdate(b.gigId, { status: 'Completed' });
      await WorkerProfile.updateOne({ userId: b.workerId }, { $inc: { completedJobs: 1, earningsTotal: b.amount || 0 } });
    }
    await b.save();
    res.json({ ok: true, booking: b });
  })
);

// FR-17 payment status only (no in-app payment / Razorpay checkout)
router.patch(
  '/:id/payment',
  auth('Customer'),
  wrap(async (req, res) => {
    const b = await load(req, res);
    if (!b) return;
    if (!['Pending', 'Paid'].includes(req.body.paymentStatus)) {
      return sendError(res, 400, 'INVALID_INPUT', 'Payment status must be Pending or Paid.');
    }
    b.paymentStatus = req.body.paymentStatus;
    await b.save();
    res.json({ ok: true, booking: b });
  })
);

// FR-18 / FR-19 two-way rating (R-08, R-09, R-10); updates the worker's average
router.post(
  '/:id/rating',
  auth('Worker', 'Customer'),
  wrap(async (req, res) => {
    const b = await load(req, res);
    if (!b) return;
    const score = Number(req.body.score);
    const existing = await Rating.findOne({ bookingId: b._id, raterId: req.user.id });
    const chk = checkRating({ score, comment: req.body.comment }, b, !!existing);
    if (!chk.valid) return failResponse(res, chk.results);
    const ratee = req.user.role === 'Worker' ? b.posterId : b.workerId;
    await Rating.create({
      bookingId: b._id,
      raterId: req.user.id,
      rateeId: ratee,
      score,
      comment: req.body.comment,
    });
    if (req.user.role === 'Customer') {
      const rs = await Rating.find({ rateeId: ratee }).select('score');
      await WorkerProfile.updateOne(
        { userId: ratee },
        { ratingCount: rs.length, ratingAvg: rs.reduce((s, r) => s + r.score, 0) / rs.length }
      );
    }
    res.status(201).json({ ok: true, warnings: chk.warnings });
  })
);

export default router;
