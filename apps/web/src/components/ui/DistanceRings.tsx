import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export interface RingWorker {
  id: string;
  rank: number;
  name: string;
  distanceKm: number;
  bearingDeg?: number; // 0 = North, 90 = East, etc. Defaults to deterministic angle from id
  score: number;
}

export interface DistanceRingsProps {
  currentRadiusKm: number;      // e.g. 15
  onRadiusChange?: (km: number) => void;
  workers: RingWorker[];
  selectedWorkerId?: string | null;
  onSelectWorker?: (id: string) => void;
  maxAllowedRadiusKm?: number;  // search_radius_max, e.g. 25
  className?: string;
}

export const DistanceRings: React.FC<DistanceRingsProps> = ({
  currentRadiusKm = 15,
  onRadiusChange,
  workers = [],
  selectedWorkerId,
  onSelectWorker,
  maxAllowedRadiusKm = 25,
  className = '',
}) => {
  const size = 320; // SVG viewBox 320x320
  const center = size / 2;
  const radiusScale = (center - 24) / maxAllowedRadiusKm; // pixels per km

  const ringDistances = [5, 10, 15, 25];

  // Deterministic bearing generator if not provided
  const processedWorkers = useMemo(() => {
    return workers.map((w, idx) => {
      let bearing = w.bearingDeg;
      if (bearing === undefined) {
        // Hash string to angle
        let hash = 0;
        for (let i = 0; i < w.id.length; i++) {
          hash = (hash << 5) - hash + w.id.charCodeAt(i);
        }
        bearing = Math.abs(hash % 360);
      }

      // Convert polar to cartesian (0 deg is top / North)
      const rad = ((bearing - 90) * Math.PI) / 180;
      const r = Math.min(w.distanceKm, maxAllowedRadiusKm) * radiusScale;
      const x = center + r * Math.cos(rad);
      const y = center + r * Math.sin(rad);

      return {
        ...w,
        x,
        y,
        isWithinCurrentRadius: w.distanceKm <= currentRadiusKm,
      };
    });
  }, [workers, currentRadiusKm, maxAllowedRadiusKm, radiusScale, center]);

  const selectedWorker = processedWorkers.find((w) => w.id === selectedWorkerId);

  return (
    <div className={`flex flex-col items-center bg-paper dark:bg-[#122B23] border border-ink/15 dark:border-paper/15 rounded-sheet p-5 shadow-notice ${className}`}>
      {/* Header and Current Radius Label */}
      <div className="w-full flex items-center justify-between mb-3">
        <div>
          <h4 className="font-display font-bold text-base text-ink dark:text-paper leading-tight">
            Distance Rings
          </h4>
          <p className="text-xs text-sage">True bearing & proximity proof</p>
        </div>
        <div className="text-right">
          <span className="font-display font-black text-lg text-peacock dark:text-peacock/90 tabular-nums">
            {currentRadiusKm} km
          </span>
          <span className="block text-[10px] text-sage -mt-1">search radius</span>
        </div>
      </div>

      {/* Radial Diagram Canvas */}
      <div className="relative w-full aspect-square max-w-[320px]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full overflow-visible select-none"
        >
          {/* Faint Compass Axis Lines */}
          <line
            x1={center}
            y1={12}
            x2={center}
            y2={size - 12}
            stroke="currentColor"
            className="text-ink/10 dark:text-paper/10"
            strokeDasharray="3 3"
          />
          <line
            x1={12}
            y1={center}
            x2={size - 12}
            y2={center}
            stroke="currentColor"
            className="text-ink/10 dark:text-paper/10"
            strokeDasharray="3 3"
          />

          {/* Concentric Distance Rings */}
          {ringDistances.map((km) => {
            const r = km * radiusScale;
            const isCurrentLimit = km === currentRadiusKm;

            return (
              <g key={km}>
                <circle
                  cx={center}
                  cy={center}
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isCurrentLimit ? 2 : 1}
                  className={
                    isCurrentLimit
                      ? 'text-peacock/70 dark:text-peacock'
                      : 'text-ink/15 dark:text-paper/15'
                  }
                  strokeDasharray={isCurrentLimit ? undefined : '2 3'}
                />
                {/* Distance Label on the ring */}
                <text
                  x={center + 4}
                  y={center - r + 11}
                  fontSize="9"
                  fontFamily="monospace"
                  fill="currentColor"
                  className={isCurrentLimit ? 'text-peacock font-bold' : 'text-sage'}
                >
                  {km}km
                </text>
              </g>
            );
          })}

          {/* Line to Selected Worker */}
          {selectedWorker && (
            <motion.line
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
              x1={center}
              y1={center}
              x2={selectedWorker.x}
              y2={selectedWorker.y}
              stroke="var(--marigold)"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
          )}

          {/* Center Point: The Gig Notice */}
          <circle
            cx={center}
            cy={center}
            r={6}
            fill="var(--marigold)"
            stroke="var(--ink)"
            strokeWidth={2}
          />
          <text
            x={center}
            y={center + 16}
            textAnchor="middle"
            fontSize="10"
            fontWeight="bold"
            fontFamily="var(--font-display)"
            fill="currentColor"
            className="text-ink dark:text-paper"
          >
            Gig
          </text>

          {/* Worker Dots */}
          {processedWorkers.map((w) => {
            const isSelected = w.id === selectedWorkerId;

            return (
              <g
                key={w.id}
                onClick={() => onSelectWorker?.(w.id)}
                className="cursor-pointer group"
              >
                {/* Dot background circle */}
                <motion.circle
                  cx={w.x}
                  cy={w.y}
                  r={isSelected ? 14 : 10}
                  fill={
                    isSelected
                      ? 'var(--marigold)'
                      : w.isWithinCurrentRadius
                      ? 'var(--peacock)'
                      : 'var(--sage)'
                  }
                  stroke="var(--paper)"
                  strokeWidth={1.5}
                  whileHover={{ scale: 1.25 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                />

                {/* Rank Number on the Dot */}
                <text
                  x={w.x}
                  y={w.y + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                  fill={isSelected ? 'var(--ink)' : '#FFFFFF'}
                  pointerEvents="none"
                >
                  {w.rank}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Radius Range Slider Control */}
      {onRadiusChange && (
        <div className="w-full mt-4 pt-3 border-t border-ink/10 dark:border-paper/10">
          <div className="flex items-center justify-between text-xs text-ink/70 dark:text-paper/70 font-medium mb-1.5">
            <span>Filter Search Radius</span>
            <span className="font-mono font-bold text-ink dark:text-paper">{currentRadiusKm} km</span>
          </div>
          <input
            type="range"
            min={5}
            max={maxAllowedRadiusKm}
            step={5}
            value={currentRadiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            className="w-full h-1.5 bg-ink/20 dark:bg-paper/20 rounded-lg appearance-none cursor-pointer accent-peacock"
          />
          <div className="flex justify-between text-[10px] text-sage font-mono mt-1">
            <span>5 km</span>
            <span>10 km</span>
            <span>15 km</span>
            <span>25 km max</span>
          </div>
        </div>
      )}
    </div>
  );
};
