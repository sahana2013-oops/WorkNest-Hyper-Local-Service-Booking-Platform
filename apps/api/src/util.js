// Every failure uses one shape (Gate 2, A3): { ok:false, code, ruleId, message }
export const sendError = (res, status, code, message, ruleId = null) =>
  res.status(status).json({ ok: false, code, ruleId, message });

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Turn failed rule results into an error response (R-05 -> 400, other hard rules -> 422)
export function failResponse(res, results) {
  const f = results.find((r) => r.outcome === 'FAIL');
  if (!f) return sendError(res, 400, 'INVALID_INPUT', 'Validation check failed.');
  return f.ruleId === 'R-05'
    ? sendError(res, 400, 'MISSING_FIELD', f.message, f.ruleId)
    : sendError(res, 422, 'RULE_FAIL', f.message, f.ruleId);
}

export default { sendError, wrap, failResponse };
