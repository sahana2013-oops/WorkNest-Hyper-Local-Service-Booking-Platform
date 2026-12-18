import express from 'express';
import { Gig, Application, Booking, PricingRecommendation, User } from '../models/index.js';
import { checkGig, checkWage, checkApplication, checkBooking } from '../engines/ruleEngine.js';
import { loadParams, busyFor, rank } from '../engines/index.js';
import { suggestWage } from '../engines/pricingClient.js';
import { auth } from '../middleware/auth.js';
import { sendError, wrap, failResponse } from '../util.js';

const router = express.Router();
const publicGig = '-location -__v'; // NFR-06: exact coordinates are never exposed
const paramsOr500 = async (res) => {
  try {
    return await loadParams();
  } catch (e) {
    sendError(res, 500, 'PARAM_NOT_FOUND', e.message);
    return null;
  }
};

// Wage preview used by the post form (FR-08). 504 means "wage unavailable, manual wage allowed".
router.post(
  '/suggest-wage',
  auth('Customer'),
  wrap(async (req, res) => {
    const { category, requiredSkill, durationHours, urgency, startTime } = req.body;
    if (!requiredSkill || !durationHours || !urgency || !startTime) {
      return sendError(res, 400, 'INVALID_INPUT', 'Skill, duration, urgency and start time are needed.');
    }
    const w = await suggestWage({ category, requiredSkill, durationHours, urgency, startTime });
    if (!w) {
      return sendError(res, 504, 'PRICING_TIMEOUT', 'Suggested wage is unavailable. You can enter a wage manually.');
    }
    res.json({ ok: true, ...w });
  })
);

// FR-06 / FR-07 post a gig
router.post(
  '/',
  auth('Customer'),
  wrap(async (req, res) => {
    const P = await paramsOr500(res);
    if (!P) return;
    const b = req.body;
    const chk = checkGig(b, P);
    if (!chk.valid) return failResponse(res, chk.results);
    const w = await suggestWage(b);
    const budget = Number(b.budget || (w && w.suggestedWage));
    if (!(budget > 0)) {
      return sendError(res, 400, 'MISSING_FIELD', 'Please enter a wage (suggested wage was unavailable).', 'R-05');
    }
    const warnings = [...chk.warnings, checkWage(budget, w && w.suggestedWage, P)].filter(
      (r) => r.outcome === 'WARN'
    );
    const gig = await Gig.create({
      posterId: req.user.id,
      title: b.title,
      description: b.description,
      category: b.category,
      requiredSkill: b.requiredSkill,
      city: b.city,
      address: b.address || '',
      location: { type: 'Point', coordinates: [Number(b.location.lng), Number(b.location.lat)] },
      durationHours: Number(b.durationHours),
      startTime: new Date(b.startTime),
      urgency: b.urgency,
      budget,
      suggestedWage: w ? w.suggestedWage : undefined,
    });
    if (w) {
      await PricingRecommendation.create({
        gigId: gig._id,
        suggestedWage: w.suggestedWage,
        factors: w.factors,
        paramId: w.paramId,
      });
    }
    res.status(201).json({ ok: true, gig: { _id: gig._id }, suggestedWage: w && w.suggestedWage, warnings });
  })
);

// FR-13 browse open gigs
router.get(
  '/',
  wrap(async (req, res) => {
    const q = { status: 'Open' };
    if (req.query.category) {
      const escCat = String(req.query.category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const catCond = [
        { category: req.query.category },
        { category: new RegExp(escCat, 'i') },
        { requiredSkill: new RegExp(escCat, 'i') },
      ];
      if (q.$or) {
        q.$and = [{ $or: q.$or }, { $or: catCond }];
        delete q.$or;
      } else {
        q.$or = catCond;
      }
    }
    if (req.query.city) q.city = req.query.city;
    if (req.query.q) {
      const escaped = String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      q.$or = ['title', 'description', 'requiredSkill'].map((f) => ({
        [f]: new RegExp(escaped, 'i'),
      }));
    }
    const gigs = await Gig.find(q)
      .select(publicGig)
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('posterId', 'name')
      .lean();
    const counts = await Application.aggregate([
      { $match: { gigId: { $in: gigs.map((g) => g._id) } } },
      { $group: { _id: '$gigId', n: { $sum: 1 } } },
    ]);
    const n = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json({
      ok: true,
      gigs: gigs.map((g) => ({
        ...g,
        poster: g.posterId && g.posterId.name,
        applicants: n[String(g._id)] || 0,
      })),
    });
  })
);

router.get(
  '/mine',
  auth('Customer'),
  wrap(async (req, res) =>
    res.json({
      ok: true,
      gigs: await Gig.find({ posterId: req.user.id }).select(publicGig).sort({ createdAt: -1 }),
    })
  )
);

router.get(
  '/applications/mine',
  auth('Worker'),
  wrap(async (req, res) =>
    res.json({
      ok: true,
      applications: await Application.find({ workerId: req.user.id })
        .populate('gigId', 'title city budget status')
        .sort({ createdAt: -1 }),
    })
  )
);

const ownGig = async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig || String(gig.posterId) !== req.user.id) {
    sendError(res, 404, 'GIG_NOT_FOUND', 'Gig not found.');
    return null;
  }
  return gig;
};

