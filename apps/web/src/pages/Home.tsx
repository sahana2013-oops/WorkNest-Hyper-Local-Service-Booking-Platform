import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import InteractiveGlobe from '../components/InteractiveGlobe';
import { NoticeCard } from '../components/ui';
import TiltCard from '../components/ui/TiltCard';
import TimeDial from '../components/ui/TimeDial';
import AirTrafficRadar from '../components/ui/AirTrafficRadar';
import { SpotlightCard, MagneticWrap, SplitTextReveal, KineticMarquee } from '../components/ui/KineticMotion';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Sliders,
  ChevronRight,
  Layers,
  Lock,
  Check,
  Wrench,
  Hammer,
  Paintbrush,
  Tv,
  Bug,
  Key,
} from 'lucide-react';

export const VISUAL_CATEGORIES = [
  {
    id: 'plumbing',
    name: 'Plumbing',
    hindiName: 'नल एवं पाइप मरम्मत',
    icon: Wrench,
    image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=1600&q=95',
    desc: 'Water taps, pipe leakage & drainage',
    hindiDesc: 'नल लीकेज, पाइप फिटिंग व सिंक रिपेयर',
    wageRange: '₹200–₹450/hr',
    prosCount: 38,
  },
  {
    id: 'electrical',
    name: 'Electrical',
    hindiName: 'बिजली एवं वायरिंग',
    icon: Zap,
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1600&q=95',
    desc: 'MCB switches, ceiling fans & wiring',
    hindiDesc: 'स्विचबोर्ड, पंखे, शॉर्ट सर्किट व वायरिंग',
    wageRange: '₹250–₹500/hr',
    prosCount: 46,
  },
  {
    id: 'carpentry',
    name: 'Carpentry',
    hindiName: 'बढ़ई एवं लकड़ी काम',
    icon: Hammer,
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1600&q=95',
    desc: 'Door hinges, furniture & shelves',
    hindiDesc: 'दरवाजे, फर्नीचर जोड़ना व लकड़ी मरम्मत',
    wageRange: '₹220–₹450/hr',
    prosCount: 29,
  },
  {
    id: 'painting',
    name: 'Painting',
    hindiName: 'दीवार रंगाई व पुट्टी',
    icon: Paintbrush,
    image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1600&q=95',
    desc: 'Wall putty, texture & touch-ups',
    hindiDesc: 'वॉल पेंटिंग, वाटरप्रूफिंग व पुट्टी काम',
    wageRange: '₹200–₹400/hr',
    prosCount: 31,
  },
  {
    id: 'appliance',
    name: 'Appliance Repair',
    hindiName: 'उपकरण एवं मशीन मरम्मत',
    icon: Tv,
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=95',
    desc: 'Washing machines, microwave & fridge',
    hindiDesc: 'वाशिंग मशीन, फ्रिज व माइक्रोवेव रिपेयर',
    wageRange: '₹250–₹550/hr',
    prosCount: 34,
  },
  {
    id: 'cleaning',
    name: 'Cleaning',
    hindiName: 'डीप क्लीनिंग व सफाई',
    icon: CheckCircle2,
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1600&q=95',
    desc: 'Bathroom scrubbing & foam sanitization',
    hindiDesc: 'बाथरूम, किचन व पूरी घर की गहरी सफाई',
    wageRange: '₹180–₹350/hr',
    prosCount: 52,
  },
  {
    id: 'pest',
    name: 'Pest Control',
    hindiName: 'कीट एवं दीमक नियंत्रण',
    icon: Bug,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1600&q=95',
    desc: 'Anti-termite spray & cockroach gel',
    hindiDesc: 'कॉकरोच, खटमल व दीमक से सुरक्षा',
    wageRange: '₹300–₹600/hr',
    prosCount: 22,
  },
  {
    id: 'masonry',
    name: 'Masonry',
    hindiName: 'राजमिस्त्री व टाइल मरम्मत',
    icon: Layers,
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=95',
    desc: 'Tile regrouting, cement & brickwork',
    hindiDesc: 'फर्श की टाइल, सीमेंट प्लास्टर व चिनाई',
    wageRange: '₹250–₹500/hr',
    prosCount: 25,
  },
  {
    id: 'hvac',
    name: 'HVAC Repair',
    hindiName: 'AC सर्विस व कूलिंग गैस',
    icon: Sparkles,
    image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1600&q=95',
    desc: 'AC jet foam wash & gas refill',
    hindiDesc: 'स्प्लिट AC सर्विस, गैस टॉपअप व कॉइल वॉश',
    wageRange: '₹350–₹750/hr',
    prosCount: 41,
  },
  {
    id: 'locksmith',
    name: 'Locksmith',
    hindiName: 'ताला-चाबी व सुरक्षा लॉक',
    icon: Key,
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1600&q=95',
    desc: 'Emergency lock opening & duplicate keys',
    hindiDesc: 'लॉक खोलना, चाबी बनवाना व नया ताला लगाना',
    wageRange: '₹200–₹450/hr',
    prosCount: 19,
  },
];

