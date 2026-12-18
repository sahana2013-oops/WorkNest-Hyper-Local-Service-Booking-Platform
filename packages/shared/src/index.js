import { z } from 'zod';

// ==========================================
// CONSTANTS & ENUMS
// ==========================================

export const USER_ROLES = ['Customer', 'Worker', 'Admin'];

export const GIG_STATUSES = ['Open', 'Booked', 'In-Progress', 'Completed', 'Cancelled'];

export const BOOKING_STATUSES = ['Assigned', 'In-Progress', 'Completed', 'Cancelled'];

export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Refunded', 'Failed'];

export const URGENCY_LEVELS = ['Low', 'Normal', 'High'];

export const CATEGORIES = [
  { name: 'Home Services', icon: '🏠', niches: ['Cleaning', 'Plumbing', 'Electrical', 'Painting', 'Moving & Packing'] },
  { name: 'Education & Tutoring', icon: '📚', niches: ['School Tutoring', 'Exam Prep', 'Music Lessons'] },
  { name: 'Delivery & Logistics', icon: '🚴', niches: ['Food Delivery', 'Parcel Pickup', 'Furniture Transport'] },
  { name: 'Technology & IT', icon: '💻', niches: ['Data Entry', 'IT Helpdesk', 'Device Setup'] },
  { name: 'Design & Creative', icon: '🎨', niches: ['Logo Design', 'Social Media', 'Video Editing'] },
  { name: 'Events & Photography', icon: '📸', niches: ['Event Coverage', 'Product Shoots', 'Event Help'] },
  { name: 'Business & Professional', icon: '💼', niches: ['Resume Writing', 'Virtual Assistant', 'Translation'] },
  { name: 'Personal Assistance', icon: '🤝', niches: ['Errand Runs', 'Elder Care', 'Pet Sitting'] },
  { name: 'Repair & Maintenance', icon: '🔧', niches: ['Appliance Repair', 'AC Service', 'Car Detailing'] },
  { name: 'Marketing & Digital', icon: '📈', niches: ['SEO', 'Content Writing', 'Ads & Campaigns'] },
];

export const CITIES = {
  Bangalore: [12.9716, 77.5946],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.6139, 77.209],
  Pune: [18.5204, 73.8567],
  Hyderabad: [17.385, 78.4867],
  Chennai: [13.0827, 80.2707],
  Jaipur: [26.9124, 75.7873],
  Kolkata: [22.5726, 88.3639],
  Ahmedabad: [23.0225, 72.5714],
  Chandigarh: [30.7333, 76.7794]
};

export const SKILLS = [
  'Plumbing',
  'Cleaning',
  'Electrician',
  'Painting',
  'Moving',
  'Carpenter',
  'Driving',
  'Tutoring',
  'Photography',
  'Design',
  'Event Help',
  'AC Service',
  'Appliance Repair'
];

export const DESIGN_TOKENS = {
  colors: {
    forest: '#193C32',
    gold: '#C98A29',
    deep: '#075570',
    cream: '#F8F8F5',
    grey: '#74817B',
  },
  shadows: {
    soft: '0 10px 40px rgba(25,60,50,.08)',
    lift: '0 20px 45px rgba(25,60,50,.14)',
  },
  radii: {
    card: '28px',
    pill: '9999px',
  }
};

export const DEFAULT_RANKING_WEIGHTS = {
  distance: 0.30,
  skill: 0.25,
  availability: 0.15,
  rating: 0.20,
  experience: 0.10
};

export const RULE_IDS = {
  R01: 'R-01', // Availability
  R02: 'R-02', // Skill match
  R03: 'R-03', // Search radius
  R04: 'R-04', // Duration range (2-6h)
  R05: 'R-05', // Required fields
  R06: 'R-06', // Start time not in past
  R07: 'R-07', // Valid urgency level
  R08: 'R-08', // Rating 1-5 integer
  R09: 'R-09', // Only completed jobs rated once
  R10: 'R-10', // Low score comment requirement (soft)
  R11: 'R-11', // Hourly rate > 0
  R12: 'R-12', // Wage band deviation > 30% (soft)
  R13: 'R-13', // Forward-only status transition
  R14: 'R-14', // Double booking prevention
  R15: 'R-15', // One application, not own gig
  R16: 'R-16', // Password complexity >= 8 chars letter+num
  R17: 'R-17', // Phone 10 digits
  R18: 'R-18', // Stale location warning (soft)
  R19: 'R-19', // Low average rating warning (soft)
  R20: 'R-20', // New worker warning (soft)
  R21: 'R-21', // Thin results warning (soft)
  R22: 'R-22', // Urgent start window warning (soft)
};

