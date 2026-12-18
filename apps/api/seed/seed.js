import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import M from '../src/models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const paramsPath = path.join(__dirname, 'ruleParameters.json');
const params = JSON.parse(fs.readFileSync(paramsPath, 'utf8'));

const CITIES = {
  Bangalore: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
  Pune: [18.5204, 73.8567],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Jaipur: [26.9124, 75.7873],
  Kolkata: [22.5726, 88.3639],
};

const SKILLS = [
  'Plumbing',
  'Electrical',
  'Carpentry',
  'Cleaning',
  'Painting',
  'Appliance Repair',
  'Masonry',
  'Gardening',
];

const FIRST_NAMES = [
  'Ravi', 'Imran', 'Suresh', 'Anita', 'Farah', 'Kiran', 'Deepa', 'Manoj',
  'Lakshmi', 'Arjun', 'Nisha', 'Vikram', 'Pooja', 'Sunil', 'Preeti', 'Rahul',
  'Kavita', 'Sanjay', 'Meenakshi', 'Gaurav', 'Shweta', 'Rajesh', 'Bhavna', 'Amit',
  'Divya', 'Prakash', 'Sneha', 'Mohan', 'Geeta', 'Anand', 'Rekha', 'Vijay',
  'Jyoti', 'Kishore', 'Aarti', 'Prashant', 'Swati', 'Harish', 'Ritu', 'Dinesh',
  'Neelam', 'Ajay', 'Usha', 'Ashok', 'Sarita', 'Kamal', 'Manju', 'Satish',
  'Vandana', 'Rohit', 'Sangeeta', 'Naveen', 'Rani', 'Mahesh', 'Pallavi', 'Hemant',
  'Asha', 'Deepak', 'Sapna', 'Girish', 'Shobha', 'Vinod', 'Anuradha', 'Ramesh',
];

const GIG_TEMPLATES = [
  { title: 'Fix leaking kitchen sink pipe', skill: 'Plumbing', cat: 'Repair & Maintenance', hours: 2, budget: 450, desc: 'Water seepage under sink; washer replacement needed.' },
  { title: 'Deep bathroom cleaning & descaling', skill: 'Cleaning', cat: 'Home Services', hours: 3.5, budget: 650, desc: 'Tile scrubbing, hard water scale removal, exhaust fan clean.' },
  { title: 'Install two ceiling fans & regulator', skill: 'Electrical', cat: 'Home Services', hours: 2.5, budget: 500, desc: 'Assemble, mount, and balance 2 new fans in master and guest room.' },
  { title: 'Wardrobe sliding door realignment', skill: 'Carpentry', cat: 'Repair & Maintenance', hours: 2, budget: 400, desc: 'Door came off lower track; adjust roller wheels and lubricate.' },
  { title: 'Living room wall repainting touch-up', skill: 'Painting', cat: 'Home Services', hours: 4, budget: 850, desc: 'Fill hairline cracks, prime, and coat 12x10ft accent wall.' },
  { title: 'Washing machine inlet hose repair', skill: 'Appliance Repair', cat: 'Repair & Maintenance', hours: 2, budget: 400, desc: 'Replace punctured rubber inlet hose and inspect drainage pump.' },
  { title: 'Balcony garden pruning & repotting', skill: 'Gardening', cat: 'Home Services', hours: 3, budget: 550, desc: 'Trim 10 potted plants, add vermicompost, and weed planter boxes.' },
  { title: 'Bathroom floor tile regrouting', skill: 'Masonry', cat: 'Repair & Maintenance', hours: 3, budget: 600, desc: 'Clear eroded joint grout and apply waterproof white cement grout.' },
  { title: 'Kitchen chimney degreasing service', skill: 'Cleaning', cat: 'Home Services', hours: 3, budget: 550, desc: 'Baffle filter soaking, motor baffle wipe down, and outer duct degreasing.' },
  { title: 'Switchboard wiring & MCB check', skill: 'Electrical', cat: 'Home Services', hours: 2, budget: 400, desc: 'Loose neutral wire causing sparks on living room switchboard.' },
];

