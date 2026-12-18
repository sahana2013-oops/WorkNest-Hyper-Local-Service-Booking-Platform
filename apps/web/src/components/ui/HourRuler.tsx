import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

export interface BusyInterval {
  startHour: number; // 0 to 24 (can be fractional, e.g. 14.5 for 2:30 PM)
  endHour: number;
  label?: string;
}

export interface HourRulerProps {
  variant?: 'picker' | 'mini' | 'worker-row' | 'timeline';
  startHour?: number;       // e.g. 18 (6 PM)
  durationHours?: number;   // 2 to 6
  onChange?: (startHour: number, durationHours: number) => void;
  busyIntervals?: BusyInterval[];
  minDuration?: number;     // R-04 min (default 2)
  maxDuration?: number;     // R-04 max (default 6)
  isPastHatched?: boolean;  // R-06 hatching for hours before current local hour
  currentHour?: number;     // 0 to 24 for timeline 'now' marker
  status?: 'Assigned' | 'In-progress' | 'Completed';
  urgency?: 'Low' | 'Medium' | 'High';
  isMoreThan24h?: boolean;  // R-22 soft warning
  className?: string;
  label?: string;
}

export const HourRuler: React.FC<HourRulerProps> = ({
  variant = 'picker',
  startHour = 10,
  durationHours = 3,
  onChange,
  busyIntervals = [],
  minDuration = 2,
  maxDuration = 6,
  isPastHatched = false,
  currentHour,
  status,
  urgency,
  isMoreThan24h = false,
  className = '',
  label = 'Time Window Ruler',
}) => {
  const rulerRef = useRef<HTMLDivElement>(null);
  const [internalStart, setInternalStart] = useState<number>(startHour);
  const [internalDuration, setInternalDuration] = useState<number>(durationHours);
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);
  const [isResizingRight, setIsResizingRight] = useState(false);
  const [resistanceTooltip, setResistanceTooltip] = useState<string | null>(null);

  useEffect(() => {
    setInternalStart(startHour);
  }, [startHour]);

  useEffect(() => {
    setInternalDuration(durationHours);
  }, [durationHours]);

  // Clamp and snap helper (snap to 0.25h / 15 min)
  const snapTo15m = (h: number) => Math.round(h * 4) / 4;

  const handlePointerDownWindow = (e: React.PointerEvent) => {
    if (variant !== 'picker') return;
    e.preventDefault();
    setIsDraggingWindow(true);
    const startX = e.clientX;
    const initialStart = internalStart;
    const rulerWidth = rulerRef.current?.getBoundingClientRect().width || 1;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaHours = (deltaX / rulerWidth) * 24;
      let newStart = snapTo15m(initialStart + deltaHours);

      // Boundaries (0 to 24 - internalDuration)
      if (newStart < 0) newStart = 0;
      if (newStart + internalDuration > 24) newStart = 24 - internalDuration;

      setInternalStart(newStart);
      onChange?.(newStart, internalDuration);
    };

    const handlePointerUp = () => {
      setIsDraggingWindow(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handlePointerDownResize = (e: React.PointerEvent) => {
    if (variant !== 'picker') return;
    e.stopPropagation();
    e.preventDefault();
    setIsResizingRight(true);
    const startX = e.clientX;
    const initialDuration = internalDuration;
    const rulerWidth = rulerRef.current?.getBoundingClientRect().width || 1;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaHours = (deltaX / rulerWidth) * 24;
      let rawDuration = initialDuration + deltaHours;
      let newDuration = snapTo15m(rawDuration);

      if (rawDuration < minDuration) {
        setResistanceTooltip(`Min ${minDuration}h required (R-04)`);
        newDuration = minDuration;
      } else if (rawDuration > maxDuration) {
        setResistanceTooltip(`Max ${maxDuration}h allowed (R-04)`);
        newDuration = maxDuration;
      } else {
        setResistanceTooltip(null);
      }

      if (internalStart + newDuration > 24) {
        newDuration = 24 - internalStart;
      }

      setInternalDuration(newDuration);
      onChange?.(internalStart, newDuration);
    };

    const handlePointerUp = () => {
      setIsResizingRight(false);
      setResistanceTooltip(null);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (variant !== 'picker') return;
    const step = e.shiftKey ? 1 : 0.25; // Shift: 1h, regular: 15m
    let handled = false;

    if (e.key === 'ArrowRight') {
      const nextStart = Math.min(24 - internalDuration, internalStart + step);
      setInternalStart(nextStart);
      onChange?.(nextStart, internalDuration);
      handled = true;
    } else if (e.key === 'ArrowLeft') {
      const prevStart = Math.max(0, internalStart - step);
      setInternalStart(prevStart);
      onChange?.(prevStart, internalDuration);
      handled = true;
    } else if (e.key === 'ArrowUp') {
      const nextDur = Math.min(maxDuration, internalDuration + step);
      if (internalStart + nextDur <= 24) {
        setInternalDuration(nextDur);
        onChange?.(internalStart, nextDur);
      }
      handled = true;
    } else if (e.key === 'ArrowDown') {
      const prevDur = Math.max(minDuration, internalDuration - step);
      setInternalDuration(prevDur);
      onChange?.(internalStart, prevDur);
      handled = true;
    }

    if (handled) {
      e.preventDefault();
    }
  };

  const formatHourString = (decimalHour: number) => {
    const totalMinutes = Math.round(decimalHour * 60);
    const h24 = Math.floor(totalMinutes / 60) % 24;
    const m = totalMinutes % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${m === 0 ? '00' : m < 10 ? '0' + m : m} ${period}`;
  };

  // Check collision with busy intervals
  const endHour = internalStart + internalDuration;
  const hasCollision = busyIntervals.some(
    (b) => Math.max(b.startHour, internalStart) < Math.min(b.endHour, endHour)
  );

  // Compact mini variant
  if (variant === 'mini') {
    const leftPercent = (startHour / 24) * 100;
    const widthPercent = (durationHours / 24) * 100;

    return (
      <div className={`relative w-full h-4 bg-ink/10 rounded-full overflow-hidden ${className}`}>
        {/* 6, 12, 18 hour notch markers */}
        <div className="absolute top-0 bottom-0 left-[25%] w-[1px] bg-ink/20" />
        <div className="absolute top-0 bottom-0 left-[50%] w-[1px] bg-ink/30" />
        <div className="absolute top-0 bottom-0 left-[75%] w-[1px] bg-ink/20" />

        {/* Selected window */}
        <div
          className="absolute top-0 bottom-0 bg-marigold rounded-full shadow-sm"
          style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
        />
      </div>
    );
  }

  // Calculate percentages
  const windowLeft = (internalStart / 24) * 100;
  const windowWidth = (internalDuration / 24) * 100;
  const nowPercent = currentHour !== undefined ? (currentHour / 24) * 100 : null;

  return (
    <div className={`w-full select-none ${className}`}>
      {/* Header Info / Accessibility Label */}
      <div className="flex items-center justify-between text-xs mb-1.5 font-medium text-ink/80 dark:text-paper/80">
        <span className="font-display font-semibold text-ink dark:text-paper">{label}</span>
        <span className="tabular-nums font-mono text-[11px] bg-paper dark:bg-ink px-2 py-0.5 rounded border border-ink/10 shadow-xs">
          {formatHourString(internalStart)} – {formatHourString(internalStart + internalDuration)} ({internalDuration}h)
        </span>
      </div>

      {/* The 24-Hour Ruler Canvas */}
      <div
        ref={rulerRef}
        role={variant === 'picker' ? 'slider' : undefined}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={24}
        aria-valuenow={internalStart}
        aria-valuetext={`Starts ${formatHourString(internalStart)}, lasts ${internalDuration} hours`}
        tabIndex={variant === 'picker' ? 0 : -1}
        onKeyDown={handleKeyDown}
        className={`relative w-full h-11 bg-paper dark:bg-ink/70 border border-ink/20 dark:border-paper/20 rounded-control overflow-visible transition-colors ${
          variant === 'picker' ? 'cursor-grab focus:ring-2 focus:ring-marigold focus:ring-offset-1' : ''
        }`}
      >
        {/* Past Hours Hatching (R-06) */}
        {isPastHatched && currentHour !== undefined && currentHour > 0 && (
          <div
            className="absolute top-0 bottom-0 left-0 bg-[repeating-linear-gradient(45deg,rgba(15,47,38,0.08),rgba(15,47,38,0.08)_4px,transparent_4px,transparent_8px)] border-r border-ink/20 pointer-events-none"
            style={{ width: `${(Math.min(24, currentHour) / 24) * 100}%` }}
          />
        )}

        {/* Busy Windows (Hatched collision layer) */}
        {busyIntervals.map((b, idx) => (
          <div
            key={idx}
            title={b.label || 'Busy'}
            className="absolute top-0 bottom-0 bg-[repeating-linear-gradient(135deg,rgba(217,63,106,0.18),rgba(217,63,106,0.18)_4px,transparent_4px,transparent_8px)] border-l border-r border-gulal/40 pointer-events-none"
            style={{
              left: `${(b.startHour / 24) * 100}%`,
              width: `${((b.endHour - b.startHour) / 24) * 100}%`,
            }}
          />
        ))}

        {/* Ruler Ticks and Hour Numerals */}
        <div className="absolute inset-0 flex justify-between pointer-events-none px-1">
          {Array.from({ length: 25 }).map((_, h) => {
            const isMajor = h === 0 || h === 6 || h === 12 || h === 18 || h === 24;
            const isMedium = h % 3 === 0 && !isMajor;

            return (
              <div key={h} className="relative flex flex-col items-center">
                <div
                  className={`w-[1px] ${
                    isMajor
                      ? 'h-4 bg-ink/60 dark:bg-paper/60'
                      : isMedium
                      ? 'h-2.5 bg-ink/35 dark:bg-paper/35'
                      : 'h-1.5 bg-sage/60 dark:bg-sage/40'
                  }`}
                />
                {isMajor && (
                  <span className="text-[10px] tabular-nums font-mono text-ink/70 dark:text-paper/70 mt-1">
                    {h === 24 ? '24' : h}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Active Window Segment */}
        <motion.div
          layout
          onPointerDown={handlePointerDownWindow}
          className={`absolute top-1 bottom-1 rounded-md transition-shadow select-none ${
            hasCollision
              ? 'bg-gulal/30 border-2 border-gulal shadow-md'
              : 'bg-marigold text-ink shadow-sm'
          } ${isDraggingWindow ? 'cursor-grabbing shadow-md' : 'cursor-grab'}`}
          style={{
            left: `${windowLeft}%`,
            width: `${windowWidth}%`,
          }}
        >
          {/* Inner Label */}
          <div className="w-full h-full flex items-center justify-center px-2 overflow-hidden pointer-events-none">
            <span className="text-[11px] font-display font-black tracking-tight text-ink truncate">
              {formatHourString(internalStart)} ({internalDuration}h)
            </span>
          </div>

          {/* Right edge drag handle for resizing duration */}
          {variant === 'picker' && (
            <div
              onPointerDown={handlePointerDownResize}
              className="absolute top-0 bottom-0 right-0 w-4 cursor-ew-resize flex items-center justify-center hover:bg-black/10 active:bg-black/20 rounded-r-md transition-colors"
              title="Drag to adjust duration (2–6h)"
            >
              <div className="w-1 h-4 bg-ink/40 rounded-full" />
            </div>
          )}
        </motion.div>

        {/* Moving 'Now' Marker for Live Timeline */}
        {nowPercent !== null && (
          <div
            className="absolute top-0 bottom-0 w-[2px] bg-peacock z-20 pointer-events-none"
            style={{ left: `${nowPercent}%` }}
          >
            <div className="w-2.5 h-2.5 bg-peacock rounded-full -translate-x-[4px] -translate-y-1 shadow-xs" />
          </div>
        )}

        {/* Resistance Tooltip */}
        {resistanceTooltip && (
          <div className="absolute -top-7 right-0 bg-ink text-paper text-[10px] font-medium px-2 py-0.5 rounded shadow-md pointer-events-none animate-pulse">
            {resistanceTooltip}
          </div>
        )}
      </div>

      {/* Soft Warning Note (R-22: Urgency High & Start > 24h away) */}
      {urgency === 'High' && isMoreThan24h && (
        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded px-2.5 py-1">
          <span>⚠️</span>
          <span>R-22 Notice: High urgency micro-gigs typically start within 24 hours.</span>
        </div>
      )}

      {/* Collision Alert (R-01/R-14) */}
      {hasCollision && (
        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-gulal bg-red-50 dark:bg-red-950/40 border border-gulal/30 rounded px-2.5 py-1">
          <span>⛔</span>
          <span>Time slot collides with an existing booking (R-14). Pick another slot.</span>
        </div>
      )}
    </div>
  );
};