export const ERROR_CODES = {
  MISSING_FIELD: 'MISSING_FIELD',
  INVALID_INPUT: 'INVALID_INPUT',
  RULE_FAIL: 'RULE_FAIL',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  BAD_CREDENTIALS: 'BAD_CREDENTIALS',
  ACCOUNT_SUSPENDED: 'ACCOUNT_SUSPENDED',
  NOT_AUTHENTICATED: 'NOT_AUTHENTICATED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  GIG_NOT_FOUND: 'GIG_NOT_FOUND',
  GIG_NOT_OPEN: 'GIG_NOT_OPEN',
  WORKER_NOT_FOUND: 'WORKER_NOT_FOUND',
  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  PARAM_NOT_FOUND: 'PARAM_NOT_FOUND',
  PARAM_OVERLAP: 'PARAM_OVERLAP',
  WRITE_FAILED: 'WRITE_FAILED',
  PRICING_TIMEOUT: 'PRICING_TIMEOUT',
  SERVER_ERROR: 'SERVER_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
};

// ==========================================
// FORMATTERS & HELPERS
// ==========================================

export function money(n) {
  const num = Number(n) || 0;
  return '₹' + num.toLocaleString('en-IN');
}

export function createErrorResponse(code, message, ruleId = null) {
  return {
    ok: false,
    code,
    ruleId,
    message
  };
}

export function createSuccessResponse(data = {}) {
  return {
    ok: true,
    ...data
  };
}

// ==========================================
// ZOD SCHEMAS
// ==========================================

export const SignupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be a valid 10-digit number (R-17)'),
  password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, 'Password must be at least 8 characters with a letter and a number (R-16)'),
  role: z.enum(['Customer', 'Worker'], { errorMap: () => ({ message: 'Role must be Customer or Worker' }) })
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

export const PasswordResetRequestSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase()
});

export const PasswordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, 'Password must be at least 8 characters with a letter and a number (R-16)')
});

export const WorkerProfileUpdateSchema = z.object({
  skills: z.array(z.string().trim()).default([]),
  hourlyRate: z.coerce.number().positive('Hourly rate must be greater than 0 (R-11)').optional(),
  available: z.boolean().optional(),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional(),
  serviceRadiusKm: z.coerce.number().min(1).max(50).optional(),
  location: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180)
  }).optional()
});

export const LocationSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180)
});

export const GigCreateSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  category: z.string().trim().min(1, 'Category is required'),
  requiredSkill: z.string().trim().min(1, 'Required trade/skill is required (R-02)'),
  city: z.string().trim().min(1, 'City is required'),
  location: LocationSchema,
  durationHours: z.coerce.number().min(2, 'Duration must be between 2 and 6 hours (R-04)').max(6, 'Duration must be between 2 and 6 hours (R-04)'),
  startTime: z.string().or(z.date()).refine((val) => {
    const d = new Date(val);
    return !isNaN(d.getTime());
  }, 'Invalid start time'),
  urgency: z.enum(['Low', 'Normal', 'High'], { errorMap: () => ({ message: 'Urgency must be Low, Normal, or High (R-07)' }) }),
  budget: z.coerce.number().positive('Budget must be positive').optional()
});

export const SuggestWageSchema = z.object({
  category: z.string().optional(),
  requiredSkill: z.string().trim().min(1, 'Skill is required'),
  durationHours: z.coerce.number().positive('Duration must be positive'),
  urgency: z.enum(['Low', 'Normal', 'High']),
  startTime: z.string().or(z.date()).refine((val) => !isNaN(new Date(val).getTime()), 'Invalid start time')
});

export const BookingCreateSchema = z.object({
  workerId: z.string().min(1, 'Worker ID is required')
});

export const BookingStatusUpdateSchema = z.object({
  status: z.enum(['In-Progress', 'Completed', 'Cancelled'])
});

export const PaymentStatusUpdateSchema = z.object({
  paymentStatus: z.enum(['Pending', 'Paid', 'Refunded', 'Failed'])
});

export const RatingCreateSchema = z.object({
  score: z.coerce.number().int().min(1).max(5, 'Rating must be 1 to 5 (R-08)'),
  comment: z.string().trim().optional()
});

export const RuleParameterCreateSchema = z.object({
  ruleId: z.string().min(1, 'Rule ID is required'),
  paramKey: z.string().min(1, 'Parameter key is required'),
  value: z.coerce.number(),
  unit: z.string().min(1, 'Unit is required'),
  validFrom: z.string().or(z.date()),
  validTo: z.string().or(z.date()).nullable().optional(),
  note: z.string().optional(),
  weights: z.record(z.string(), z.number()).optional()
});
