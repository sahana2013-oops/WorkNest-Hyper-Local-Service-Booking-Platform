import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crosshair, ShieldCheck, MapPin, Navigation, Zap, UserCheck, Star } from 'lucide-react';
import OdometerTicker from './OdometerTicker';

interface CandidatePro {
  id: string;
  name: string;
  trade: string;
  rating: number;
  distanceKm: number;
  etaMin: number;
  score: number;
  x: number; // percentage coordinates 0-100 on radar
  y: number;
  avatar: string;
}

const DEMO_PROS: CandidatePro[] = [
  { id: 'pro-1', name: 'Rajesh K.', trade: 'Master Electrician', rating: 4.9, distanceKm: 1.2, etaMin: 14, score: 98.4, x: 62, y: 35, avatar: 'R' },
  { id: 'pro-2', name: 'Amit Sharma', trade: 'HVAC & AC Foam Jet', rating: 4.8, distanceKm: 2.1, etaMin: 19, score: 95.1, x: 38, y: 68, avatar: 'A' },
  { id: 'pro-3', name: 'Suresh Patil', trade: 'Sanitary Plumber', rating: 5.0, distanceKm: 0.8, etaMin: 11, score: 99.2, x: 74, y: 62, avatar: 'S' },
  { id: 'pro-4', name: 'Vikas Verma', trade: 'Furniture Carpenter', rating: 4.7, distanceKm: 3.4, etaMin: 26, score: 91.8, x: 25, y: 30, avatar: 'V' },
];

