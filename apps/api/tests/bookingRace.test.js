import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { User, Gig, Booking } from '../src/models/index.js';
import { sign } from '../src/middleware/auth.js';

describe('Race-Safe Booking Concurrent Execution Tests (R-14)', () => {
  let customer, worker;
  let customerToken;
  let testGig;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest');
    customer = await User.findOne({ email: 'customer@worknest.in' });
    worker = await User.findOne({ email: 'ravi@worknest.in' });
    customerToken = sign(customer);
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    // Create an open gig for testing concurrent booking
    testGig = await Gig.create({
      posterId: customer._id,
      title: 'Emergency pipe repair for race condition test',
      description: 'Testing concurrent book requests.',
      category: 'Repair & Maintenance',
      requiredSkill: 'Plumbing',
      city: 'Bangalore',
      location: { type: 'Point', coordinates: [77.5946, 12.9716] },
      durationHours: 2,
      startTime: new Date(Date.now() + 100 * 36e5),
      urgency: 'Normal',
      budget: 600,
      status: 'Open',
    });
  });

  afterEach(async () => {
    if (testGig) {
      await Booking.deleteMany({ gigId: testGig._id });
      await Gig.findByIdAndDelete(testGig._id);
    }
  });

  test('two concurrent bookings on the same gig result in exactly ONE success and ONE conflict (409)', async () => {
    const fireBooking = () =>
      request(app)
        .post(`/api/gigs/${testGig._id}/book`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ workerId: worker._id });

    // Fire both requests concurrently in parallel
    const [res1, res2] = await Promise.all([fireBooking(), fireBooking()]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const successfulRes = res1.status === 201 ? res1 : res2;
    const conflictingRes = res1.status === 409 ? res1 : res2;

    expect(successfulRes.body.ok).toBe(true);
    expect(successfulRes.body.booking).toBeDefined();

    expect(conflictingRes.body.ok).toBe(false);
    expect(conflictingRes.body.code).toBe('GIG_NOT_OPEN');

    // Verify in database that exactly ONE booking document was created
    const bookingCount = await Booking.countDocuments({ gigId: testGig._id });
    expect(bookingCount).toBe(1);

    // Verify gig status is Booked
    const updatedGig = await Gig.findById(testGig._id);
    expect(updatedGig.status).toBe('Booked');
  });
});