function AnimatedCounter({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 650;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {prefix}
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}
      {suffix}
    </span>
  );
}

const MARQUEE_ROW_ONE = [
  { city: 'Bengaluru', trade: 'Electrician · Indiranagar', metric: 'Arriving in 16m' },
  { city: 'Mumbai', trade: 'Master Plumber · Bandra', metric: '₹450/hr locked' },
  { city: 'Delhi NCR', trade: 'AC Jet Wash · Gurugram', metric: '4.95 rating' },
  { city: 'Hyderabad', trade: 'Finish Carpenter · Jubilee Hills', metric: '3h slot' },
  { city: 'Pune', trade: 'Waterproofing · Kothrud', metric: 'Escrow verified' },
];

const MARQUEE_ROW_TWO = [
  { city: 'Chennai', trade: 'Kitchen Hood Service · Adyar', metric: 'Arriving in 22m' },
  { city: 'Kolkata', trade: 'MCB Panel Check · Salt Lake', metric: '₹380/hr locked' },
  { city: 'Ahmedabad', trade: 'Smart Lock Setup · SG Highway', metric: '5.0 rating' },
  { city: 'Bengaluru', trade: 'Bathroom Mixer Install · HSR', metric: '2.5h slot' },
  { city: 'Mumbai', trade: 'Wall Putty & Paint · Powai', metric: 'Verified ID' },
];

