// B3 boundary tests: value just below, on and just above each numeric limit.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pickParams } from '../src/engines/params.js';
import * as E from '../src/engines/ruleEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rows = JSON.parse(fs.readFileSync(path.join(__dirname, '../seed/ruleParameters.json'), 'utf8'));

const T = new Date('2026-11-20T09:00:00Z');
const P = pickParams(rows, T);
const out = (r, id) => r.results.find((x) => x.ruleId === id).outcome;
const gig = (o = {}) => ({
  title: 'x',
  category: 'c',
  requiredSkill: 'Plumbing',
  durationHours: 3,
  startTime: new Date(T.getTime() + 36e5),
  urgency: 'Normal',
  location: { lat: 1, lng: 1 },
  ...o,
});

describe('parameters (B1)', () => {
  test('picks the row valid at t', () => {
    expect(P.search_radius_default).toBe(10);
    expect(pickParams(rows, new Date('2026-12-05')).search_radius_default).toBe(15);
  });
});

describe('R-04 duration 2-6', () => {
  test.each([
    [1.9, 'FAIL'],
    [2, 'PASS'],
    [6, 'PASS'],
    [6.1, 'FAIL'],
  ])('%s h -> %s', (d, o) => expect(out(E.checkGig(gig({ durationHours: d }), P, T), 'R-04')).toBe(o));
});

describe('R-05/R-06/R-07', () => {
  test('missing field', () => expect(out(E.checkGig(gig({ title: '' }), P, T), 'R-05')).toBe('FAIL'));
  test('past start', () => expect(out(E.checkGig(gig({ startTime: new Date(T - 1) }), P, T), 'R-06')).toBe('FAIL'));
  test('bad urgency', () => expect(out(E.checkGig(gig({ urgency: 'Now' }), P, T), 'R-07')).toBe('FAIL'));
  test('R-22 soft: High urgency starting in 24h ok, 24h01m warns', () => {
    expect(out(E.checkGig(gig({ urgency: 'High', startTime: new Date(T.getTime() + 24 * 36e5) }), P, T), 'R-22')).toBe('PASS');
    expect(out(E.checkGig(gig({ urgency: 'High', startTime: new Date(T.getTime() + 24 * 36e5 + 6e4) }), P, T), 'R-22')).toBe('WARN');
  });
});

describe('R-08 rating / R-10 comment', () => {
  const b = { status: 'Completed' };
  test.each([
    [0, 'FAIL'],
    [1, 'PASS'],
    [5, 'PASS'],
    [6, 'FAIL'],
    [4.5, 'FAIL'],
  ])('score %s -> %s', (s, o) =>
    expect(out(E.checkRating({ score: s, comment: 'x'.repeat(12) }, b, false), 'R-08')).toBe(o)
  );
  test('comment 9 chars warns, 10 ok', () => {
    expect(out(E.checkRating({ score: 2, comment: '123456789' }, b, false), 'R-10')).toBe('WARN');
    expect(out(E.checkRating({ score: 2, comment: '1234567890' }, b, false), 'R-10')).toBe('PASS');
  });
  test('R-09 only completed and once', () => {
    expect(out(E.checkRating({ score: 5 }, { status: 'Assigned' }, false), 'R-09')).toBe('FAIL');
    expect(out(E.checkRating({ score: 5 }, b, true), 'R-09')).toBe('FAIL');
  });
});

describe('R-11, R-16, R-17', () => {
  test('hourly rate', () => {
    expect(out(E.checkAccount({ hourlyRate: 0 }), 'R-11')).toBe('FAIL');
    expect(out(E.checkAccount({ hourlyRate: 0.01 }), 'R-11')).toBe('PASS');
  });
  test('password 7 vs 8', () => {
    expect(out(E.checkAccount({ password: 'abcde12' }), 'R-16')).toBe('FAIL');
    expect(out(E.checkAccount({ password: 'abcdef12' }), 'R-16')).toBe('PASS');
  });
  test('phone 9/10/11 digits', () => {
    ['123456789', '12345678901'].forEach((p) => expect(out(E.checkAccount({ phone: p }), 'R-17')).toBe('FAIL'));
    expect(out(E.checkAccount({ phone: '1234567890' }), 'R-17')).toBe('PASS');
  });
});

