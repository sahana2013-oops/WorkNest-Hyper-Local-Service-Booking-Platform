export const CATEGORIES = [
  { id: 'home-services', name: 'Home Services', niches: ['Cleaning', 'Plumbing', 'Electrical', 'Painting', 'Moving & Packing'] },
  { id: 'tutoring', name: 'Education & Tutoring', niches: ['School Tutoring', 'Exam Prep', 'Music Lessons'] },
  { id: 'delivery', name: 'Delivery & Logistics', niches: ['Food Delivery', 'Parcel Pickup', 'Furniture Transport'] },
  { id: 'technology', name: 'Technology & IT', niches: ['Data Entry', 'IT Helpdesk', 'Device Setup'] },
  { id: 'design', name: 'Design & Creative', niches: ['Logo Design', 'Social Media', 'Video Editing'] },
  { id: 'events', name: 'Events & Photography', niches: ['Event Coverage', 'Product Shoots', 'Event Help'] },
  { id: 'business', name: 'Business & Professional', niches: ['Resume Writing', 'Virtual Assistant', 'Translation'] },
  { id: 'personal', name: 'Personal Assistance', niches: ['Errand Runs', 'Elder Care', 'Pet Sitting'] },
  { id: 'repair', name: 'Repair & Maintenance', niches: ['Appliance Repair', 'AC Service', 'Car Detailing'] },
  { id: 'marketing', name: 'Marketing & Digital', niches: ['SEO', 'Content Writing', 'Ads & Campaigns'] },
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
];

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