export default function Home() {
  const { user } = useAuth();
  const [selectedCity] = useState('Bangalore');
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const globeParallaxY = useTransform(heroScroll, [0, 1], [0, -34]);
  const globeParallaxScale = useTransform(heroScroll, [0, 1], [1, 0.965]);

  // Category Panel State
  const [selectedCategory, setSelectedCategory] = useState('Plumbing');
  const [categoryGigs, setCategoryGigs] = useState<any[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Fetch gigs when selectedCategory changes
  useEffect(() => {
    setCategoryLoading(true);
    api(`/gigs?category=${encodeURIComponent(selectedCategory)}`)
      .then((data) => {
        setCategoryGigs((data.gigs || []).slice(0, 6));
        setCategoryLoading(false);
      })
      .catch(() => {
        // Fallback demo items if backend network is quiet
        setCategoryGigs([
          {
            _id: 'demo-1',
            title: `Professional ${selectedCategory} Service`,
            category: selectedCategory,
            requiredSkill: 'Specialist',
            durationHours: 3,
            budget: 750,
            city: 'Indiranagar, Bangalore',
            urgency: 'Medium',
            distanceKm: 1.2,
            applicants: 3,
          },
          {
            _id: 'demo-2',
            title: `Urgent ${selectedCategory} Task Assistance`,
            category: selectedCategory,
            requiredSkill: 'Technician',
            durationHours: 2.5,
            budget: 650,
            city: 'Bandra West, Mumbai',
            urgency: 'High',
            distanceKm: 0.9,
            applicants: 4,
          },
          {
            _id: 'demo-3',
            title: `On-Demand ${selectedCategory} Work Window`,
            category: selectedCategory,
            requiredSkill: 'Consultant',
            durationHours: 4,
            budget: 950,
            city: 'Cyber Hub, Gurugram',
            urgency: 'Low',
            distanceKm: 2.1,
            applicants: 2,
          },
        ]);
        setCategoryLoading(false);
      });
  }, [selectedCategory]);

  return (
    <div className="relative min-h-screen overflow-hidden text-[#0D2318] dark:text-[#F0FDF4] transition-colors">
      {/* 1. CENTERED HERO SECTION WITH 3D INTERACTIVE GLOBE */}
      <section ref={heroRef} className="pt-8 pb-10 sm:pt-12 sm:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-[68px] tracking-tight leading-[1.06] text-slate-900 dark:text-white max-w-4xl mx-auto">
          <SplitTextReveal text="Verified electricians & plumbers" />{' '}
          <SplitTextReveal
            text="at your door in 30 mins."
            delay={0.2}
            className="text-amber-600 dark:text-amber-400"
          />
        </h1>

        {/* Primary & Secondary Role-Aware Magnetic CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-7 pb-1"
        >
          <MagneticWrap strength={0.28} className="w-full sm:w-auto">
            <Link
              to={
                user?.role === 'Worker'
                  ? '/profile'
                  : user?.role === 'Admin'
                  ? '/admin'
                  : user?.role === 'Customer'
                  ? '/post'
                  : '/auth?role=Customer&redirect=/post'
              }
              className="btn-shimmer w-full sm:w-auto px-8 py-3.5 rounded-[16px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              <span>
                {user?.role === 'Worker'
                  ? 'Open Pro Schedule'
                  : user?.role === 'Admin'
                  ? 'Open Admin Console'
                  : 'Book a Verified Pro'}
              </span>
              <ArrowRight className="w-4 h-4 translate-y-[0.5px] group-hover:translate-x-1 transition-transform" strokeWidth={2.2} />
            </Link>
          </MagneticWrap>
          <MagneticWrap strength={0.22} className="w-full sm:w-auto">
            <Link
              to={user?.role === 'Customer' ? '/bookings' : '/gigs'}
              className="w-full sm:w-auto px-8 py-3.5 rounded-[16px] bg-white dark:bg-[#0B1B13] border border-slate-200/90 dark:border-emerald-900/80 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#12271D] active:scale-[0.98] font-semibold text-sm shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <span>{user?.role === 'Customer' ? 'My Bookings' : 'Browse open jobs'}</span>
              <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 translate-y-[0.5px]" strokeWidth={2} />
            </Link>
          </MagneticWrap>
        </motion.div>

        {/* Centered Live Product Booking Snapshot (Crisp Vector Card + Spotlight Glow) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 w-full flex justify-center"
        >
          <div className="w-full max-w-lg mx-auto">
            <TiltCard maxTilt={6} scale={1.015} glareOpacity={0.14} className="w-full">
              <SpotlightCard className="w-full rounded-[26px] bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-xl border border-slate-200/80 dark:border-emerald-900/70">
            <div className="p-4 w-full text-left">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <motion.span
                      animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-[12px] bg-emerald-500 pointer-events-none"
                    />
                    <div className="w-11 h-11 rounded-[12px] bg-emerald-600 text-white font-display font-bold text-sm flex items-center justify-center relative z-10 shadow-sm">
                      RK
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                        Ravi Kumar · Master Electrician
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-200 tabular-nums mt-0.5">
                      1.2 km away · 4.9 rating · Next slot 3:00 PM
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="font-display font-black text-lg text-slate-900 dark:text-white">
                    ₹350<span className="text-xs font-semibold text-slate-600 dark:text-slate-300">/hr</span>
                  </div>
                  <Link
                    to={user?.role === 'Worker' ? '/gigs' : user?.role === 'Customer' ? '/post' : '/auth?role=Customer&redirect=/post'}
                    className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline inline-block mt-0.5"
                  >
                    {user?.role === 'Worker' ? 'Browse jobs →' : 'Book slot →'}
                  </Link>
                </div>
              </div>
              </div>
              </SpotlightCard>
            </TiltCard>
          </div>
        </motion.div>

        {/* Monumental 3D Interactive India Globe Centerpiece with Scroll Depth Parallax */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: globeParallaxY, scale: globeParallaxScale }}
          className="w-full mt-6 relative flex flex-col items-center will-change-transform"
        >
          <InteractiveGlobe />
        </motion.div>
      </section>

      {/* 1B. DUAL-TRACK INFINITE DISPATCH MARQUEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 space-y-2.5">
        <KineticMarquee items={MARQUEE_ROW_ONE} durationSec={30} />
        <KineticMarquee items={MARQUEE_ROW_TWO} reverse durationSec={34} />
      </section>

      {/* 2. TRADE CATEGORIES PANEL WITH ACTIVE JOBS */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-24 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
              10 home trades at fixed city rates
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Select a trade to inspect active neighborhood jobs and standard hourly pay.
            </p>
          </div>
          <Link
            to="/gigs"
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Browse all jobs</span>
            <ArrowRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2} />
          </Link>
        </div>

        {/* Visual Category Cards Grid (Staggered Scroll Entrance + 3D Tilt) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {VISUAL_CATEGORIES.map((cat, idx) => {
            const isSelected = selectedCategory === cat.name;
            const Icon = cat.icon;

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.42, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
              >
                <TiltCard maxTilt={14} scale={1.04} glareOpacity={0.26}>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`group relative w-full rounded-[24px] overflow-hidden text-left transition-all duration-300 aspect-[4/3] flex flex-col justify-between p-3.5 border ${
                      isSelected
                        ? 'ring-2 ring-amber-500 dark:ring-amber-400 border-transparent shadow-xl'
                        : 'border-slate-200/90 dark:border-emerald-950/80 hover:border-emerald-500/80 hover:shadow-xl'
                    } bg-[#0B1B13]`}
                  >
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="eager"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 pointer-events-none"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    <div className="flex items-center justify-between w-full relative z-10">
                      <motion.div
                        whileHover={{ rotate: 12 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                        className="w-7 h-7 rounded-[10px] bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center"
                      >
                        <Icon className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
                      </motion.div>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0, rotate: -45 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                            className="w-6 h-6 rounded-[10px] bg-amber-500 text-slate-950 flex items-center justify-center shadow-md"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="relative z-10">
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-white tracking-tight leading-tight">
                        {cat.name}
                      </h3>
                      <div className="text-xs font-bold text-emerald-300 mt-0.5 leading-tight">
                        {cat.hindiName}
                      </div>
                      <div className="text-[11px] text-white/90 font-semibold mt-1 tabular-nums">
                        {cat.wageRange} · {cat.prosCount} pros
                      </div>
                    </div>
                  </button>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Dynamic Jobs Display with Smooth AnimatePresence Cross-Fade */}
        <div className="bg-white/90 dark:bg-[#0B1B13]/90 backdrop-blur-xl rounded-[28px] p-6 sm:p-7 border border-slate-200/80 dark:border-emerald-950/80 shadow-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedCategory}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    Open {selectedCategory} jobs
                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 ml-2">
                      ({VISUAL_CATEGORIES.find((c) => c.name === selectedCategory)?.hindiName})
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                    {VISUAL_CATEGORIES.find((c) => c.name === selectedCategory)?.desc} · {VISUAL_CATEGORIES.find((c) => c.name === selectedCategory)?.wageRange}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <Link
              to={`/gigs?category=${encodeURIComponent(selectedCategory)}`}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              <span>All {selectedCategory} jobs</span>
              <ArrowRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2} />
            </Link>
          </div>

          <AnimatePresence mode="wait">
            {categoryLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-56 rounded-[18px] bg-slate-100 dark:bg-[#12271D]/60 animate-pulse border border-slate-200/60 dark:border-emerald-950"
                  />
                ))}
              </motion.div>
            ) : categoryGigs.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 text-center text-slate-600 dark:text-slate-200 text-xs"
              >
                No open jobs right now in {selectedCategory}.
                <div className="mt-4">
                  <Link
                    to={user?.role === 'Worker' ? '/gigs' : user?.role === 'Admin' ? '/admin' : '/post'}
                    className="px-5 py-2.5 rounded-[14px] text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 shadow-sm inline-block"
                  >
                    {user?.role === 'Worker'
                      ? 'Explore other trades'
                      : user?.role === 'Admin'
                      ? 'Open Admin Console'
                      : `Post a ${selectedCategory} job`}
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`jobs-${selectedCategory}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {categoryGigs.map((gig, gIdx) => (
                  <motion.div
                    key={gig._id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: gIdx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <NoticeCard
                      gig={gig}
                      role={
                        user?.role === 'Customer'
                          ? 'customer'
                          : user?.role === 'Worker'
                          ? 'worker'
                          : user?.role === 'Admin'
                          ? 'admin'
                          : 'guest'
                      }
                      isOwner={Boolean(user?.role === 'Customer' && user?._id && gig.customerId === user._id)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. NEARBY PROS & UPFRONT PAY ESTIMATOR */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto mb-24 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
              Preview nearby pros &amp; calculate exact pay
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Inspect verified local specialists around Bengaluru and drag the dial to price a 2–6 hour visit.
            </p>
          </div>
          <Link
            to="/how-it-works"
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>See how matching works</span>
            <ArrowRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2} />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <AirTrafficRadar />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <TimeDial city={selectedCity} hourlyRate={480} />
        </motion.div>
      </section>

      {/* 4. EDITORIAL TRUST & MATCHING BREAKDOWN */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto mb-20 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
            Ranked by distance &amp; neighbor reviews — paid after sign-off
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Every specialist is ranked on merit with zero paid ad boosts, and your slot stays locked exclusively to you.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Card 1: Crisp Vector Typography + Animated Merit Bars + Linear Spotlight */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7"
          >
            <TiltCard maxTilt={5} scale={1.01} glareOpacity={0.14} className="h-full">
              <SpotlightCard className="h-full rounded-[28px] bg-white dark:bg-[#0B1B13] p-6 sm:p-7 border border-slate-200/80 dark:border-emerald-950/80">
              <div className="h-full flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="w-10 h-10 rounded-[14px] bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/60">
                    <Sliders className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-2">
                      Ranked on merit, not bidding wars
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 max-w-xl leading-relaxed">
                      Pros are scored transparently on proximity, verified trade badges, and past neighbor feedback before you book.
                    </p>
                  </div>

                  <div className="space-y-3.5 bg-slate-50 dark:bg-[#12271D]/70 p-4 sm:p-5 rounded-[14px] border border-slate-100 dark:border-emerald-950 tabular-nums">
                    <div>
                      <div className="flex justify-between text-[13px] font-semibold text-slate-800 dark:text-slate-100 mb-1.5">
                        <span>Neighborhood Distance (30%)</span>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">1.2 km away</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full origin-left bg-emerald-600 rounded-full"
                          style={{ width: '88%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[13px] font-semibold text-slate-800 dark:text-slate-100 mb-1.5">
                        <span>Verified Trade Skill (25%)</span>
                        <span className="text-emerald-700 dark:text-emerald-300 font-bold">ID &amp; Trade Checked</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full origin-left bg-emerald-500 rounded-full"
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[13px] font-semibold text-slate-800 dark:text-slate-100 mb-1.5">
                        <span>Verified Neighbor Rating (20%)</span>
                        <span className="text-amber-600 dark:text-amber-400 font-bold">4.92 / 5.0</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.95, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full origin-left bg-amber-500 rounded-full"
                          style={{ width: '95%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[13px] font-medium text-slate-600 dark:text-slate-200">
                  <span>22 automatic safety checks</span>
                  <Link to="/trust" className="text-amber-600 dark:text-amber-400 font-bold hover:underline">
                    Read safety standards →
                  </Link>
                </div>
              </div>
              </SpotlightCard>
            </TiltCard>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5"
          >
            <TiltCard maxTilt={5} scale={1.01} glareOpacity={0.14} className="h-full">
              <SpotlightCard className="h-full rounded-[28px] bg-white dark:bg-[#0B1B13] p-6 sm:p-7 border border-slate-200/80 dark:border-emerald-950/80">
              <div className="h-full flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="w-10 h-10 rounded-[14px] bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-900/50">
                    <Lock className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-2">
                      Locked window. Protected payout.
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                      Once you pick a window, your pro’s calendar slot is reserved exclusively for you with zero double-bookings.
                    </p>
                  </div>

                  <div className="space-y-3 text-[13px]">
                    <motion.div
                      whileHover={{ x: 4 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="p-4 rounded-[14px] bg-slate-50 dark:bg-[#12271D]/75 border border-slate-100 dark:border-emerald-950 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" strokeWidth={2} />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">Confirmed Single-Pro Reservation</div>
                        <div className="text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">No overlapping slots on the worker’s schedule</div>
                      </div>
                    </motion.div>
                    <motion.div
                      whileHover={{ x: 4 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                      className="p-4 rounded-[14px] bg-slate-50 dark:bg-[#12271D]/75 border border-slate-100 dark:border-emerald-950 flex items-start gap-3"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" strokeWidth={2} />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">Escrow Held Until Completion</div>
                        <div className="text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">Funds release only after your approval</div>
                      </div>
                    </motion.div>
                  </div>
                </div>

                <div className="text-[13px] font-medium text-slate-600 dark:text-slate-200">
                  Two-way verified ratings after every job
                </div>
              </div>
              </SpotlightCard>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* 5. UNIFIED TRUST METRICS & CTA FINALE (Animated Counters + Spotlight + Kinetic Glow) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto mb-20">
        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <SpotlightCard
            spotlightColor="rgba(16, 185, 129, 0.22)"
            amberAccent="rgba(245, 158, 11, 0.16)"
            className="relative rounded-[30px] bg-[#0B1B13] text-white p-8 sm:p-12 shadow-elevated border border-emerald-900/60 space-y-10"
          >
          <motion.div
            animate={{ opacity: [0.35, 0.65, 0.35], scale: [1, 1.08, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none"
          />
          <motion.div
            animate={{ opacity: [0.25, 0.5, 0.25], scale: [1, 1.12, 1] }}
            transition={{ duration: 7, delay: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center sm:text-left tabular-nums relative z-10">
            <div>
              <div className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight mb-1">
                <AnimatedCounter to={2.4} decimals={1} prefix="₹" suffix=" Cr+" />
              </div>
              <div className="text-xs text-emerald-200/80">Paid directly to local tradespeople</div>
            </div>
            <div>
              <div className="font-display font-black text-3xl sm:text-4xl text-emerald-400 tracking-tight mb-1">
                <AnimatedCounter to={30} prefix="Under " suffix="m" />
              </div>
              <div className="text-xs text-emerald-200/80">Typical neighborhood arrival window</div>
            </div>
            <div>
              <div className="font-display font-black text-3xl sm:text-4xl text-amber-400 tracking-tight mb-1">
                <AnimatedCounter to={4.9} decimals={1} suffix=" / 5" />
              </div>
              <div className="text-xs text-emerald-200/80">Average homeowner &amp; pro rating</div>
            </div>
            <div>
              <div className="font-display font-black text-3xl sm:text-4xl text-teal-300 tracking-tight mb-1">
                <AnimatedCounter to={8} suffix=" Cities" />
              </div>
              <div className="text-xs text-emerald-200/80">Active across Tier-1 Indian metros</div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left relative z-10">
            <div className="max-w-xl">
              <h2 className="font-display font-black text-2xl sm:text-4xl tracking-tight leading-tight mb-2">
                {user?.role === 'Worker'
                  ? 'Ready for your next neighborhood job?'
                  : user?.role === 'Admin'
                  ? 'Monitor marketplace operations'
                  : 'Need something fixed today?'}
              </h2>
              <p className="text-emerald-100 text-sm leading-relaxed">
                {user?.role === 'Worker'
                  ? 'Keep your schedule and GPS fresh to win top merit slots near you.'
                  : user?.role === 'Admin'
                  ? 'Review live match traces, rule versions, and account health in real time.'
                  : 'Post your job in under a minute with fair city rates held safely in escrow.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full lg:w-auto">
              <MagneticWrap strength={0.25} className="w-full sm:w-auto">
                <Link
                  to={
                    user?.role === 'Worker'
                      ? '/gigs'
                      : user?.role === 'Admin'
                      ? '/admin'
                      : user?.role === 'Customer'
                      ? '/post'
                      : '/auth?role=Customer&redirect=/post'
                  }
                  className="btn-shimmer w-full sm:w-auto px-7 py-3.5 rounded-[16px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md active:scale-[0.98] transition-all text-center"
                >
                  {user?.role === 'Worker'
                    ? 'Browse Open Jobs'
                    : user?.role === 'Admin'
                    ? 'Open Admin Console'
                    : 'Post a Job'}
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={0.2} className="w-full sm:w-auto">
                <Link
                  to={
                    user?.role === 'Worker'
                      ? '/profile'
                      : user?.role === 'Customer'
                      ? '/bookings'
                      : user?.role === 'Admin'
                      ? '/gigs'
                      : '/auth?role=Worker&mode=signup'
                  }
                  className="w-full sm:w-auto px-7 py-3.5 rounded-[16px] bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm active:scale-[0.98] transition-all text-center"
                >
                  {user?.role === 'Worker'
                    ? 'My Pro Schedule'
                    : user?.role === 'Customer'
                    ? 'My Bookings'
                    : user?.role === 'Admin'
                    ? 'Explore Jobs'
                    : 'Join as a Trade Pro'}
                </Link>
              </MagneticWrap>
            </div>
          </div>
          </SpotlightCard>
        </motion.div>
      </section>
    </div>
  );
}
