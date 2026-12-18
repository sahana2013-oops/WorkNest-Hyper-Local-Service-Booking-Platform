import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface FactorBreakdown {
  distanceScore?: number;      // 0.0 to 1.0 (weight 0.30)
  skillScore?: number;         // 0.0 to 1.0 (weight 0.25)
  availabilityScore?: number;  // 0.0 to 1.0 (weight 0.15)
  ratingScore?: number;        // 0.0 to 1.0 (weight 0.20)
  experienceScore?: number;    // 0.0 to 1.0 (weight 0.10)
  totalScore?: number;         // 0.0 to 1.0
}

export interface SoftRuleFlag {
  ruleId: string;    // e.g. 'R-18', 'R-19', 'R-20'
  message: string;
}

export interface FactorBarProps {
  factors: FactorBreakdown;
  softRules?: SoftRuleFlag[];
  className?: string;
  showLegend?: boolean;
}

export const FactorBar: React.FC<FactorBarProps> = ({
  factors,
  softRules = [],
  className = '',
  showLegend = true,
}) => {
  const [activeSegment, setActiveSegment] = useState<string | null>(null);

  // Weights according to P-11 invariant:
  // distance: 0.30, skill: 0.25, availability: 0.15, rating: 0.20, experience: 0.10
  const dVal = factors.distanceScore ?? 0.85;
  const sVal = factors.skillScore ?? 1.0;
  const aVal = factors.availabilityScore ?? 0.9;
  const rVal = factors.ratingScore ?? 0.88;
  const eVal = factors.experienceScore ?? 0.75;

  const dCont = dVal * 0.30;
  const sCont = sVal * 0.25;
  const aCont = aVal * 0.15;
  const rCont = rVal * 0.20;
  const eCont = eVal * 0.10;

  const totalCalculated = dCont + sCont + aCont + rCont + eCont;
  const total = factors.totalScore ?? totalCalculated;

  const segments = [
    {
      id: 'distance',
      label: 'Distance',
      maxWeight: 0.30,
      actualScore: dVal,
      contribution: dCont,
      color: 'bg-peacock',
      colorVar: 'var(--peacock)',
    },
    {
      id: 'skill',
      label: 'Skill Match',
      maxWeight: 0.25,
      actualScore: sVal,
      contribution: sCont,
      color: 'bg-marigold',
      colorVar: 'var(--marigold)',
    },
    {
      id: 'rating',
      label: 'Ratings',
      maxWeight: 0.20,
      actualScore: rVal,
      contribution: rCont,
      color: 'bg-[#4E8B6E]',
      colorVar: '#4E8B6E',
    },
    {
      id: 'availability',
      label: 'Availability',
      maxWeight: 0.15,
      actualScore: aVal,
      contribution: aCont,
      color: 'bg-[#194D3F]',
      colorVar: '#194D3F',
    },
    {
      id: 'experience',
      label: 'Experience',
      maxWeight: 0.10,
      actualScore: eVal,
      contribution: eCont,
      color: 'bg-sage',
      colorVar: 'var(--sage)',
    },
  ];

  return (
    <div className={`w-full select-none ${className}`}>
      {/* Top Header: Total Match Score + Active Segment Details */}
      <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
        <span className="font-display font-bold text-ink dark:text-paper">
          Explainable Match
        </span>
        <span className="tabular-nums font-mono text-[11px] text-ink/80 dark:text-paper/80 bg-ink/5 dark:bg-paper/10 px-2 py-0.5 rounded">
          {activeSegment
            ? (() => {
                const seg = segments.find((s) => s.id === activeSegment);
                return seg
                  ? `${seg.label}: ${seg.contribution.toFixed(2)} of ${seg.maxWeight.toFixed(2)} (${Math.round(seg.actualScore * 100)}%)`
                  : null;
              })()
            : `Overall Match: ${(total * 100).toFixed(0)}% (${total.toFixed(2)} / 1.00)`}
        </span>
      </div>

      {/* The 5-Segment Proportional Factor Bar */}
      <div
        className="relative w-full h-3.5 bg-ink/10 dark:bg-paper/10 rounded-full overflow-hidden flex shadow-inner"
        role="progressbar"
        aria-valuenow={Math.round(total * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Match score ${(total * 100).toFixed(0)} percent`}
      >
        {segments.map((seg) => {
          // Width proportional to contribution out of 1.0 (100%)
          const widthPercent = seg.contribution * 100;

          return (
            <motion.div
              key={seg.id}
              initial={{ width: 0 }}
              animate={{ width: `${widthPercent}%` }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setActiveSegment(seg.id)}
              onMouseLeave={() => setActiveSegment(null)}
              className={`${seg.color} h-full border-r border-paper/30 dark:border-ink/40 last:border-r-0 cursor-help transition-opacity ${
                activeSegment && activeSegment !== seg.id ? 'opacity-40' : 'opacity-100'
              }`}
              title={`${seg.label}: ${seg.contribution.toFixed(2)} of ${seg.maxWeight.toFixed(2)}`}
            />
          );
        })}
      </div>

      {/* Soft-Rule Notches Under the Bar (R-18, R-19, R-20) */}
      {softRules.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {softRules.map((rule, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700/60 rounded px-2 py-0.5"
              title={rule.message}
            >
              <span className="font-mono font-bold text-[10px] bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-1 rounded">
                {rule.ruleId}
              </span>
              <span className="truncate max-w-[220px]">{rule.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Color Legend (Compact) */}
      {showLegend && (
        <div className="flex items-center justify-between text-[10px] text-sage font-medium mt-1.5 px-0.5">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-peacock inline-block" />
            <span>Dist (.30)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-marigold inline-block" />
            <span>Skill (.25)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#4E8B6E] inline-block" />
            <span>Rating (.20)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#194D3F] inline-block" />
            <span>Avail (.15)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sage inline-block" />
            <span>Exp (.10)</span>
          </div>
        </div>
      )}
    </div>
  );
};
