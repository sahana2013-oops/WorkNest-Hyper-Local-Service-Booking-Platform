/**
 * E3 Pricing Engine (Node.js Port)
 * Calculates suggested wage and itemized factors for a gig.
 * Vector-parity guaranteed with pricing/pricing_engine.py.
 */

export const BASE_RATE = {
  plumbing: 200,
  plumber: 200,
  electrician: 220,
  electrical: 220,
  cleaning: 150,
  painting: 180,
  painter: 180,
  carpenter: 210,
  moving: 170,
  driving: 160,
  tutoring: 300,
  photography: 400,
  design: 350,
  'event help': 160,
};

export const DEFAULT_RATE = 150;

export const URGENCY_MODIFIERS = {
  High: 0.25,
  Normal: 0.0,
  Low: -0.05,
};

export const PARAM_ID = 'PRICE-v1';

/**
 * Suggests wage for a gig based on duration, skill, urgency, and timing.
 * @param {Object} gig
 * @returns {{ suggestedWage: number, factors: Array<{name: string, effect: string}>, paramId: string }}
 */
export function suggestWageSync(gig) {
  if (!gig) {
    throw new Error('requiredSkill, durationHours, urgency and startTime are required');
  }

  const hours = Number(gig.durationHours);
  const skill = String(gig.requiredSkill || '').trim();
  const urgency = gig.urgency;
  const startTimeStr = gig.startTime;

  if (!skill || isNaN(hours) || hours <= 0 || !URGENCY_MODIFIERS.hasOwnProperty(urgency) || !startTimeStr) {
    throw new Error('requiredSkill, durationHours, urgency and startTime are required');
  }

  const start = new Date(startTimeStr);
  if (isNaN(start.getTime())) {
    throw new Error('invalid durationHours, requiredSkill or urgency');
  }

  const base = BASE_RATE[skill.toLowerCase()] ?? DEFAULT_RATE;
  const factors = [
    { name: `Base rate for ${skill}`, effect: `Rs ${base} per hour` },
    { name: 'Duration', effect: `${hours} hours` },
  ];

  let mult = 1.0;

  if (hours <= 2.5) {
    mult += 0.1;
    factors.push({ name: 'Short-job premium', effect: '+10%' });
  } else if (hours >= 5) {
    mult -= 0.05;
    factors.push({ name: 'Long-job discount', effect: '-5%' });
  }

  const urgMod = URGENCY_MODIFIERS[urgency];
  if (urgMod !== 0.0) {
    mult += urgMod;
    const sign = urgMod > 0 ? '+' : '';
    factors.push({ name: `${urgency} urgency`, effect: `${sign}${Math.round(urgMod * 100)}%` });
  }

  // Python start.weekday() >= 5 corresponds to Saturday (6) and Sunday (0) in JS getUTCDay() or getDay()
  // When parsing ISO strings with timezone/Z, Python uses local or parsed timezone.
  // In Python test: '2026-11-20T09:00:00Z' is Friday (start.weekday() == 4). '2026-11-21' is Saturday (weekday() == 5).
  // In JS: new Date('2026-11-20T09:00:00Z').getUTCDay() -> 5 (Friday). getUTCDay() 6 is Saturday, 0 is Sunday.
  const utcDay = start.getUTCDay();
  const isWeekend = utcDay === 0 || utcDay === 6; // Sunday or Saturday
  if (isWeekend) {
    mult += 0.1;
    factors.push({ name: 'Weekend demand', effect: '+10%' });
  }

  // Round half up to nearest Rs 10: int(base * hours * mult / 10 + 0.5) * 10
  const raw = (base * hours * mult) / 10;
  const wage = Math.max(10, Math.floor(raw + 0.5) * 10);

  return {
    suggestedWage: wage,
    factors,
    paramId: PARAM_ID,
  };
}

export default {
  BASE_RATE,
  DEFAULT_RATE,
  URGENCY_MODIFIERS,
  PARAM_ID,
  suggestWageSync,
};
