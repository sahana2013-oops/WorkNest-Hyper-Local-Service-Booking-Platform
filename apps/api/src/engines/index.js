// Wires the engines to MongoDB (only the engines touch the database).
import { WorkerProfile, User, Booking, RuleParameter, MatchRegister } from '../models/index.js';
import { loadParameters } from './params.js';
import { rankWorkers } from './rankingEngine.js';

export const loadParams = (t = new Date()) => loadParameters(RuleParameter, t);

export async function busyFor(workerId) {
  const bs = await Booking.find({ workerId, status: { $in: ['Assigned', 'In-Progress'] } }).populate(
    'gigId',
    'startTime durationHours'
  );
  return bs
    .filter((b) => b.gigId)
    .map((b) => ({
      start: b.gigId.startTime,
      end: new Date(b.gigId.startTime.getTime() + b.gigId.durationHours * 36e5),
    }));
}

/**
 * Batched lookup of busy intervals for multiple workers in a single aggregation/query.
 * Eliminates N+1 database roundtrips during ranking.
 * @param {Array<string|ObjectId>} workerIds
 * @returns {Promise<Map<string, Array<{start: Date, end: Date}>>>}
 */
export async function busyForBatch(workerIds) {
  const busyMap = new Map();
  if (!workerIds || !workerIds.length) return busyMap;

  const bs = await Booking.find({
    workerId: { $in: workerIds },
    status: { $in: ['Assigned', 'In-Progress'] },
  }).populate('gigId', 'startTime durationHours');

  for (const b of bs) {
    if (!b.gigId) continue;
    const wid = String(b.workerId);
    if (!busyMap.has(wid)) busyMap.set(wid, []);
    busyMap.get(wid).push({
      start: b.gigId.startTime,
      end: new Date(b.gigId.startTime.getTime() + b.gigId.durationHours * 36e5),
    });
  }
  return busyMap;
}

export async function geoNear(loc, radiusKm) {
  const lng = loc.lng ?? loc.coordinates[0];
  const lat = loc.lat ?? loc.coordinates[1];
  const docs = await WorkerProfile.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distM',
        maxDistance: radiusKm * 1000,
        spherical: true,
      },
    },
  ]);
  const users = await User.find({ _id: { $in: docs.map((d) => d.userId) }, suspended: false }).select('name');
  const nameOf = Object.fromEntries(users.map((u) => [String(u._id), u.name]));
  return docs
    .filter((d) => nameOf[String(d.userId)])
    .map((d) => ({
      worker: { ...d, _id: d.userId, name: nameOf[String(d.userId)] },
      distanceKm: d.distM / 1000,
    }));
}

export async function record(rows) {
  // retry once, then fail so no decision exists without a record (NFR-10)
  if (!rows.length) return;
  try {
    await MatchRegister.insertMany(rows);
  } catch {
    try {
      await MatchRegister.insertMany(rows);
    } catch (e) {
      e.code = 'WRITE_FAILED';
      throw e;
    }
  }
}

export const rank = (gig, radiusKm, t = new Date()) =>
  rankWorkers(gig, t, { loadParams, geoNear, busyFor, busyForBatch, record }, { radiusKm });

export default { loadParams, busyFor, busyForBatch, geoNear, record, rank };