(async () => {
  console.log('Starting Seed Script v2 for WorkNest platform...');
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest');
  await Promise.all(Object.values(M).map((m) => m.deleteMany({})));
  await Promise.all(Object.values(M).map((m) => m.syncIndexes()));

  // 1. Seed Rule Parameters (B1 / ADR 002)
  console.log('Seeding rule parameters with versioning...');
  await M.RuleParameter.insertMany(
    params.map((p) => ({
      ...p,
      validFrom: new Date(p.validFrom),
      validTo: p.validTo ? new Date(p.validTo) : undefined,
    }))
  );

  const hash = await bcrypt.hash('Demo@1234', 10);

  // 2. Seed Admin User
  const adminUser = await M.User.create({
    name: 'Admin Governance',
    email: 'admin@worknest.in',
    phone: '9000000000',
    role: 'Admin',
    passwordHash: hash,
    emailVerified: true,
  });

  // 3. Seed Primary Customer
  const primaryCustomer = await M.User.create({
    name: 'Meera K',
    email: 'customer@worknest.in',
    phone: '9000000001',
    role: 'Customer',
    passwordHash: hash,
    emailVerified: true,
  });

  // 4. Seed Secondary Customers in other cities
  const cityCustomerMap = { Bangalore: primaryCustomer };
  const cityKeys = Object.keys(CITIES);
  for (let ci = 1; ci < cityKeys.length; ci++) {
    const cName = cityKeys[ci];
    const cUser = await M.User.create({
      name: `${cName} Customer`,
      email: `customer.${cName.toLowerCase()}@worknest.in`,
      phone: `90000000${String(ci + 1).padStart(2, '0')}`,
      role: 'Customer',
      passwordHash: hash,
      emailVerified: true,
    });
    cityCustomerMap[cName] = cUser;
  }

  // 5. Seed 64 Verified Workers across 8 Indian Cities (8 workers per city)
  console.log('Seeding 64 verified workers across 8 Indian cities...');
  const workers = [];
  let raviWorker = null;

  for (let i = 0; i < FIRST_NAMES.length; i++) {
    const cityName = cityKeys[i % cityKeys.length];
    const [cityLat, cityLng] = CITIES[cityName];
    const name = FIRST_NAMES[i];
    const email = `${name.toLowerCase()}@worknest.in`;
    const isRavi = name === 'Ravi';

    const u = await M.User.create({
      name: `${name} Kumar`,
      email: isRavi ? 'ravi@worknest.in' : email,
      phone: `980000${String(i).padStart(4, '0')}`,
      role: 'Worker',
      passwordHash: hash,
      emailVerified: true,
    });

    if (isRavi) raviWorker = u;

    // Scatter within 8 km around city center
    const latOffset = ((i % 5) - 2) * 0.015;
    const lngOffset = (Math.floor(i / 5) % 5 - 2) * 0.015;

    const workerSkills = [
      SKILLS[i % SKILLS.length],
      SKILLS[(i + 2) % SKILLS.length],
    ];

    const completedJobs = 4 + (i % 15);
    const ratingAvg = 4.2 + (i % 8) * 0.1;
    const ratingCount = completedJobs + (i % 6);

    const profile = await M.WorkerProfile.create({
      userId: u._id,
      skills: workerSkills,
      hourlyRate: 180 + (i % 12) * 15,
      available: true,
      bio: `Professional specialist in ${workerSkills.join(' & ')} with over ${3 + (i % 7)} years of verified field service. Equipped with complete tools.`,
      location: {
        type: 'Point',
        coordinates: [Number((cityLng + lngOffset).toFixed(6)), Number((cityLat + latOffset).toFixed(6))],
      },
      locationUpdatedAt: new Date(),
      ratingCount,
      ratingAvg: Math.min(5.0, Number(ratingAvg.toFixed(1))),
      completedJobs,
      earningsTotal: completedJobs * 450,
      serviceRadiusKm: 15,
    });

    workers.push({ user: u, profile, city: cityName });
  }

  // 6. Seed 120+ Micro-Gigs across Cities
  console.log('Seeding 120+ micro-gigs across categories and cities...');
  const soon = (hoursAhead) => new Date(Date.now() + hoursAhead * 36e5);
  const createdGigs = [];

  for (let i = 0; i < 125; i++) {
    const tmpl = GIG_TEMPLATES[i % GIG_TEMPLATES.length];
    const cityName = cityKeys[i % cityKeys.length];
    const poster = cityCustomerMap[cityName] || primaryCustomer;
    const [cityLat, cityLng] = CITIES[cityName];

    const latOffset = ((i % 7) - 3) * 0.012;
    const lngOffset = (Math.floor(i / 7) % 7 - 3) * 0.012;

    const urgencyTiers = ['Normal', 'High', 'Low', 'Normal'];
    const urgency = urgencyTiers[i % urgencyTiers.length];

    const status = i < 90 ? 'Open' : i < 115 ? 'Booked' : 'Completed';

    const gig = await M.Gig.create({
      posterId: poster._id,
      title: `${tmpl.title} (#${i + 1})`,
      description: tmpl.desc,
      category: tmpl.cat,
      requiredSkill: tmpl.skill,
      city: cityName,
      address: `${cityName} Sector ${1 + (i % 20)}`,
      location: {
        type: 'Point',
        coordinates: [Number((cityLng + lngOffset).toFixed(6)), Number((cityLat + latOffset).toFixed(6))],
      },
      durationHours: tmpl.hours,
      startTime: soon(12 + i * 3),
      urgency,
      budget: tmpl.budget,
      status,
    });

    createdGigs.push(gig);
  }

  // 7. Seed Sample Bookings & Reviews for Ravi & Primary Customer
  console.log('Seeding active bookings and live conversations...');
  const bookedGigs = createdGigs.filter((g) => g.status === 'Booked' || g.status === 'Completed');

  if (bookedGigs.length > 0 && raviWorker) {
    // 1. Confirmed booking for Ravi
    const b1 = await M.Booking.create({
      gigId: bookedGigs[0]._id,
      posterId: primaryCustomer._id,
      workerId: raviWorker._id,
      amount: bookedGigs[0].budget,
      status: 'In-Progress',
      paymentStatus: 'Pending',
      history: [
        { status: 'Assigned', by: primaryCustomer._id, at: new Date(Date.now() - 36e5 * 2) },
        { status: 'In-Progress', by: raviWorker._id, at: new Date(Date.now() - 36e5) },
      ],
      startedAt: new Date(Date.now() - 36e5),
    });

    // Conversation & messages
    const conv1 = await M.Conversation.create({
      bookingId: b1._id,
      participants: [primaryCustomer._id, raviWorker._id],
    });

    await M.Message.create({
      conversationId: conv1._id,
      senderId: primaryCustomer._id,
      text: 'Hi Ravi, please bring an adjustable wrench and Teflon tape for the sink joints.',
    });

    await M.Message.create({
      conversationId: conv1._id,
      senderId: raviWorker._id,
      text: 'Hello Meera ji, yes! I have my full plumbing kit with me. Will reach Indiranagar within 20 minutes.',
    });

    // 2. Completed booking with rating
    if (bookedGigs.length > 1) {
      const b2 = await M.Booking.create({
        gigId: bookedGigs[1]._id,
        posterId: primaryCustomer._id,
        workerId: raviWorker._id,
        amount: bookedGigs[1].budget,
        status: 'Completed',
        paymentStatus: 'Paid',
        history: [
          { status: 'Assigned', by: primaryCustomer._id, at: new Date(Date.now() - 864e5 * 2) },
          { status: 'In-Progress', by: raviWorker._id, at: new Date(Date.now() - 864e5 * 2 + 36e5) },
          { status: 'Completed', by: raviWorker._id, at: new Date(Date.now() - 864e5 * 2 + 36e5 * 3) },
        ],
        completedAt: new Date(Date.now() - 864e5 * 2 + 36e5 * 3),
      });

      await M.Rating.create({
        bookingId: b2._id,
        raterId: primaryCustomer._id,
        rateeId: raviWorker._id,
        score: 5,
        comment: 'Punctual, professional, and solved the leaking pipe completely without mess.',
      });
    }
  }

  // 8. Seed Audit Log sample entry (I-5 compliance)
  await M.AuditLog.create({
    actorId: adminUser._id,
    action: 'SEED_DATABASE_V2',
    detail: {
      totalWorkers: workers.length,
      totalGigs: createdGigs.length,
      citiesCount: cityKeys.length,
      ruleEngineVersion: 'v1.0.0',
    },
  });

  console.log('✅ Seed v2 complete:');
  console.log(`   - 8 Major Indian Cities`);
  console.log(`   - ${workers.length} Verified Workers`);
  console.log(`   - ${createdGigs.length} Micro-Gigs (Open, Booked, Completed)`);
  console.log(`   - Rule parameters versioned (B1 / ADR 002)`);
  console.log('\nDemo Logins (Password: Demo@1234):');
  console.log('   - Admin:    admin@worknest.in');
  console.log('   - Customer: customer@worknest.in');
  console.log('   - Worker:   ravi@worknest.in');

  await mongoose.disconnect();
})();
