import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { money } from '../../constants.js';
import TiltCard from './TiltCard';
import OdometerTicker from './OdometerTicker';
import {
  MapPin,
  Clock,
  Zap,
  CheckCircle2,
  Users,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export interface NoticeCardProps {
  gig: {
    _id: string;
    title: string;
    category: string;
    requiredSkill: string;
    durationHours: number;
    startTime?: string;
    budget: number;
    city: string;
    customerId?: string;
    urgency?: 'Low' | 'Medium' | 'High';
    distanceKm?: number;
    status?: 'Open' | 'Booked' | 'In-progress' | 'Completed' | 'Cancelled';
    applicants?: number;
    fitReason?: string;
  };
  role?: 'customer' | 'worker' | 'admin' | 'guest';
  isOwner?: boolean;
  isApplied?: boolean;
  isSaved?: boolean;
  onApply?: () => void;
  onViewApplicants?: () => void;
  className?: string;
}

export const NoticeCard: React.FC<NoticeCardProps> = ({
  gig,
  role = 'guest',
  isOwner = false,
  isApplied = false,
  isSaved = false,
  onApply,
  onViewApplicants,
  className = '',
}) => {
  const isHighUrgency = gig.urgency === 'High';
  const isBooked = gig.status === 'Booked' || gig.status === 'In-progress';

  // Format start time
  const startDate = gig.startTime ? new Date(gig.startTime) : null;
  const timeFormatted = startDate
    ? startDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : 'Flexible';

  return (
    <TiltCard maxTilt={5} scale={1.01} glareOpacity={0.12} className={`h-full ${className}`}>
      <article
        className="relative bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950/80 rounded-[26px] shadow-card hover:shadow-elevated hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300 flex flex-col justify-between p-5 group overflow-hidden h-full gap-4"
      >
        {/* Top Metadata Row */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-[10px] bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                {gig.category}
              </span>
              {isHighUrgency && (
                <motion.span
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="shimmer-badge flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-[8px] bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40"
                >
                  <Zap className="w-2.5 h-2.5 fill-current" />
                  <span>Urgent</span>
                </motion.span>
              )}
            </div>

            {/* Pricing Display with Tabular Nums */}
            <div className="text-right shrink-0">
              <div className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tabular-nums tracking-tight flex items-baseline justify-end">
                <span>₹</span>
                <OdometerTicker value={gig.budget} height={26} className="text-slate-900 dark:text-white" />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                ₹{Math.round(gig.budget / (gig.durationHours || 2))}/hr
              </div>
            </div>
          </div>

          {/* Gig Title */}
          <Link to={`/gigs/${gig._id}`} className="block">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
              {gig.title}
            </h3>
          </Link>

          {/* Single Clear Schedule Strip (R_outer 26px - 20px padding = R_inner ~10px; using 12px for clean visual pill) */}
          <div className="bg-slate-50 dark:bg-[#12271D]/70 rounded-[12px] p-3 border border-slate-100 dark:border-emerald-950 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
                <span className="font-medium">{timeFormatted} · {gig.durationHours}h window</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {gig.requiredSkill}
              </span>
            </div>

            <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="h-full origin-left bg-gradient-to-r from-emerald-600 via-emerald-400 to-amber-400 rounded-full"
                style={{ width: `${Math.min(100, (gig.durationHours / 6) * 100)}%` }}
              />
            </div>
          </div>

          {/* Location & Distance */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" strokeWidth={2} />
            <span className="truncate">{gig.city}</span>
            {typeof gig.distanceKm === 'number' && (
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                ({gig.distanceKm.toFixed(1)} km)
              </span>
            )}
          </div>
        </div>

        {/* Footer Row & Primary Action (Spaced without divider rule) */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" strokeWidth={2} />
            <span>
              {gig.applicants !== undefined
                ? `${gig.applicants} applicant${gig.applicants === 1 ? '' : 's'}`
                : 'Open for pros'}
            </span>
          </div>

          {role === 'customer' && isOwner ? (
            <Link
              to={`/gigs/${gig._id}/ranked`}
              className="px-3.5 py-1.5 rounded-[12px] text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-colors flex items-center gap-1 shadow-xs"
            >
              <span>Match Pros</span>
              <ArrowUpRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2.2} />
            </Link>
          ) : role === 'worker' ? (
            <Link
              to={`/gigs/${gig._id}`}
              className="px-3.5 py-1.5 rounded-[12px] text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-colors flex items-center gap-1 shadow-xs"
            >
              <span>{isApplied ? 'Applied' : 'View & Apply'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2.2} />
            </Link>
          ) : (
            <Link
              to={`/gigs/${gig._id}`}
              className="px-3.5 py-1.5 rounded-[12px] text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-emerald-950/80 hover:bg-emerald-50 dark:hover:bg-emerald-900/70 transition-colors flex items-center gap-1"
            >
              <span>View Details</span>
              <ArrowUpRight className="w-3.5 h-3.5 translate-y-[0.5px]" strokeWidth={2} />
            </Link>
          )}
        </div>
      </article>
    </TiltCard>
  );
};
