import { suggestWageSync } from './pricingEngine.js';

/**
 * Suggests wage for a gig.
 * Evaluates natively via Node.js pricingEngine with 100% parity.
 * Retains 2-second timeout and graceful null fallback if any error occurs.
 * @param {Object} gig
 * @returns {Promise<{suggestedWage: number, factors: Array<Object>, paramId: string} | null>}
 */
export async function suggestWage(gig) {
  try {
    // If an external pricing service URL is explicitly requested and not pointing to localhost fallback, we can try it:
    if (process.env.PRICING_URL && process.env.PRICING_URL !== 'http://127.0.0.1:5001') {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 2000);
      try {
        const res = await fetch(`${process.env.PRICING_URL}/suggest-wage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctl.signal,
          body: JSON.stringify({
            category: gig.category,
            requiredSkill: gig.requiredSkill,
            durationHours: gig.durationHours,
            urgency: gig.urgency,
            startTime: gig.startTime,
          }),
        });
        if (res.ok) {
          return await res.json();
        }
      } catch {
        // Fall back to native engine
      } finally {
        clearTimeout(timer);
      }
    }

    // Direct native calculation: ultra-fast, zero-network latency, exact vector parity
    return suggestWageSync(gig);
  } catch (err) {
    // Graceful fallback: return null so user can still post with manual wage
    return null;
  }
}

export default { suggestWage };
