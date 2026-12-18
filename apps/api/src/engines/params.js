// B1: a parameter row is in force when valid_from <= t and (valid_to empty or t < valid_to)
export const REQUIRED = [
  'search_radius_default',
  'search_radius_max',
  'duration_min',
  'duration_max',
  'wage_band',
  'location_max_age',
  'low_rating_average',
  'low_rating_min_count',
  'min_results',
  'urgent_start_window',
  'ranking_weights',
];

export function pickParams(rows, t) {
  const P = { _ids: {} };
  for (const r of rows) {
    const from = new Date(r.validFrom);
    const to = r.validTo ? new Date(r.validTo) : null;
    if (from <= t && (!to || t < to)) {
      P[r.paramKey] = r.paramKey === 'ranking_weights' ? r.extra.weights : r.value;
      P._ids[r.paramKey] = r.paramId;
    }
  }
  return P;
}

export function assertParams(P) {
  for (const k of REQUIRED) {
    if (P[k] === undefined) {
      const e = new Error(`No value in force for ${k}`);
      e.code = 'PARAM_NOT_FOUND';
      throw e;
    }
  }
  return P;
}

// Called once per request; the same set is passed to every check so one decision never mixes two versions.
export async function loadParameters(RuleParameter, t = new Date()) {
  return assertParams(pickParams(await RuleParameter.find({}).lean(), t));
}

export default { pickParams, assertParams, loadParameters, REQUIRED };