describe('R-12 wage band 30%', () => {
  test('650 ok, 651 warns (suggested 500)', () => {
    expect(E.checkWage(650, 500, P).outcome).toBe('PASS');
    expect(E.checkWage(651, 500, P).outcome).toBe('WARN');
  });
});

describe('R-13 status, R-14 double booking, R-15 application, R-21', () => {
  test('forward only', () => {
    expect(E.checkStatusChange('Assigned', 'In-Progress').valid).toBe(true);
    expect(E.checkStatusChange('Assigned', 'Completed').valid).toBe(false);
  });
  test('R-14', () =>
    expect(
      E.checkBooking(gig(), [{ start: new Date(T.getTime() + 36e5), end: new Date(T.getTime() + 2 * 36e5) }]).valid
    ).toBe(false));
  test('R-15', () => {
    expect(E.checkApplication({ posterId: 'a' }, 'b', null).valid).toBe(true);
    expect(E.checkApplication({ posterId: 'a' }, 'b', {}).valid).toBe(false);
  });
  test('R-21 2 warns, 3 ok', () => {
    expect(E.checkResults(2, P).outcome).toBe('WARN');
    expect(E.checkResults(3, P).outcome).toBe('PASS');
  });
});

describe('eligibility R-01..R-03, R-18..R-20', () => {
  const w = (o = {}) => ({
    skills: ['Plumbing'],
    available: true,
    locationUpdatedAt: T,
    ratingAvg: 4,
    ratingCount: 6,
    ...o,
  });
  const run = (worker, ctx = {}) =>
    E.checkEligibility(worker, gig(), P, T, { distanceKm: 3, radiusKm: 10, busy: [], ...ctx });

  test('eligible', () => expect(run(w()).eligible).toBe(true));
  test('R-03 10.00 km in, 10.01 km out', () => {
    expect(run(w(), { distanceKm: 10 }).eligible).toBe(true);
    expect(run(w(), { distanceKm: 10.01 }).failedRuleId).toBe('R-03');
  });
  test('R-02 skill', () => expect(run(w({ skills: ['Cleaning'] })).failedRuleId).toBe('R-02'));
  test('R-01 unavailable / overlap', () => {
    expect(run(w({ available: false })).failedRuleId).toBe('R-01');
    expect(run(w(), { busy: [{ start: T, end: new Date(T.getTime() + 3 * 36e5) }] }).failedRuleId).toBe('R-01');
  });
  test('R-18 23h59 ok, 24h01 warns', () => {
    expect(out(run(w({ locationUpdatedAt: new Date(T - (24 * 60 - 1) * 6e4) })), 'R-18')).toBe('PASS');
    expect(out(run(w({ locationUpdatedAt: new Date(T - (24 * 60 + 1) * 6e4) })), 'R-18')).toBe('WARN');
  });
  test('R-19 2.99 with 5 ratings flags; 3.00 and 4 ratings do not', () => {
    expect(out(run(w({ ratingAvg: 2.99, ratingCount: 5 })), 'R-19')).toBe('WARN');
    expect(out(run(w({ ratingAvg: 3.0, ratingCount: 5 })), 'R-19')).toBe('PASS');
    expect(out(run(w({ ratingAvg: 2.5, ratingCount: 4 })), 'R-19')).toBe('PASS');
  });
  test('R-20 new worker warns but stays eligible', () => {
    const r = run(w({ ratingCount: 0 }));
    expect(out(r, 'R-20')).toBe('WARN');
    expect(r.eligible).toBe(true);
  });
});
