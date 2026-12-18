// Hard failures show as red errors with the rule message; soft warnings as amber notices (B2).
export const ErrorBox = ({ error }) => error ? (
  <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-semibold">⛔ {error.ruleId ? <b>{error.ruleId}: </b> : null}{error.message}</div>) : null;
export const Warnings = ({ list = [] }) => list.length ? (
  <div className="space-y-2">{list.map((w, i) => <div key={i} className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-2.5 text-sm font-semibold">⚠️ {w.ruleId ? <b>{w.ruleId}: </b> : null}{w.message}</div>)}</div>) : null;
