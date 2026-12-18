import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User, WorkerProfile, Session } from '../models/index.js';
import { checkAccount } from '../engines/ruleEngine.js';
import { auth, sign, createSession, hashToken, COOKIE_OPTIONS } from '../middleware/auth.js';
import { sendError, wrap, failResponse } from '../util.js';

const router = express.Router();

// FR-01 registration (R-16 password, R-17 phone)
router.post(
  '/register',
  wrap(async (req, res) => {
    const { name, email, phone, password, role } = req.body;
    const missing = ['name', 'email', 'phone', 'password', 'role'].filter((f) => !req.body[f]);
    if (missing.length) return sendError(res, 400, 'MISSING_FIELD', `Please fill in: ${missing.join(', ')}.`, 'R-05');
    if (!['Worker', 'Customer'].includes(role)) {
      return sendError(res, 400, 'INVALID_INPUT', 'Role must be Worker or Customer.');
    }
    const chk = checkAccount({ password, phone });
    if (!chk.valid) return failResponse(res, chk.results);

    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return sendError(res, 409, 'EMAIL_EXISTS', 'An account with this email already exists.');
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      role,
      passwordHash: await bcrypt.hash(password, 10), // NFR-04: bcrypt cost >= 10
      lastLoginAt: new Date(),
    });

    if (role === 'Worker') {
      await WorkerProfile.create({ userId: user._id, skills: [], available: true });
    }

    // Auth v2: create session and set httpOnly refresh cookie
    const session = await createSession(user._id, req);
    res.cookie('refreshToken', session.rawToken, COOKIE_OPTIONS);

    res.status(201).json({
      ok: true,
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role, email: user.email },
    });
  })
);

// FR-02 login
router.post(
  '/login',
  wrap(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) {
      return sendError(res, 401, 'BAD_CREDENTIALS', 'Incorrect email or password.');
    }
    if (user.suspended) {
      return sendError(res, 403, 'ACCOUNT_SUSPENDED', 'This account is not active.');
    }

    user.lastLoginAt = new Date();
    await user.save();

    // Auth v2: create session and set httpOnly refresh cookie
    const session = await createSession(user._id, req);
    res.cookie('refreshToken', session.rawToken, COOKIE_OPTIONS);

    res.json({
      ok: true,
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role, email: user.email, avatarUrl: user.avatarUrl },
    });
  })
);

// Auth v2: Rotating refresh token
router.post(
  '/refresh',
  wrap(async (req, res) => {
    const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!rawToken) {
      return sendError(res, 401, 'UNAUTHENTICATED', 'No refresh token provided.');
    }

    const tokenHash = hashToken(rawToken);
    const clearOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' };
    const session = await Session.findOne({ tokenHash, revoked: false });
    if (!session || session.expiresAt < new Date()) {
      res.clearCookie('refreshToken', clearOptions);
      return sendError(res, 401, 'INVALID_TOKEN', 'Session expired. Please log in again.');
    }

    const user = await User.findById(session.userId);
    if (!user || user.suspended) {
      session.revoked = true;
      await session.save();
      res.clearCookie('refreshToken', clearOptions);
      return sendError(res, 403, 'ACCOUNT_SUSPENDED', 'Account suspended.');
    }

    // Invalidate old session and create a new rotated session
    session.revoked = true;
    await session.save();

    const newSession = await createSession(user._id, req);
    res.cookie('refreshToken', newSession.rawToken, COOKIE_OPTIONS);

    res.json({
      ok: true,
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role, email: user.email },
    });
  })
);

// Auth v2: Logout and session invalidation
router.post(
  '/logout',
  wrap(async (req, res) => {
    const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (rawToken) {
      const tokenHash = hashToken(rawToken);
      await Session.updateOne({ tokenHash }, { $set: { revoked: true } });
    }
    res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
    res.json({ ok: true, message: 'Logged out successfully.' });
  })
);

// Auth v2: Forgot password
router.post(
  '/forgot-password',
  wrap(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user) {
      // Don't disclose user existence
      return res.json({ ok: true, message: 'If an account exists, a reset link has been dispatched.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashToken(resetToken);
    user.resetPasswordExpires = new Date(Date.now() + 3600 * 1000); // 1 hour
    await user.save();

    // Log or return reset link in dev mode
    console.log(`[AUTH] Password reset token for ${email}: ${resetToken}`);
    res.json({
      ok: true,
      message: 'If an account exists, a reset link has been dispatched.',
      debugToken: process.env.NODE_ENV === 'test' ? resetToken : undefined,
    });
  })
);

// Auth v2: Reset password (R-16 enforced)
router.post(
  '/reset-password',
  wrap(async (req, res) => {
    const { token, password } = req.body;
    if (!token || !password) {
      return sendError(res, 400, 'MISSING_FIELD', 'Token and new password are required.');
    }

    const chk = checkAccount({ password });
    if (!chk.valid) return failResponse(res, chk.results);

    const tokenHash = hashToken(token);
    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return sendError(res, 400, 'INVALID_TOKEN', 'Password reset token is invalid or has expired.');
    }

    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    // Revoke all existing sessions for security
    await Session.updateMany({ userId: user._id }, { $set: { revoked: true } });

    res.json({ ok: true, message: 'Password has been reset successfully. Please log in.' });
  })
);

router.get(
  '/me',
  auth(),
  wrap(async (req, res) => {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return sendError(res, 404, 'USER_NOT_FOUND', 'User not found.');
    let profile = null;
    if (user.role === 'Worker') {
      profile = await WorkerProfile.findOne({ userId: user._id });
    }
    res.json({
      ok: true,
      user: {
        id: String(user._id),
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        emailVerified: user.emailVerified,
      },
      profile,
    });
  })
);

export default router;