export default function AirTrafficRadar({ onSelectPro }: { onSelectPro?: (pro: CandidatePro) => void }) {
  const [selectedPro, setSelectedPro] = useState<CandidatePro>(DEMO_PROS[2]);
  const [isLocked, setIsLocked] = useState(true);

  return (
    <div className="w-full rounded-[28px] p-5 sm:p-6 bg-slate-950 text-white border border-emerald-900/60 shadow-elevated relative overflow-hidden">
      {/* Background Radar Grid Circles */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[180px] h-[180px] rounded-full border border-emerald-400" />
        <div className="w-[320px] h-[320px] rounded-full border border-emerald-400 absolute" />
        <div className="w-[460px] h-[460px] rounded-full border border-emerald-400 absolute" />
        <div className="w-full h-[1px] bg-emerald-400 absolute" />
        <div className="h-full w-[1px] bg-emerald-400 absolute" />
      </div>

      {/* Rotating Radar Sweep Beam */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[460px] h-[460px] rounded-full relative"
          style={{
            background: 'conic-gradient(from 0deg, rgba(16, 185, 129, 0.28) 0deg, rgba(16, 185, 129, 0.0) 65deg, transparent 65deg)',
            animation: 'radar-sweep 4s linear infinite',
          }}
        />
      </div>

      {/* Counter-Rotating Tactical Compass Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25">
        <div
          className="w-[380px] h-[380px] rounded-full border border-dashed border-cyan-400"
          style={{ animation: 'radar-sweep 24s linear infinite' }}
        />
        <div
          className="w-[420px] h-[420px] rounded-full border border-dotted border-emerald-400"
          style={{ animation: 'radar-sweep 32s linear infinite reverse' }}
        />
      </div>

      {/* Top Telemetry Bar (clean without filler badges, tabular-nums) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-emerald-950 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-display font-bold tracking-wide text-emerald-400">
            Nearby Verified Pros
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300 tabular-nums">
          <div>Radius: <span className="text-white font-semibold">15 km</span></div>
          <div>Available: <span className="text-emerald-400 font-semibold">4 pros</span></div>
          <div>City: <span className="text-amber-400 font-semibold">Bengaluru</span></div>
        </div>
      </div>

      {/* Central Radar Screen Area (R_outer 28px - 20px = 14px safe nested) */}
      <div className="relative h-[320px] sm:h-[360px] my-4 rounded-[14px] overflow-hidden bg-slate-900/60 border border-emerald-950">
        {/* Customer Home Coordinate (Center) with Sonar Pulse Waves */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            <motion.span
              animate={{ scale: [1, 2.6], opacity: [0.55, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-8 h-8 rounded-full border border-emerald-400 pointer-events-none"
            />
            <motion.span
              animate={{ scale: [1, 2.6], opacity: [0.45, 0] }}
              transition={{ duration: 2.4, delay: 1.2, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-8 h-8 rounded-full border border-cyan-400 pointer-events-none"
            />
            <div className="w-8 h-8 rounded-full bg-emerald-500/25 border-2 border-emerald-400 flex items-center justify-center shadow-glow relative z-10">
              <MapPin className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <span className="text-[10px] bg-slate-950/90 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800 mt-1 whitespace-nowrap">
            YOUR LOCATION
          </span>
        </div>

        {/* Live Kinetic Routing Trail between Pro and Customer */}
        {selectedPro && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <motion.line
              key={selectedPro.id}
              x1="50%"
              y1="50%"
              x2={`${selectedPro.x}%`}
              y2={`${selectedPro.y}%`}
              stroke="rgba(0, 240, 255, 0.55)"
              strokeWidth="2"
              strokeDasharray="6 6"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1, strokeDashoffset: [0, -24] }}
              transition={{
                pathLength: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                strokeDashoffset: { duration: 1.2, repeat: Infinity, ease: 'linear' },
              }}
            />
            <motion.circle
              key={`dot-${selectedPro.id}`}
              r="4.5"
              fill="#FBBF24"
              animate={{
                cx: [`${selectedPro.x}%`, '50%'],
                cy: [`${selectedPro.y}%`, '50%'],
                opacity: [0.2, 1, 0.2],
              }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        )}

        {/* Nearby Pro Radar Targets */}
        {DEMO_PROS.map((pro) => {
          const isSelected = selectedPro?.id === pro.id;
          return (
            <div
              key={pro.id}
              onClick={() => {
                setSelectedPro(pro);
                setIsLocked(true);
                onSelectPro?.(pro);
              }}
              style={{ left: `${pro.x}%`, top: `${pro.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
            >
              {/* Tactical Lock-On Corner Brackets */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 1.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  className="absolute -inset-3.5 border border-cyan-400/80 rounded-lg pointer-events-none"
                >
                  <span className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-cyan-400" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-cyan-400" />
                  <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-cyan-400" />
                  <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-cyan-400" />
                </motion.div>
              )}

              {/* Pro Pin Medallion */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-cyan-400 text-slate-950 shadow-glow ring-2 ring-white scale-110'
                    : 'bg-emerald-950/80 text-emerald-300 border border-emerald-600/60 group-hover:scale-110'
                }`}
              >
                {pro.avatar}
              </div>

              {/* Tactical Label Tag */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 top-8 px-2 py-0.5 rounded text-[10px] whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-cyan-950/95 text-cyan-200 border border-cyan-500 shadow-sm'
                    : 'bg-slate-950/80 text-slate-400 border border-slate-800 opacity-70 group-hover:opacity-100'
                }`}
              >
                {pro.name} • {pro.distanceKm}km
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Target HUD Telemetry Console */}
      <AnimatePresence mode="wait">
        {selectedPro && (
          <motion.div
            key={selectedPro.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/40 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs"
          >
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Selected Pro</div>
              <div className="font-bold text-sm text-cyan-300 flex items-center gap-1.5 mt-0.5">
                <UserCheck className="w-4 h-4 text-cyan-400" />
                <span>{selectedPro.name}</span>
              </div>
              <div className="text-[11px] text-slate-300">{selectedPro.trade}</div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400 uppercase">Distance</div>
              <div className="font-bold text-sm text-white flex items-center gap-1 mt-0.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                <OdometerTicker value={`${selectedPro.distanceKm} km`} height={22} className="text-emerald-400" />
              </div>
              <div className="text-[11px] text-slate-400">Within 15 km service zone</div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400 uppercase">Estimated Arrival</div>
              <div className="font-bold text-sm text-white flex items-center gap-1 mt-0.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <OdometerTicker value={`${selectedPro.etaMin} min`} height={22} className="text-amber-400" />
              </div>
              <div className="text-[11px] text-slate-400">Priority neighborhood dispatch</div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400 uppercase">Match Score</div>
              <div className="font-bold text-sm text-emerald-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <OdometerTicker value={`${selectedPro.score}%`} height={22} className="text-emerald-400" />
              </div>
              <div className="text-[11px] text-slate-400">ID &amp; Trade Verified</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
