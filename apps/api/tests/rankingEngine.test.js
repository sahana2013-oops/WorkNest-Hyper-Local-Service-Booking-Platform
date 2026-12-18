import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rankWorkers } from '../src/engines/rankingEngine.js';
import { pickParams } from '../src/engines/params.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rows = JSON.parse(fs.readFileSync(path.join(__dirname, '../seed/ruleParameters.json'), 'utf8'));

const T = new Date('2026-11-20T09:00:00Z');
const P = pickParams(rows, T);
const gig = {
  _id: 'g1',
  requiredSkill: 'Plumbing',
  durationHours: 2,
  startTime: new Date(T.getTime() + 36e5),
  location: { lat: 12.97, lng: 77.59 },
};
const W = (id, o = {}) => ({
  _id: id,
  name: id,
  skills: ['Plumbing'],
  available: true,
  locationUpdatedAt: T,
  ratingAvg: 4,
  ratingCount: 6,
  completedJobs: 5,
  ...o,
});
const mk = (cands) => {
  const recorded = [];
  return {
    recorded,
    deps: {
      loadParams: async () => P,
      geoNear: async () => cands,
      busyFor: async () => [],
      record: async (r) => recorded.push(...r),
    },
  };
};

test('ranks by weighted score, ties go to the nearer worker, and every outcome is recorded', async () => {
  const { deps, recorded } = mk([
    { worker: W('far'), distanceKm: 9 },
    { worker: W('near'), distanceKm: 1 },
    { worker: W('top', { ratingAvg: 5, completedJobs: 20 }), distanceKm: 1 },
    { worker: W('wrongSkill', { skills: ['Painting'] }), distanceKm: 1 },
  ]);
  const r = await rankWorkers(gig, T, deps);
  expect(r.ranked.map((x) => x.name)).toEqual(['top', 'near', 'far']);
  expect(r.ranked[0].rank).toBe(1);
  expect(r.ranked[0].explanation).toMatch(/km away, skill match/);
  expect(recorded.some((x) => x.workerId === 'wrongSkill' && x.ruleId === 'R-02' && x.outcome === 'FAIL')).toBe(true);
  expect(recorded.filter((x) => x.ruleId === 'RANK')).toHaveLength(3);
});

test('fewer than 3 eligible workers adds the R-21 warning (200 with list + warning)', async () => {
  const { deps } = mk([{ worker: W('a'), distanceKm: 2 }]);
  const r = await rankWorkers(gig, T, deps);
  expect(r.ranked).toHaveLength(1);
  expect(r.warnings[0].ruleId).toBe('R-21');
});

test('radius is capped at the maximum (25 km) and distance is rounded to 0.1 km', async () => {
  const { deps } = mk([{ worker: W('a'), distanceKm: 2.04 }]);
  const r = await rankWorkers(gig, T, deps, { radiusKm: 99 });
  expect(r.radiusKm).toBe(25);
  expect(r.ranked[0].distanceKm).toBe(2);
});

test('a failed register write fails the whole request', async () => {
  const { deps } = mk([{ worker: W('a'), distanceKm: 2 }]);
  deps.record = async () => {
    throw new Error('write failed');
  };
  await expect(rankWorkers(gig, T, deps)).rejects.toThrow();
});
