import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, ArrowUpRight, Flame } from 'lucide-react';
import { money } from '../constants.js';
import { Badge } from './ui';
import TiltCard from './ui/TiltCard';
import OdometerTicker from './ui/OdometerTicker';

export default function GigCard({ g, action }) {
  const isUrgent = g.urgency === 'High';

  const startTimeFormatted = g.startTime
    ? new Date(g.startTime).toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <TiltCard maxTilt={8} scale={1.02} glareOpacity={0.16}>
      <article className="bg-white dark:bg-[#0B1B13] rounded-[28px] border border-slate-200/80 dark:border-emerald-950/80 shadow-soft overflow-hidden flex flex-col transition-all group h-full">
        {/* Card Header Gradient */}
        <div className="bg-gradient-to-br from-emerald-800 via-[#13493c] to-emerald-950 text-white p-5 flex justify-between items-start relative overflow-hidden">
          <div className="flex items-center gap-2 z-10">
            <span className="bg-white/95 text-emerald-900 text-[11px] font-black px-3 py-1 rounded-full shadow-sm">
              {g.category}
            </span>
            {isUrgent && (
              <span className="bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                <Flame className="w-3 h-3 fill-amber-950" /> URGENT
              </span>
            )}
          </div>
          <div className="text-right z-10">
            <div className="text-amber-300 font-black text-xl lg:text-2xl drop-shadow-sm flex items-baseline justify-end">
              <span>₹</span>
              <OdometerTicker value={g.budget} height={28} className="text-amber-300" />
            </div>
            <p className="text-[10px] text-white/70 font-semibold">fixed wage</p>
          </div>
          {/* Subtle decorative glow */}
          <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-400/20 rounded-full blur-xl pointer-events-none" />
        </div>

      {/* Card Content Body */}
      <div className="p-6 flex flex-col flex-1">
        <Link to={`/gigs/${g._id}`} className="block group-hover:text-gold transition-colors">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-black text-base lg:text-lg text-forest leading-snug line-clamp-1 group-hover:text-gold transition-colors">
              {g.title}
            </h3>
            <ArrowUpRight className="w-4 h-4 text-forest/40 group-hover:text-gold transition-colors flex-shrink-0 mt-1" />
          </div>
        </Link>

        <p className="text-xs lg:text-sm text-grey mt-2 line-clamp-2 flex-1 leading-relaxed">
          {g.description}
        </p>

        {/* Skill and Attribute Chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          <Badge variant="forest" size="sm">
            {g.requiredSkill}
          </Badge>
          <Badge variant="grey" size="sm" icon={<Clock className="w-3 h-3" />}>
            {g.durationHours} hrs
          </Badge>
          <Badge variant="deep" size="sm">
            {g.urgency} Urgency
          </Badge>
        </div>

        {/* Card Footer Metadata */}
        <div className="flex justify-between items-center mt-5 pt-4 border-t border-forest/10 text-xs font-bold text-grey">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-forest/50" />
            <span>{g.city}</span>
          </div>
          <div className="flex items-center gap-1">
            <span>{startTimeFormatted}</span>
          </div>
          {g.applicants != null && (
            <div className="flex items-center gap-1 text-forest/70">
              <Users className="w-3.5 h-3.5" />
              <span>{g.applicants} applied</span>
            </div>
          )}
        </div>

        {action && <div className="mt-4 pt-2">{action}</div>}
      </div>
    </article>
  </TiltCard>
);
}
