import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../auth.jsx';
import {
  Layers,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  Lock,
  Clock,
  ArrowRight,
  Sparkles,
  MapPin,
  Cpu,
  HeartHandshake,
  Zap,
} from 'lucide-react';
import ExplodedCardSequence from '../components/ui/ExplodedCardSequence';
import RadarMatrix from '../components/ui/RadarMatrix';
import { SpotlightCard, MagneticWrap, SplitTextReveal } from '../components/ui/KineticMotion';

export default function HowItWorks() {
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [viewMode, setViewMode] = useState<'simple' | 'tech'>('simple');

  const stepsSimple = [
    {
      num: '01',
      title: 'Pick Your Task & Time in 60 Seconds',
      tagline: 'Simple 2 to 6 Hour Fixed Windows',
      desc: 'No endless phone calls or haggling over quotes. Tell us what you need done, pick a 2 to 6 hour time slot that fits your day, and pin your neighborhood.',
      bullets: [
        'Capped duration ensures jobs get finished without open-ended delays',
        'Transparent upfront pricing based on verified city trade standards',
        'Clear scheduled arrival with real-time ETA updates',
      ],
      icon: Clock,
      stat: '< 60 sec setup',
    },
    {
      num: '02',
      title: 'Smart Instant Match with Nearby Verified Pros',
      tagline: 'Top-Rated Local Pros at Your Door',
      desc: 'Our engine instantly checks verified tradespeople within a 15km radius of your location, matching you with the highest-rated pro with verified skills.',
      bullets: [
        'Proximity-first dispatch: nearest vetted pro arrives under 30 minutes',
        'Identity & skill-verified badge check before dispatch',
        'Real reviews and completed job histories from verified neighbors',
      ],
      icon: Zap,
      stat: '30 min arrival',
    },
    {
      num: '03',
      title: 'Guaranteed Slot Lock — Zero Double-Booking',
      tagline: 'Instant Confirmed Reservation',
      desc: 'Once you choose your pro, their schedule is instantly reserved for you. No double bookings, no ghosting, and no last-minute cancellations.',
      bullets: [
        'Instant confirmation locks your time slot on the pro’s calendar',
        'Live in-app chat opens immediately for instant coordination',
        'Real-time status updates: On the Way → Arrived → In Progress',
      ],
      icon: ShieldCheck,
      stat: '100% Guaranteed Lock',
    },
    {
      num: '04',
      title: 'Safe Escrow & Two-Way Community Reviews',
      tagline: 'Money Released Only When You Are 100% Satisfied',
      desc: 'Your payment is safely held until the work is fully inspected and completed. Both you and the pro rate each other to keep our community safe and respectful.',
      bullets: [
        'Zero upfront cash risk — funds release only upon your digital sign-off',
        'Reciprocal ratings keep both customers and workers accountable',
        'Full receipt, itemized invoice, and permanent warranty record',
      ],
      icon: HeartHandshake,
      stat: 'Zero Cash Risk',
    },
  ];

  const stepsTech = [
    {
      num: '01',
      title: 'Fixed 2–6 Hour Booking Windows',
      tagline: 'Clear Scopes & City-Fair Hourly Pricing',
      desc: 'Traditional platforms make you wait hours or negotiate unpredictable quotes. WorkNest uses fixed 2.0 to 6.0 hour booking windows with upfront city wage benchmarks.',
      bullets: [
        'Duration caps prevent scope creep and protect worker hours',
        'City-indexed minimum hourly rates keep pay fair for pros',
        'Advance start-time buffers ensure realistic travel time',
      ],
      icon: Clock,
      stat: 'Fixed 2–6h Window',
    },
    {
      num: '02',
      title: 'Five-Factor Merit Ranking',
      tagline: 'Zero Paid Boosts · 100% Transparent Scoring',
      desc: 'Instead of opaque ad-driven bidding, WorkNest scores every nearby verified helper across 5 transparent factors before showing matches.',
      bullets: [
        'Neighborhood Proximity (30%) ensures quick local arrival',
        'Verified Trade Skill (25%) matches active category credentials',
        'Past Neighbor Rating (20%) from verified completed bookings',
        'Open Calendar Slots (15%) with zero time overlaps',
        'Trade Experience & Completed Jobs (10%)',
      ],
      icon: Cpu,
      stat: '5-Factor Score',
    },
    {
      num: '03',
      title: 'Exclusive Single-Caller Slot Lock',
      tagline: 'Zero Double-Bookings Under High Demand',
      desc: 'Even if two homeowners try to book the same worker at the exact same moment, only one reservation goes through — guaranteeing your pro is yours alone.',
      bullets: [
        'Single atomic slot lock prevents overlapping appointments',
        'Immediate conflict check before payment holds are placed',
        'Real-time calendar updates keep pro schedules accurate',
      ],
      icon: ShieldCheck,
      stat: 'Single-Slot Lock',
    },
    {
      num: '04',
      title: 'Protected Escrow & Two-Way Ratings',
      tagline: 'Payout Released Only After Completion',
      desc: 'Your payment stays safely in escrow throughout the visit. When work wraps up, both homeowner and pro leave reciprocal ratings.',
      bullets: [
        'Zero cash risk — funds stay protected until your sign-off',
        'Two-way ratings keep expectations respectful on both sides',
        'Permanent itemized booking record for full accountability',
      ],
      icon: Lock,
      stat: 'Escrow Protected',
    },
  ];

  const currentSteps = viewMode === 'simple' ? stepsSimple : stepsTech;
  const activeData = currentSteps[activeStep];
  const StepIcon = activeData.icon;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left transition-colors">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight mb-4">
          <SplitTextReveal text="How WorkNest Works" />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6"
        >
          From booking a fixed 2–6 hour window to verified arrival and safe payout — see how every job stays simple and fair.
        </motion.p>

        {/* View Mode Switcher Pill with Spring Sliding Indicator */}
        <div className="inline-flex p-1 rounded-[18px] bg-slate-200/80 dark:bg-emerald-950/80 border border-slate-300/60 dark:border-emerald-800/60 text-xs font-bold shadow-inner">
          <button
            onClick={() => setViewMode('simple')}
            className={`relative px-4 py-1.5 rounded-[14px] transition-colors flex items-center gap-1.5 ${
              viewMode === 'simple'
                ? 'text-[#0D2318] dark:text-[#F0FDF4]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {viewMode === 'simple' && (
              <motion.span
                layoutId="how-view-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 bg-white dark:bg-[#0B1B13] rounded-[14px] shadow-xs"
              />
            )}
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 relative z-10" />
            <span className="relative z-10">For Homeowners</span>
          </button>
          <button
            onClick={() => setViewMode('tech')}
            className={`relative px-4 py-1.5 rounded-[14px] transition-colors flex items-center gap-1.5 ${
              viewMode === 'tech'
                ? 'text-[#0D2318] dark:text-[#F0FDF4]'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {viewMode === 'tech' && (
              <motion.span
                layoutId="how-view-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 bg-white dark:bg-[#0B1B13] rounded-[14px] shadow-xs"
              />
            )}
            <Cpu className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 relative z-10" />
            <span className="relative z-10">Inside Fair Matching</span>
          </button>
        </div>
      </div>

      {/* Step Tabs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
        {/* Left Column (Step Selector with Shared Layout Highlight) */}
        <div className="lg:col-span-5 space-y-3">
          {currentSteps.map((s, idx) => (
            <motion.button
              key={s.num}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 400, damping: 26 }}
              onClick={() => setActiveStep(idx)}
              className={`relative w-full p-5 rounded-[24px] border text-left transition-colors overflow-hidden ${
                activeStep === idx
                  ? 'border-emerald-600/60 dark:border-emerald-400/60 shadow-elevated'
                  : 'bg-white/60 dark:bg-[#0B1B13]/65 border-slate-200/70 dark:border-emerald-900/70 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-[#0B1B13]'
              }`}
            >
              {activeStep === idx && (
                <motion.div
                  layoutId="how-active-step"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 bg-white dark:bg-[#0B1B13] z-0"
                />
              )}
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-black font-mono tabular-nums ${activeStep === idx ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>
                    STEP {s.num}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-[10px] bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40 tabular-nums">
                    {s.stat}
                  </span>
                </div>
                <h3 className={`font-display font-bold text-base ${activeStep === idx ? 'text-[#0D2318] dark:text-[#F0FDF4]' : 'text-slate-700 dark:text-slate-300'}`}>
                  {s.title}
                </h3>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Right Column (Spotlight Active Step Showcase) */}
        <SpotlightCard className="lg:col-span-7 bg-white dark:bg-[#0B1B13] rounded-[28px] p-8 border border-slate-200/80 dark:border-emerald-950 shadow-elevated">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewMode}-${activeStep}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
                  {activeData.title}
                </h2>
                <motion.div
                  initial={{ scale: 0.8, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="w-10 h-10 rounded-[14px] bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0"
                >
                  <StepIcon className="w-5 h-5" />
                </motion.div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {activeData.desc}
              </p>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-emerald-950">
                <div className="text-xs font-bold text-[#0D2318] dark:text-[#F0FDF4] mb-2">
                  {viewMode === 'simple' ? 'What you get' : 'Key protections'}
                </div>
                {activeData.bullets.map((b, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.06 }}
                    className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-emerald-950 flex items-center justify-between">
                <MagneticWrap strength={0.25}>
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
                    className="btn-shimmer px-5 py-2.5 rounded-[14px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <span>
                      {user?.role === 'Worker'
                        ? 'Open Pro Schedule'
                        : user?.role === 'Admin'
                        ? 'Open Admin Console'
                        : 'Book a Verified Pro'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </MagneticWrap>
                <Link
                  to="/gigs"
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline transition-colors"
                >
                  Browse open jobs →
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </SpotlightCard>
      </div>

      {/* Cinematic 3D Exploded Anatomy of a Verified Booking */}
      <ExplodedCardSequence />

      {/* Interactive P-11 Multi-Factor Pentagon Radar Balancer */}
      <div className="my-14">
        <RadarMatrix />
      </div>

      {/* Feature Deep Dive Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="p-6 squircle-card bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-card hover:translate-y-[-3px] transition-transform">
          <div className="w-10 h-10 squircle-icon bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-700 dark:text-emerald-400 mb-4">
            <Sliders className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4] mb-2">
            Fair Pricing Engine
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
            Statutory city minimum wages and skill premiums computed in real time. Never overpay, never exploit workers.
          </p>
        </div>

        <div className="p-6 squircle-card bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-card hover:translate-y-[-3px] transition-transform">
          <div className="w-10 h-10 squircle-icon bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4] mb-2">
            MatchRegister Audit Trail
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
            Every match calculation and dispatch decision is logged with an immutable audit hash for total accountability.
          </p>
        </div>

        <div className="p-6 squircle-card bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-card hover:translate-y-[-3px] transition-transform">
          <div className="w-10 h-10 squircle-icon bg-teal-50 dark:bg-teal-950/80 flex items-center justify-center text-teal-600 dark:text-teal-400 mb-4">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4] mb-2">
            Live GPS Freshness
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
            Pro coordinates refresh continuously. You only get matched with helpers currently available in your immediate zone.
          </p>
        </div>
      </div>
    </main>
  );
}
