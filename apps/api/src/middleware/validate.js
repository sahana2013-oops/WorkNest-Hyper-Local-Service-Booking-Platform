import { sendError } from '../util.js';

/**
 * Universal Zod validation middleware enforcing WorkNest single error shape:
 * { ok: false, code, ruleId, message }
 * @param {import('zod').ZodSchema} schema
 * @param {'body' | 'query' | 'params'} source
 */
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue.path.join('.');
    const msg = issue.message;

    // Map specific Zod validation errors to Gate 2 rule IDs
    if (issue.code === 'invalid_type' && issue.received === 'undefined') {
      return sendError(res, 400, 'MISSING_FIELD', `Please fill in: ${path}.`, 'R-05');
    }

    if (msg.includes('R-16')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-16');
    }
    if (msg.includes('R-17')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-17');
    }
    if (msg.includes('R-04')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-04');
    }
    if (msg.includes('R-07')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-07');
    }
    if (msg.includes('R-08')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-08');
    }
    if (msg.includes('R-11')) {
      return sendError(res, 422, 'RULE_FAIL', msg, 'R-11');
    }

    return sendError(res, 400, 'INVALID_INPUT', msg || `Invalid ${path}`);
  }

  // Replace input with parsed & sanitized data
  req[source] = result.data;
  next();
};

export default validate;
