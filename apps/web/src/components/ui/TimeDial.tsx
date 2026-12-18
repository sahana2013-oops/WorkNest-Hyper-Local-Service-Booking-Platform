import React, { useState, useRef, useEffect, MouseEvent, TouchEvent } from 'react';
import { motion } from 'framer-motion';
import { Clock, ShieldCheck, Coins, Sparkles, AlertCircle } from 'lucide-react';
import OdometerTicker from './OdometerTicker';

interface TimeDialProps {
  initialHours?: number;
  hourlyRate?: number;
  city?: string;
  onHoursChange?: (hours: number, total: number) => void;
}

export default function TimeDial({
  initialHours = 3.5,
  hourlyRate = 450,
  city = 'Bengaluru',
  onHoursChange,
}: TimeDialProps) {
  const [hours, setHours] = useState(initialHours);
  const [isDragging, setIsDragging] = useState(false);
  const dialRef = useRef<HTMLDivElement | null>(null);

  // Hard Invariant R-04: Capped between 2.0 and 6.0 hours
  const MIN_HOURS = 2.0;
  const MAX_HOURS = 6.0;

  // Total math
  const travelAllowance = 120;
  const totalWage = Math.round(hours * hourlyRate + travelAllowance);

  // Map hours (2.0 to 6.0) to arc angle (-120deg to +120deg = 240deg sweep)
  const angle = ((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 240 - 120;

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = clientX - cx;
    const dy = clientY - cy;
    let rad = Math.atan2(dy, dx);
    let deg = (rad * 180) / Math.PI + 90; // Top is 0deg

    if (deg < -180) deg += 360;
    if (deg > 180) deg -= 360;

    // Constrain to arc from -120 to +120
    const clampedDeg = Math.max(-120, Math.min(120, deg));
    const newHours = Number(
      (MIN_HOURS + ((clampedDeg + 120) / 240) * (MAX_HOURS - MIN_HOURS)).toFixed(1)
    );

    setHours(newHours);
    onHoursChange?.(newHours, Math.round(newHours * hourlyRate + travelAllowance));
  };

  const handleMouseDown = (e: MouseEvent) => {
    setIsDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!isDragging) return;
      updateFromPointer(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="w-full rounded-[28px] p-6 sm:p-8 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 shadow-elevated relative overflow-hidden">
      {/* Header (no filler badge above title) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5">
        <div>
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0D2318] dark:text-[#F0FDF4]">
            Booking Duration &amp; Price Estimator
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Drag the dial or pick a fixed 2–6 hour window to preview exact upfront pay.
          </p>
        </div>

        <div className="text-left sm:text-right tabular-nums">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">City standard rate</div>
          <div className="font-bold text-sm text-[#0D2318] dark:text-[#F0FDF4]">{city} · ₹{hourlyRate}/hr</div>
        </div>
      </div>

      {/* Main Dial & Live Price readout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center my-6">
        {/* Left: Tactile Circular Dial */}
        <div className="md:col-span-6 flex flex-col items-center justify-center">
          <div
            ref={dialRef}
            onMouseDown={handleMouseDown}
            className="relative w-64 h-64 select-none cursor-pointer flex items-center justify-center"
          >
            {/* SVG Track Arc */}
            <svg className="w-full h-full -rotate-90">
              {/* Background Arc */}
              <circle
                cx="128"
                cy="128"
                r="96"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeDasharray="402"
                strokeDashoffset="134"
                className="text-slate-100 dark:text-emerald-950/60"
              />
              {/* Active Progress Arc */}
              <circle
                cx="128"
                cy="128"
                r="96"
                fill="none"
                stroke="url(#dialGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray="402"
                strokeDashoffset={402 - ((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 268}
                className="transition-all duration-75"
              />
              <defs>
                <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#00F0FF" />
                </linearGradient>
              </defs>
            </svg>

            {/* Glowing Drag Knob Handle */}
            <div
              className="absolute w-full h-full pointer-events-none"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white dark:bg-[#0B1B13] border-3 border-emerald-500 shadow-glow flex items-center justify-center pointer-events-auto">
                <div className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              </div>
            </div>

            {/* Center Readout Display */}
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Duration
              </div>
              <div className="font-display font-black text-4xl text-[#0D2318] dark:text-[#F0FDF4] flex items-baseline">
                <OdometerTicker value={hours.toFixed(1)} height={44} className="text-[#0D2318] dark:text-[#F0FDF4]" />
                <span className="text-xl ml-1 text-emerald-600 dark:text-emerald-400">h</span>
              </div>
              <div className="text-[10px] text-slate-400">Drag to adjust (2.0–6.0h)</div>
            </div>
          </div>

          {/* Quick Slot Preset Pills */}
          <div className="flex items-center gap-2 mt-2">
            {[2.0, 3.0, 4.0, 5.0, 6.0].map((h) => (
              <button
                key={h}
                onClick={() => {
                  setHours(h);
                  onHoursChange?.(h, Math.round(h * hourlyRate + travelAllowance));
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  hours === h
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-emerald-950/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>

        {/* Right: Live Dynamic Cost & Escrow Calculation (R_outer 28px, p-6/4 -> inner rounded-[14px], tabular-nums) */}
        <div className="md:col-span-6 space-y-4">
          <div className="p-5 rounded-[14px] bg-slate-50 dark:bg-emerald-950/40 border border-slate-200/80 dark:border-emerald-900/60 tabular-nums space-y-4">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">Price Breakdown</div>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between items-center">
                <span>Trade Hours ({hours.toFixed(1)}h × ₹{hourlyRate})</span>
                <span className="font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                  ₹{Math.round(hours * hourlyRate)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Travel &amp; Gear Allowance</span>
                <span className="font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                  ₹{travelAllowance}
                </span>
              </div>
              <div className="flex justify-between items-center text-emerald-700 dark:text-emerald-400 font-semibold pt-1">
                <span>Escrow Protection</span>
                <span>Included (₹0 extra fee)</span>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">Total upfront pay</div>
                <div className="text-2xl sm:text-3xl font-display font-black text-amber-600 dark:text-amber-400 flex items-baseline">
                  <span>₹</span>
                  <OdometerTicker value={totalWage} height={36} className="text-amber-600 dark:text-amber-400" />
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-[10px] bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
                  <span>Escrow Protected</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 p-3.5 rounded-[14px] bg-amber-500/10 border border-amber-500/20">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" strokeWidth={2} />
            <span>
              Jobs cap at 6.0 hours so pricing stays predictable and scope stays clear.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
