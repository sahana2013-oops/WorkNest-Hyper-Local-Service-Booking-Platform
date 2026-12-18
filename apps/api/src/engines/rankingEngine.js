// E2 Search & Ranking Engine: finds candidates (2dsphere), asks E1 for eligibility, then scores, sorts and explains.
// It never decides a rule itself. Data access is injected through `deps` so the algorithm can be tested without a database.
import { checkEligibility, checkResults } from './ruleEngine.js';

export const toRad = (x) => (x * Math.PI) / 180;

export function haversineKm(a, b) {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export const clamp01 = (x) => Math.max(0, Math.min(1, x));

// each factor is scaled 0..1; score = SUM(weight_i * factor_i)
export function factorsFor(w, distanceKm, radiusKm) {
  return {
    distance: clamp01(1 - distanceKm / radiusKm),
    skill: 1,
    availability: w.available === false ? 0 : 1,
    rating: w.ratingCount ? clamp01(w.ratingAvg / 5) : 0.5,
    experience: clamp01((w.completedJobs || 0) / 20),
  };
}

export const explain = (w, d) =>
  [
    `${(Math.round(d * 10) / 10).toFixed(1)} km away`,
    'skill match',
    w.ratingCount ? `${w.ratingAvg.toFixed(1)}★ (${w.ratingCount})` : 'no ratings yet',
    `${w.completedJobs || 0} jobs done`,
  ].join(', ');

// I-2 findAndRank. deps: { loadParams(t), geoNear(location, radiusKm) -> [{worker, distanceKm}], busyFor(workerId), busyForBatch(workerIds), record(rows) }
export async function rankWorkers(gig, t, deps, opts = {}) {
  const P = await deps.loadParams(t);
  const radius = Math.min(opts.radiusKm || P.search_radius_default, P.search_radius_max);
  const candidates = await deps.geoNear(gig.location, radius);
  const matchId = `M-${Date.now().toString(36)}`;
  const rows = [];
  const eligible = [];
  const reg = (w, r, extra = {}) =>
    rows.push({
      matchId,
      gigId: gig._id,
      workerId: w._id,
      ruleId: r.ruleId,
      outcome: r.outcome,
      message: r.message,
      paramId: P._ids.search_radius_default,
      ...extra,
    });

  // Batch fetch busy windows for all candidates to solve N+1 queries
  const candidateIds = candidates.map((c) => c.worker._id);
  const busyMap = deps.busyForBatch ? await deps.busyForBatch(candidateIds) : null;

  for (const c of candidates) {
    const d =
      c.distanceKm ??
      haversineKm(c.worker.location.coordinates, [
        gig.location.lng ?? gig.location.coordinates[0],
        gig.location.lat ?? gig.location.coordinates[1],
      ]);

    const busy = busyMap ? (busyMap.get(String(c.worker._id)) || []) : await deps.busyFor(c.worker._id);

    const res = checkEligibility(c.worker, gig, P, t, {
      distanceKm: d,
      radiusKm: radius,
      busy,
    });

    res.results.forEach((r) => reg(c.worker, r));

    if (res.eligible) {
      const f = factorsFor(c.worker, d, radius);
      const score = Object.keys(P.ranking_weights).reduce((s, k) => s + P.ranking_weights[k] * f[k], 0);
      eligible.push({ worker: c.worker, d, score, warnings: res.warnings });
    }
  }

  eligible.sort((a, b) => b.score - a.score || a.d - b.d); // tie: nearer worker first
  const ranked = eligible.map((e, i) => {
    reg(
      e.worker,
      { ruleId: 'RANK', outcome: 'PASS', message: explain(e.worker, e.d) },
      { score: e.score, rank: i + 1 }
    );
    return {
      workerId: e.worker._id,
      name: e.worker.name,
      rank: i + 1,
      score: Math.round(e.score * 1000) / 1000,
      distanceKm: Math.round(e.d * 10) / 10, // NFR-06: rounded to 0.1 km
      explanation: explain(e.worker, e.d),
      warnings: e.warnings.map((w) => ({ ruleId: w.ruleId, message: w.message })),
    };
  });

  const thin = checkResults(ranked.length, P);
  await deps.record(rows); // I-5: no decision exists without a record
  return {
    ranked,
    warnings: thin.outcome === 'WARN' ? [{ ruleId: thin.ruleId, message: thin.message }] : [],
    radiusKm: radius,
  };
}

export default { rankWorkers, haversineKm, factorsFor, explain, clamp01, toRad };
