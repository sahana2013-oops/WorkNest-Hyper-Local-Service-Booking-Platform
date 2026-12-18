import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../auth.jsx';
import { SpotlightCard, SplitTextReveal } from '../components/ui/KineticMotion';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  AlertTriangle,
  Scale,
  FileText,
  Search,
  ExternalLink,
  UserCheck,
  Coins,
  Cpu,
} from 'lucide-react';

export default function TrustAndSafety() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | 'Customer' | 'Worker' | 'Invariants'>('All');

  const rules = [
    { code: 'R-01', title: 'Age Verification', desc: 'All registered workers must be 18+ years of age with verified Government ID.', type: 'Hard Rule', category: 'Worker' },
    { code: 'R-02', title: 'Indian Mobile Validation', desc: 'Must possess a valid 10-digit Indian phone number verified through OTP.', type: 'Hard Rule', category: 'Customer' },
    { code: 'R-03', title: 'Verification Badge Required', desc: 'Workers cannot apply for trade tasks without an active verification badge.', type: 'Hard Rule', category: 'Worker' },
    { code: 'R-04', title: 'Duration Cap (2.0h–6.0h)', desc: 'Micro-gigs are strictly capped between 2 and 6 hours to prevent exploitation.', type: 'Hard Rule', category: 'Worker' },
    { code: 'R-05', title: 'Hourly Rate Ceiling', desc: 'Customer offer must meet or exceed the worker hourly rate ceiling.', type: 'Hard Rule', category: 'Worker' },
    { code: 'R-06', title: 'Account Suspension Guard', desc: 'Suspended customer or worker accounts are instantly blocked from dispatch.', type: 'Hard Rule', category: 'Customer' },
    { code: 'R-07', title: 'Future Timestamp Requirement', desc: 'Task start time must be strictly set in the future with advance buffer.', type: 'Hard Rule', category: 'Customer' },
    { code: 'R-08', title: 'Two-Way Reciprocal Ratings', desc: 'Both customer and worker must submit ratings on completed bookings.', type: 'Hard Rule', category: 'Customer' },
    { code: 'R-09', title: 'Mandatory Feedback on Low Rating', desc: 'Ratings ≤ 2 stars require mandatory explanatory feedback for fairness.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-10', title: 'Single Rating per Booking', desc: 'Duplicate or spam ratings are blocked; only one review per party per gig.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-11', title: 'Worker Hourly Rate > 0', desc: 'Worker base rate must be strictly positive and adhere to city minimums.', type: 'Hard Rule', category: 'Worker' },
    { code: 'R-12', title: 'Wage Deviation Warning (>30%)', desc: 'Notifies posters if their budget deviates more than 30% from city benchmark.', type: 'Soft Rule', category: 'Customer' },
    { code: 'R-13', title: 'Forward-Only Lifecycle Stepper', desc: 'Job states advance forward only: Assigned → In-Progress → Completed.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-14', title: 'Atomic Race Safety & Overlap Guard', desc: 'Guarantees zero concurrent double-bookings and verifies schedule availability.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-15', title: 'Open Gig Application Only', desc: 'Workers can apply only to open status gigs that have not yet been reserved.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-16', title: 'Password Complexity', desc: 'Minimum 8 characters with letter and number requirements (Auth v2).', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-17', title: 'Strict Mobile Format', desc: 'Ensures proper E.164 / Indian standard formatting for notifications.', type: 'Hard Rule', category: 'Invariants' },
    { code: 'R-18', title: 'GPS Freshness Check (<48 Hours)', desc: 'Worker location coordinates must be refreshed within 48 hours for ranking.', type: 'Soft Rule', category: 'Invariants' },
    { code: 'R-19', title: 'Minimum Booking Wage Floor', desc: 'Guarantees statutory fair wage standards based on city cost of living.', type: 'Soft Rule', category: 'Worker' },
    { code: 'R-20', title: 'Search Radius Threshold', desc: 'Matches are constrained within max configured search radius (default 15–25km).', type: 'Hard Rule', category: 'Customer' },
    { code: 'R-21', title: 'Thin Results Banner (<3 Matches)', desc: 'Prompts poster to broaden search parameters when fewer than 3 matches exist.', type: 'Soft Rule', category: 'Customer' },
    { code: 'R-22', title: 'Minimum Advance Notice Window', desc: 'Ensures reasonable travel buffer for workers before task commencement.', type: 'Hard Rule', category: 'Worker' },
  ];

  const filteredRules = rules.filter((r) => {
    const matchesSearch =
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.desc.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'All' || r.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left transition-colors">
      {/* Header (Keynote reveal, balanced wrap) */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight mb-4">
          <SplitTextReveal text="22 built-in protections for every home booking" />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className="text-base text-slate-600 dark:text-slate-300 leading-relaxed"
        >
          Every booking, payout, and two-way review on WorkNest is automatically verified and recorded for both homeowner and worker protection.
        </motion.p>
      </div>

      {/* Safety Stat Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { icon: UserCheck, color: 'text-emerald-600 dark:text-emerald-400', title: '100% ID Checked', sub: 'Govt ID & Phone Verified' },
          { icon: Coins, color: 'text-amber-500', title: 'Escrow Shield', sub: 'Paid only on completion' },
          { icon: Lock, color: 'text-teal-600 dark:text-teal-400', title: 'Zero Overlaps', sub: 'Exclusive slot reservation' },
          { icon: Cpu, color: 'text-emerald-600 dark:text-amber-400', title: '22 Safeguards', sub: 'Automatic on every booking' },
        ].map(({ icon: StatIcon, color, title, sub }, idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, delay: idx * 0.06 }}
          >
            <SpotlightCard className="p-4 rounded-[22px] bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-card text-center h-full">
              <StatIcon className={`w-5 h-5 mx-auto mb-1.5 ${color}`} />
              <div className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4]">{title}</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{sub}</div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-[18px] bg-slate-100 dark:bg-emerald-950/70 border border-slate-200 dark:border-emerald-900/60 text-xs font-semibold">
          {(['All', 'Customer', 'Worker', 'Invariants'] as const).map((cat) => {
            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`relative px-3.5 py-1.5 rounded-[14px] transition-colors ${
                  active
                    ? 'text-[#0D2318] dark:text-[#F0FDF4]'
                    : 'text-slate-600 dark:text-emerald-300/70 hover:text-slate-900 dark:hover:text-emerald-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="trust-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white dark:bg-[#0B1B13] rounded-[14px] shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  {cat === 'All' ? 'All Rules (22)' : cat === 'Customer' ? 'Homeowner Safety' : cat === 'Worker' ? 'Worker Rights' : 'Booking Integrity'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-72 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search rules (e.g. escrow, age, rate)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 rounded-[14px] text-[#0D2318] dark:text-[#F0FDF4] shadow-xs focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Rules Grid (Spotlight Cards + Layout Reflow Animation) */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
        {filteredRules.map((rule, idx) => (
          <motion.div
            key={rule.code}
            layout
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.02, 0.25), ease: [0.16, 1, 0.3, 1] }}
          >
            <SpotlightCard className="p-5 rounded-[26px] bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 hover:border-emerald-500/50 shadow-card transition-colors h-full">
              <div className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-black text-sm text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {rule.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-[8px] ${
                        rule.type === 'Hard Rule'
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/50'
                          : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/50'
                      }`}
                    >
                      {rule.type === 'Hard Rule' ? 'Strictly Enforced' : 'Fairness Guard'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D2318] dark:text-[#F0FDF4] mb-1.5">
                    {rule.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-emerald-950 flex items-center justify-between text-[11px] text-slate-500 dark:text-emerald-400/70">
                  <span>Verified automatically</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </motion.div>

      {/* Role-Aware CTA */}
      <div className="p-8 squircle-card bg-[#0D2318] dark:bg-[#07130D] border border-emerald-900/50 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-elevated">
        <div>
          <h3 className="font-display font-bold text-xl mb-1 text-white">
            {user?.role === 'Admin'
              ? 'Need to Inspect Real Decision Traces?'
              : 'Protected by All 22 Rules Automatically'}
          </h3>
          <p className="text-xs text-emerald-100/70 max-w-xl">
            {user?.role === 'Admin'
              ? 'Administrative operators can view live MatchRegister scoring logs, parameter version histories, and CSV export telemetry.'
              : 'Every gig posted or accepted on WorkNest enforces these invariants automatically in real time.'}
          </p>
        </div>
        <Link
          to={
            user?.role === 'Admin'
              ? '/admin'
              : user?.role === 'Worker'
              ? '/profile'
              : user?.role === 'Customer'
              ? '/post'
              : '/gigs'
          }
          className="px-6 py-3 rounded-[16px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0 transition-colors shadow-xs"
        >
          {user?.role === 'Admin'
            ? 'Open Admin Console'
            : user?.role === 'Worker'
            ? 'Open Pro Schedule →'
            : user?.role === 'Customer'
            ? 'Post a Job →'
            : 'Explore Protected Jobs →'}
        </Link>
      </div>
    </main>
  );
}
