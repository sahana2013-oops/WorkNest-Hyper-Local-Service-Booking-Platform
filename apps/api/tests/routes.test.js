import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';

describe('Phase 0 Route Smoke Tests against live MongoDB', () => {
  let adminToken, customerToken, workerToken;
  let customerUser, workerUser;
  let testGigId, testBookingId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest');
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  test('GET /api/health returns 200 { ok: true }', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.services).toBeDefined();
  });

  test('GET /api/ready and GET /api/openapi.json return 200', async () => {
    const readyRes = await request(app).get('/api/ready');
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.ready).toBe(true);

    const docRes = await request(app).get('/api/openapi.json');
    expect(docRes.status).toBe(200);
    expect(docRes.body.openapi).toBe('3.0.0');
  });

  test('POST /api/auth/login with demo credentials works for Admin, Customer, and Worker', async () => {
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@worknest.in', password: 'Demo@1234' });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.ok).toBe(true);
    expect(adminRes.body.token).toBeDefined();
    expect(adminRes.body.user.role).toBe('Admin');
    adminToken = adminRes.body.token;

    const custRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'customer@worknest.in', password: 'Demo@1234' });
    expect(custRes.status).toBe(200);
    expect(custRes.body.ok).toBe(true);
    expect(custRes.body.token).toBeDefined();
    expect(custRes.body.user.role).toBe('Customer');
    customerToken = custRes.body.token;
    customerUser = custRes.body.user;

    const workerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ravi@worknest.in', password: 'Demo@1234' });
    expect(workerRes.status).toBe(200);
    expect(workerRes.body.ok).toBe(true);
    expect(workerRes.body.token).toBeDefined();
    expect(workerRes.body.user.role).toBe('Worker');
    workerToken = workerRes.body.token;
    workerUser = workerRes.body.user;
  });

  test('GET /api/auth/me returns current user info', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.user.id).toBe(customerUser.id);
  });

  test('GET /api/workers/me returns worker profile', async () => {
    const res = await request(app)
      .get('/api/workers/me')
      .set('Authorization', `Bearer ${workerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.profile).toBeDefined();
  });

  test('PUT /api/workers/me updates skills, rate, and location', async () => {
    const res = await request(app)
      .put('/api/workers/me')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        skills: ['Plumbing', 'Cleaning'],
        hourlyRate: 180,
        available: true,
        location: { lat: 12.9716, lng: 77.5946 },
      });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.profile.hourlyRate).toBe(180);
    expect(res.body.profile.locationUpdatedAt).toBeDefined();
  });

  test('GET /api/gigs returns open gigs', async () => {
    const res = await request(app).get('/api/gigs');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.gigs)).toBe(true);
    expect(res.body.gigs.length).toBeGreaterThan(0);
    testGigId = res.body.gigs[0]._id;
  });

  test('GET /api/gigs/mine returns customer posted gigs', async () => {
    const res = await request(app)
      .get('/api/gigs/mine')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.gigs)).toBe(true);
  });

  test('POST /api/gigs creates a new gig', async () => {
    const startTime = new Date(Date.now() + 36 * 36e5).toISOString();
    const res = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        title: 'Repair bathroom electrical socket',
        description: 'Socket sparking when switch is turned on.',
        category: 'Repair & Maintenance',
        requiredSkill: 'Electrician',
        city: 'Bangalore',
        location: { lat: 12.9716, lng: 77.5946 },
        durationHours: 3,
        startTime,
        urgency: 'Normal',
        budget: 500,
      });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.gig._id).toBeDefined();
    testGigId = res.body.gig._id;
  });

  test('GET /api/gigs/:id/rank ranks workers for the gig', async () => {
    const res = await request(app)
      .get(`/api/gigs/${testGigId}/rank`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.ranked)).toBe(true);
  });

  test('POST /api/gigs/:id/apply lets worker apply', async () => {
    const res = await request(app)
      .post(`/api/gigs/${testGigId}/apply`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ message: 'I can fix this immediately!' });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
  });

  test('POST /api/gigs/:id/book books a worker', async () => {
    const res = await request(app)
      .post(`/api/gigs/${testGigId}/book`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ workerId: workerUser.id });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.booking._id).toBeDefined();
    testBookingId = res.body.booking._id;
  });

  test('GET /api/bookings/mine lists bookings', async () => {
    const res = await request(app)
      .get('/api/bookings/mine')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.bookings)).toBe(true);
  });

  test('PATCH /api/bookings/:id/status updates status lifecycle (Assigned -> In-Progress -> Completed)', async () => {
    const inProgRes = await request(app)
      .patch(`/api/bookings/${testBookingId}/status`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ status: 'In-Progress' });
    expect(inProgRes.status).toBe(200);
    expect(inProgRes.body.ok).toBe(true);
    expect(inProgRes.body.booking.status).toBe('In-Progress');

    const compRes = await request(app)
      .patch(`/api/bookings/${testBookingId}/status`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ status: 'Completed' });
    expect(compRes.status).toBe(200);
    expect(compRes.body.ok).toBe(true);
    expect(compRes.body.booking.status).toBe('Completed');
  });

  test('POST /api/bookings/:id/rating allows rating', async () => {
    const res = await request(app)
      .post(`/api/bookings/${testBookingId}/rating`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ score: 5, comment: 'Great job!' });
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
  });

  test('Admin routes: GET parameters, match register, audit logs', async () => {
    const paramsRes = await request(app)
      .get('/api/admin/rule-parameters')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(paramsRes.status).toBe(200);
    expect(paramsRes.body.ok).toBe(true);
    expect(Array.isArray(paramsRes.body.parameters)).toBe(true);

    const matchRes = await request(app)
      .get('/api/admin/match-register')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.ok).toBe(true);
    expect(Array.isArray(matchRes.body.rows)).toBe(true);

    const auditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.ok).toBe(true);
    expect(Array.isArray(auditRes.body.logs)).toBe(true);
  });
});
