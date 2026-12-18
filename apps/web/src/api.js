const BASE = import.meta.env.VITE_API || '/api';
// Throws { status, code, ruleId, message } using the API's single error shape.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('wn_token');
  let res;
  try {
    res = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw { status: 0, code: 'NETWORK', message: 'Cannot reach the server. Is the API running?' }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw { status: res.status, code: data.code, ruleId: data.ruleId, message: data.message || 'Something went wrong.' };
  return data;
}
