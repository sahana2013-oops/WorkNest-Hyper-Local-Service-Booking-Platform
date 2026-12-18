// E1 Rule Engine: evaluates rules R-01..R-22 and returns PASS / WARN / FAIL with the rule message.
// Pure functions: every limit comes from the parameter set P (rule_parameters), never from constants.
export const R = (ruleId, outcome, message) => ({ ruleId, outcome, message });
export const check = (id, ok, msg, soft = false) => (ok ? R(id, 'PASS', 'OK') : R(id, soft ? 'WARN' : 'FAIL', msg));
export const hoursBetween = (a, b) => (a - b) / 36e5;
export const summarise = (results) => ({
  valid: !results.some((r) => r.outcome === 'FAIL'),
  results,
  warnings: results.filter((r) => r.outcome === 'WARN'),
});

// I-1 checkGig: R-04, R-05, R-06, R-07 (hard), R-22 (soft)
export function checkGig(g, P, now = new Date()) {
  const missing = ['title', 'category', 'requiredSkill', 'durationHours', 'startTime', 'urgency'].filter(
    (f) => g[f] === undefined || g[f] === null || g[f] === ''
  );
  if (!g.location || g.location.lat == null || g.location.lng == null) missing.push('location');
  const st = new Date(g.startTime);
  const d = Number(g.durationHours);
  const out = [
    check('R-05', !missing.length, `Please fill in: ${missing.join(', ')}.`),
    check('R-04', d >= P.duration_min && d <= P.duration_max, `Duration must be between ${P.duration_min} and ${P.duration_max} hours.`),
    check('R-06', !isNaN(st.getTime()) && st >= now, 'Start time cannot be in the past.'),
    check('R-07', ['Low', 'Normal', 'High'].includes(g.urgency), 'Choose a valid urgency level.'),
  ];
  if (g.urgency === 'High' && !isNaN(st.getTime())) {
    out.push(
      check(
        'R-22',
        hoursBetween(st, now) <= P.urgent_start_window,
        `Urgent gig starts more than ${P.urgent_start_window} hours from now.`,
        true
      )
    );
  }
  return summarise(out);
}

// I-3 checkEligibility: R-01 availability, R-02 skill, R-03 area (hard); R-18, R-19, R-20 (soft)
// ctx: { distanceKm, radiusKm, busy: [{start,end}] }
export function checkEligibility(worker, gig, P, t, ctx) {
  const start = new Date(gig.startTime);
  const end = new Date(start.getTime() + gig.durationHours * 36e5);
  const overlap = (ctx.busy || []).some((b) => new Date(b.start) < end && new Date(b.end) > start);
  const has = (worker.skills || []).map((s) => s.toLowerCase()).includes(String(gig.requiredSkill).toLowerCase());
  const age = worker.locationUpdatedAt ? hoursBetween(t, new Date(worker.locationUpdatedAt)) : Infinity;
  const results = [
    check('R-01', worker.available !== false && !overlap, 'Worker is unavailable for this time window.'),
    check('R-02', has, 'Skill mismatch: worker does not hold the required trade.'),
    check('R-03', ctx.distanceKm <= ctx.radiusKm, 'Out of area: worker is beyond the search radius.'),
    check('R-18', age <= P.location_max_age, `Location last updated over ${P.location_max_age} hours ago; distance may be inaccurate.`, true),
    check(
      'R-19',
      !(worker.ratingCount >= P.low_rating_min_count && worker.ratingAvg < P.low_rating_average),
      `Low average rating (<${P.low_rating_average.toFixed(1)}).`,
      true
    ),
    check('R-20', (worker.ratingCount || 0) >= 1, 'New worker: no ratings yet.', true),
  ];
  const failed = results.find((r) => r.outcome === 'FAIL');
  return {
    eligible: !failed,
    failedRuleId: failed ? failed.ruleId : null,
    results,
    warnings: results.filter((r) => r.outcome === 'WARN'),
  };
}

// R-21 thin results (soft)
export const checkResults = (n, P) =>
  check('R-21', n >= P.min_results, `Only ${n} workers found. Try a wider search radius.`, true);

// R-12 wage deviation (soft)
export const checkWage = (agreed, suggested, P) =>
  suggested
    ? check(
        'R-12',
        (Math.abs(agreed - suggested) / suggested) * 100 <= P.wage_band,
        `This wage is more than ${P.wage_band}% away from the suggested wage.`,
        true
      )
    : R('R-12', 'PASS', 'OK');

// R-08, R-09 (hard), R-10 (soft)
export function checkRating({ score, comment }, booking, alreadyRated) {
  return summarise([
    check('R-08', Number.isInteger(score) && score >= 1 && score <= 5, 'Rating must be a whole number from 1 to 5.'),
    check('R-09', booking.status === 'Completed' && !alreadyRated, 'You can rate only completed jobs, and only once.'),
    check('R-10', !(score <= 2) || String(comment || '').trim().length >= 10, 'Please tell us what went wrong (at least 10 characters).', true),
  ]);
}

// R-16, R-17, R-11 (hard) for accounts and profiles
export function checkAccount({ password, phone, hourlyRate }) {
  const out = [];
  if (password !== undefined) {
    out.push(check('R-16', /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password), 'Password must be at least 8 characters with a letter and a number.'));
  }
  if (phone !== undefined) {
    out.push(check('R-17', /^\d{10}$/.test(String(phone)), 'Enter a 10-digit phone number.'));
  }
  if (hourlyRate !== undefined) {
    out.push(check('R-11', Number(hourlyRate) > 0, 'Hourly rate must be greater than 0.'));
  }
  return summarise(out);
}

// R-13 forward-only status
export const NEXT = { Assigned: 'In-Progress', 'In-Progress': 'Completed' };
export const checkStatusChange = (from, to) => summarise([check('R-13', NEXT[from] === to, 'Invalid status change.')]);

// R-15 one application, not your own gig
export const checkApplication = (gig, workerId, existing) =>
  summarise([check('R-15', !existing && String(gig.posterId) !== String(workerId), 'You have already applied to this gig.')]);

// R-14 no double booking
export function checkBooking(gig, busy) {
  const start = new Date(gig.startTime);
  const end = new Date(start.getTime() + gig.durationHours * 36e5);
  return summarise([
    check(
      'R-14',
      !busy.some((b) => new Date(b.start) < end && new Date(b.end) > start),
      'Worker is already booked in this time window.'
    ),
  ]);
}

export default {
  R,
  check,
  hoursBetween,
  summarise,
  checkGig,
  checkEligibility,
  checkResults,
  checkWage,
  checkRating,
  checkAccount,
  checkStatusChange,
  checkApplication,
  checkBooking,
};
