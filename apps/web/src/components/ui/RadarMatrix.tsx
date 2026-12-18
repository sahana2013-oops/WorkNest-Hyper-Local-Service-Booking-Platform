import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sliders, ShieldCheck, MapPin, Star, Award, Calendar, Zap, ArrowRight } from 'lucide-react';
import OdometerTicker from './OdometerTicker';

interface DimensionWeight {
  key: string;
  label: string;
  weight: number; // 0 to 100
  icon: any;
  color: string;
}

interface WorkerCandidate {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rawScores: {
    proximity: number;   // 0-100
    skills: number;
    rating: number;
    availability: number;
    experience: number;
  };
}

const INITIAL_WEIGHTS: DimensionWeight[] = [
  { key: 'proximity', label: 'Distance Proximity', weight: 30, icon: MapPin, color: '#10B981' },
  { key: 'skills', label: 'Skill Alignment', weight: 25, icon: Award, color: '#00F0FF' },
  { key: 'rating', label: 'Verified Ratings', weight: 20, icon: Star, color: '#FBBF24' },
  { key: 'availability', label: 'Slot Availability', weight: 15, icon: Calendar, color: '#818CF8' },
  { key: 'experience', label: 'Trade Longevity', weight: 10, icon: ShieldCheck, color: '#F472B6' },
];

const CANDIDATES: WorkerCandidate[] = [
  {
    id: 'w-1',
    name: 'Arjun Pro',
    role: 'Licensed Electrician',
    avatar: 'A',
    rawScores: { proximity: 96, skills: 94, rating: 98, availability: 90, experience: 85 },
  },
  {
    id: 'w-2',
    name: 'Kavita Sundaram',
    role: 'Plumbing & Leak Specialist',
    avatar: 'K',
    rawScores: { proximity: 82, skills: 99, rating: 97, availability: 95, experience: 92 },
  },
  {
    id: 'w-3',
    name: 'Deepak Joshi',
    role: 'HVAC Technician',
    avatar: 'D',
    rawScores: { proximity: 98, skills: 88, rating: 92, availability: 80, experience: 78 },
  },
  {
    id: 'w-4',
    name: 'Meera Rao',
    role: 'Carpentry Craftsman',
    avatar: 'M',
    rawScores: { proximity: 74, skills: 95, rating: 99, availability: 98, experience: 96 },
  },
];

export default function RadarMatrix() {
  const [weights, setWeights] = useState<DimensionWeight[]>(INITIAL_WEIGHTS);

  const handleWeightChange = (key: string, val: number) => {
    setWeights((prev) =>
      prev.map((w) => (w.key === key ? { ...w, weight: Math.max(5, Math.min(60, val)) } : w))
    );
  };

  // Compute composite score for each candidate based on dynamic weights
  const totalWeight = weights.reduce((acc, w) => acc + w.weight, 0);

  const scoredCandidates = CANDIDATES.map((c) => {
    let scoreSum = 0;
    weights.forEach((w) => {
      const raw = (c.rawScores as any)[w.key] || 80;
      scoreSum += raw * (w.weight / totalWeight);
    });
    return {
      ...c,
      finalScore: Number(scoreSum.toFixed(1)),
    };
  }).sort((a, b) => b.finalScore - a.finalScore);

  // SVG Radar Pentagon Calculations
  const cx = 150;
  const cy = 150;
  const maxRadius = 100;
  const numAxes = weights.length;

  const getCoordinates = (radius: number, index: number) => {
    const angle = (index * 2 * Math.PI) / numAxes - Math.PI / 2;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  // Polygon points string for the dynamic weights
  const polygonPoints = weights
    .map((w, i) => {
      const r = (w.weight / 60) * maxRadius;
      const pt = getCoordinates(r, i);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  return (
    <div className="w-full squircle-card p-6 sm:p-8 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-elevated">
      {/* Header (no filler badge) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
        <div>
          <h3 className="font-display font-extrabold text-xl text-[#0D2318] dark:text-[#F0FDF4]">
            See How Match Priorities Shift Rankings
          </h3>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
          Adjust sliders to see pro scores recalculate live
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-6">
        {/* Left: SVG Pentagon Radar Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-[300px] h-[300px]">
            <svg className="w-full h-full">
              {/* Background Reference Pentagons (25%, 50%, 75%, 100%) */}
              {[0.25, 0.5, 0.75, 1.0].map((scale) => {
                const points = Array.from({ length: numAxes })
                  .map((_, i) => {
                    const pt = getCoordinates(maxRadius * scale, i);
                    return `${pt.x},${pt.y}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={scale}
                    points={points}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-slate-200 dark:text-emerald-950/80"
                  />
                );
              })}

              {/* Radial Spokes */}
              {weights.map((_, i) => {
                const pt = getCoordinates(maxRadius, i);
                return (
                  <line
                    key={i}
                    x1={cx}
                    y1={cy}
                    x2={pt.x}
                    y2={pt.y}
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-slate-200 dark:text-emerald-950/80"
                  />
                );
              })}

              {/* Active Morphing Weight Polygon */}
              <motion.polygon
                points={polygonPoints}
                fill="rgba(16, 185, 129, 0.28)"
                stroke="#10B981"
                strokeWidth="2.5"
                className="transition-all duration-150"
              />

              {/* Pentagon Vertex Handles */}
              {weights.map((w, i) => {
                const r = (w.weight / 60) * maxRadius;
                const pt = getCoordinates(r, i);
                return (
                  <circle
                    key={w.key}
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill={w.color}
                    className="shadow-sm"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Center: Interactive Sliders */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Weighted Dimensions
          </div>
          {weights.map((w) => {
            const Icon = w.icon;
            return (
              <div key={w.key} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" style={{ color: w.color }} />
                    <span>{w.label}</span>
                  </span>
                  <span className="font-mono font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                    {w.weight}%
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  value={w.weight}
                  onChange={(e) => handleWeightChange(w.key, Number(e.target.value))}
                  className="w-full accent-emerald-600 dark:accent-emerald-400 h-1.5 bg-slate-200 dark:bg-emerald-950 rounded-lg cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Right: Live Re-Ordering Ranked Pro Cards */}
        <div className="lg:col-span-3 space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Live Re-Ranked Dispatch
          </div>
          <div className="space-y-2">
            {scoredCandidates.map((c, rank) => (
              <motion.div
                key={c.id}
                layout
                transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                  rank === 0
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/80 border-emerald-500/60 shadow-xs'
                    : 'bg-white dark:bg-[#07130D] border-slate-200/80 dark:border-emerald-950/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                      rank === 0
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    #{rank + 1}
                  </span>
                  <div>
                    <div className="font-bold text-[#0D2318] dark:text-[#F0FDF4]">{c.name}</div>
                    <div className="text-[10px] text-slate-400">{c.role}</div>
                  </div>
                </div>

                <div className="font-mono font-black text-sm text-emerald-600 dark:text-emerald-400">
                  <OdometerTicker value={`${c.finalScore}%`} height={20} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