// I-2 search and rank (FR-09 to FR-12)
router.get(
  '/:id/rank',
  auth('Customer'),
  wrap(async (req, res) => {
    const gig = await ownGig(req, res);
    if (!gig) return;
    if (gig.status !== 'Open') return sendError(res, 409, 'GIG_NOT_OPEN', 'This gig is no longer open.');
    try {
      res.json({ ok: true, ...(await rank(gig, req.query.radiusKm && Number(req.query.radiusKm))) });
    } catch (e) {
      if (e.code === 'PARAM_NOT_FOUND') return sendError(res, 500, e.code, e.message);
      throw e;
    }
  })
);

router.get(
  '/:id/applications',
  auth('Customer'),
  wrap(async (req, res) => {
    const gig = await ownGig(req, res);
    if (!gig) return;
    res.json({
      ok: true,
      applications: await Application.find({ gigId: gig._id }).populate('workerId', 'name'),
    });
  })
);

// Get single gig detail
router.get(
  '/:id',
  wrap(async (req, res) => {
    const gig = await Gig.findById(req.params.id).populate('posterId', 'name avatarUrl').lean();
    if (!gig) return sendError(res, 404, 'GIG_NOT_FOUND', 'Gig not found.');
    const appCount = await Application.countDocuments({ gigId: gig._id });
    res.json({
      ok: true,
      gig: {
        ...gig,
        poster: gig.posterId ? gig.posterId.name : null,
        posterAvatar: gig.posterId ? gig.posterId.avatarUrl : null,
        applicants: appCount,
      },
    });
  })
);

// FR-14 apply (R-15)
router.post(
  '/:id/apply',
  auth('Worker'),
  wrap(async (req, res) => {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return sendError(res, 404, 'GIG_NOT_FOUND', 'Gig not found.');
    if (gig.status !== 'Open') return sendError(res, 409, 'GIG_NOT_OPEN', 'This gig is no longer open.');
    const chk = checkApplication(
      gig,
      req.user.id,
      await Application.findOne({ gigId: gig._id, workerId: req.user.id })
    );
    if (!chk.valid) return failResponse(res, chk.results);
    await Application.create({ gigId: gig._id, workerId: req.user.id, message: req.body.message });
    res.status(201).json({ ok: true });
  })
);

// FR-15 select and book (R-14) - Race-Safe with Atomic Status Transition & Overlap Check
router.post(
  '/:id/book',
  auth('Customer'),
  wrap(async (req, res) => {
    const gig = await ownGig(req, res);
    if (!gig) return;
    if (gig.status !== 'Open') return sendError(res, 409, 'GIG_NOT_OPEN', 'This gig is no longer open.');

    const worker = await User.findOne({ _id: req.body.workerId, role: 'Worker', suspended: false });
    if (!worker) return sendError(res, 404, 'WORKER_NOT_FOUND', 'Worker not found.');

    // 1. Atomic reservation guard: only one concurrent caller can change status from Open -> Booked
    const lockedGig = await Gig.findOneAndUpdate(
      { _id: gig._id, status: 'Open' },
      { $set: { status: 'Booked' } },
      { new: true }
    );
    if (!lockedGig) {
      return sendError(res, 409, 'GIG_NOT_OPEN', 'This gig is no longer open or was already booked.');
    }

    // 2. Check overlap against existing bookings for the worker (R-14)
    const busy = await busyFor(worker._id);
    const chk = checkBooking(gig, busy);
    if (!chk.valid) {
      // Revert gig status back to Open if worker overlap failed
      await Gig.findByIdAndUpdate(gig._id, { $set: { status: 'Open' } });
      return failResponse(res, chk.results);
    }

    // 3. Persist booking and update applications
    const booking = await Booking.create({
      gigId: gig._id,
      posterId: gig.posterId,
      workerId: worker._id,
      amount: gig.budget || 0,
      history: [{ status: 'Assigned', by: req.user.id, at: new Date() }],
    });

    await Application.updateMany({ gigId: gig._id }, { status: 'Not selected' });
    await Application.updateOne({ gigId: gig._id, workerId: worker._id }, { status: 'Selected' });

    res.status(201).json({ ok: true, booking });
  })
);

export default router;
