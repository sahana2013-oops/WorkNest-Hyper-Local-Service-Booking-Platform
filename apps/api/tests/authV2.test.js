import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { User, Session } from '../src/models/index.js';

describe('Auth v2 Security & Session Management Tests', () => {
  const testEmail = `testuser_${Date.now()}@worknest.in`;
  let refreshTokenCookie;
  let accessToken;
  let testUserId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest');
  });

  afterAll(async () => {
    if (testUserId) {
      await Session.deleteMany({ userId: testUserId });
      await User.findByIdAndDelete(testUserId);
    }
    await mongoose.disconnect();
  });

  test('POST /api/auth/register creates user, session, and sets httpOnly refresh cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'V2 Test User',
        email: testEmail,
        phone: '9876543210',
        password: 'Password123',
        role: 'Customer',
      });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeDefined();
    accessToken = res.body.token;
    testUserId = res.body.user.id;

    // Check Set-Cookie header for refreshToken
    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const refreshCookie = cookies.find((c) => c.startsWith('refreshToken='));
    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toContain('HttpOnly');
    refreshTokenCookie = refreshCookie.split(';')[0];

    // Verify session in database
    const session = await Session.findOne({ userId: testUserId, revoked: false });
    expect(session).toBeDefined();
  });

  test('POST /api/auth/refresh rotates the session and returns new access token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', refreshTokenCookie);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeDefined();

    // Verify new refresh cookie
    const cookies = res.headers['set-cookie'];
    const newRefreshCookie = cookies.find((c) => c.startsWith('refreshToken='));
    expect(newRefreshCookie).toBeDefined();
    refreshTokenCookie = newRefreshCookie.split(';')[0];
  });

  test('POST /api/auth/logout revokes session and clears cookie', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', refreshTokenCookie);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    // Refreshing with the revoked cookie should now fail (401)
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', refreshTokenCookie);
    expect(refreshRes.status).toBe(401);
  });

  test('Forgot & reset password lifecycle enforces R-16', async () => {
    // 1. Request forgot password
    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });
    expect(forgotRes.status).toBe(200);
    expect(forgotRes.body.ok).toBe(true);
    const resetToken = forgotRes.body.debugToken;
    expect(resetToken).toBeDefined();

    // 2. Fails if new password violates R-16 (<8 chars or no numbers)
    const failRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'simple' });
    expect(failRes.status).toBe(422);
    expect(failRes.body.ruleId).toBe('R-16');

    // 3. Succeeds with valid R-16 password
    const successRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'NewSecurePassword123' });
    expect(successRes.status).toBe(200);
    expect(successRes.body.ok).toBe(true);

    // 4. Login succeeds with new password
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'NewSecurePassword123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.ok).toBe(true);
  });
});
