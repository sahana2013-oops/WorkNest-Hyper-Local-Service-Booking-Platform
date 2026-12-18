import { suggestWageSync } from '../src/engines/pricingEngine.js';

const G = {
  requiredSkill: 'Plumbing',
  durationHours: 2,
  urgency: 'Normal',
  startTime: '2026-11-20T09:00:00Z', // Friday
};

describe('E3 Pricing Engine Node.js Parity Tests', () => {
  test('short job premium', () => {
    // 200 * 2 * 1.10 = 440
    const r = suggestWageSync(G);
    expect(r.suggestedWage).toBe(440);
    expect(r.factors.some((f) => f.name === 'Short-job premium')).toBe(true);
    expect(r.paramId).toBe('PRICE-v1');
  });

  test('urgency and weekend', () => {
    // 200 * 2 * (1 + 0.10 + 0.25 + 0.10) = 200 * 2 * 1.45 = 580
    const r = suggestWageSync({
      ...G,
      urgency: 'High',
      startTime: '2026-11-21T09:00:00Z', // Saturday
    });
    expect(r.suggestedWage).toBe(580);
    const names = new Set(r.factors.map((f) => f.name));
    expect(names.has('High urgency')).toBe(true);
    expect(names.has('Weekend demand')).toBe(true);
  });

  test('long job discount and unknown skill default rate', () => {
    // 150 * 6 * 0.95 = 855 -> 860 (round half up to 10)
    const r = suggestWageSync({
      ...G,
      requiredSkill: 'Origami',
      durationHours: 6,
    });
    expect(r.suggestedWage).toBe(860);
    expect(r.factors.some((f) => f.name === 'Long-job discount')).toBe(true);
  });

  test('Sunday also counts as weekend demand', () => {
    const r = suggestWageSync({
      ...G,
      startTime: '2026-11-22T09:00:00Z', // Sunday
    });
    // 200 * 2 * (1 + 0.10 + 0.10) = 480
    expect(r.suggestedWage).toBe(480);
    expect(r.factors.some((f) => f.name === 'Weekend demand')).toBe(true);
  });

  test('low urgency discount', () => {
    // 200 * 3 * (1 - 0.05) = 600 * 0.95 = 570
    const r = suggestWageSync({
      requiredSkill: 'Plumbing',
      durationHours: 3,
      urgency: 'Low',
      startTime: '2026-11-20T09:00:00Z',
    });
    expect(r.suggestedWage).toBe(570);
    expect(r.factors.some((f) => f.name === 'Low urgency')).toBe(true);
  });

  test.each([
    { durationHours: 0 },
    { urgency: 'Now' },
    { requiredSkill: '' },
    { startTime: 'nope' },
    { durationHours: -1 },
  ])('invalid input throws: %j', (bad) => {
    expect(() => suggestWageSync({ ...G, ...bad })).toThrow();
  });
});
