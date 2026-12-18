import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, Session } from '../models/index.js';
import { sendError } from '../util.js';

const secret = () => process.env.JWT_SECRET || 'dev-secret';

// Auth v2: 15-minute access tokens
export const sign = (u) =>
  jwt.sign(
    { id: u._id || u.id, role: u.role, name: u.name },
    secret(),
    { expiresIn: process.env.NODE_ENV === 'test' ? '24h' : '15m' }
  );

// SHA-256 hash for session tokens
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Create a new session with rotating refresh token
export async function createSession(userId, req) {
  const rawToken = crypto.randomBytes(40).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000); // 7 days

  await Session.create({
    userId,
    tokenHash,
    userAgent: req.headers['user-agent'] || '',
    ip: req.ip || '',
    expiresAt,
  });

  return { rawToken, expiresAt };
}

// Cookie configuration
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 3600 * 1000,
};

// auth('Customer') restricts a route to roles (FR-03); auth() only requires a valid login
export const auth = (...roles) => async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) {
    return sendError(res, 401, 'UNAUTHENTICATED', 'Please log in.');
  }

  try {
    const p = jwt.verify(h.slice(7), secret());
    const u = await User.findById(p.id).select('role suspended name email avatarUrl');
    if (!u || u.suspended) {
      return sendError(res, 403, 'ACCOUNT_SUSPENDED', 'This account is not active.');
    }
    if (roles.length && !roles.includes(u.role)) {
      return sendError(res, 403, 'FORBIDDEN', 'You do not have access to this action.');
    }
    req.user = {
      id: String(u._id),
      role: u.role,
      name: u.name,
      email: u.email,
      avatarUrl: u.avatarUrl,
    };
    next();
  } catch {
    return sendError(res, 401, 'INVALID_TOKEN', 'Session expired. Please log in again.');
  }
};

export default { auth, sign, createSession, hashToken, COOKIE_OPTIONS };
