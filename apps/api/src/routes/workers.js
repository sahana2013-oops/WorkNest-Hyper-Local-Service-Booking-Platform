import express from 'express';
import { WorkerProfile, Rating, Booking } from '../models/index.js';
import { checkAccount } from '../engines/ruleEngine.js';
import { auth } from '../middleware/auth.js';
import { wrap, failResponse } from '../util.js';

const router = express.Router();

router.get(
  '/me',
  auth('Worker'),
  wrap(async (req, res) =>
    res.json({ ok: true, profile: await WorkerProfile.findOne({ userId: req.user.id }) })
  )
);

router.get(
  '/me/reviews',
  auth('Worker'),
  wrap(async (req, res) => {
    const reviews = await Rating.find({ rateeId: req.user.id })
      .populate('raterId', 'name')
      .populate('bookingId', 'amount')
      .sort({ createdAt: -1 });
    res.json({ ok: true, reviews });
  })
);

// FR-04 worker profile (R-11 hourly rate > 0). Updating the location also refreshes locationUpdatedAt (R-18).
router.put(
  '/me',
  auth('Worker'),
  wrap(async (req, res) => {
    const { skills, hourlyRate, available, location, bio, serviceRadiusKm } = req.body;
    const chk = checkAccount({ hourlyRate });
    if (!chk.valid) return failResponse(res, chk.results);
    const set = {
      skills: (skills || []).map((s) => String(s).trim()).filter(Boolean),
      hourlyRate,
      available: available !== false,
    };
    if (bio !== undefined) set.bio = bio;
    if (serviceRadiusKm !== undefined) set.serviceRadiusKm = Number(serviceRadiusKm);
    if (location && location.lat != null) {
      set.location = { type: 'Point', coordinates: [Number(location.lng), Number(location.lat)] };
      set.locationUpdatedAt = new Date();
    }
    const profile = await WorkerProfile.findOneAndUpdate(
      { userId: req.user.id },
      set,
      { new: true, upsert: true }
    );
    res.json({ ok: true, profile });
  })
);

export default router;
