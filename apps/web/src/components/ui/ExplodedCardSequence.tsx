import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, MapPin, Lock, Layers, CheckCircle2, UserCheck, Sparkles } from 'lucide-react';

export default function ExplodedCardSequence() {
  const [isExploded, setIsExploded] = useState(true);

  return (
    <div className="w-full rounded-3xl p-6 sm:p-10 bg-gradient-to-b from-slate-900 to-slate-950 text-white border border-emerald-900/60 shadow-elevated relative overflow-hidden my-12">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Explode Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-950 relative z-10">
        <div>
          <h3 className="font-display font-black text-2xl text-white">
            3D Anatomy of a Verified Booking
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Click to separate or lock the three verification layers protecting your booking
          </p>
        </div>

        {/* Action Toggle (Emphasized Accent CTA) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExploded(!isExploded)}
            className="px-4 py-2 rounded-[14px] font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm transition-all flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>{isExploded ? 'Lock Layers Together' : 'Inspect 3D Layers'}</span>
          </button>
        </div>
      </div>

      {/* 3D Perspective Stage Area */}
      <div
        className="relative h-[380px] sm:h-[420px] flex items-center justify-center my-6"
        style={{ perspective: 1400 }}
      >
        <motion.div
          animate={{
            rotateX: isExploded ? 25 : 0,
            rotateY: isExploded ? -20 : 0,
            rotateZ: isExploded ? 4 : 0,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-80 sm:w-96 h-64 select-none cursor-pointer"
          onClick={() => setIsExploded(!isExploded)}
        >
          {/* LAYER 1: Base - Neighborhood GPS Coordinates & Street Route */}
          <motion.div
            animate={{
              z: isExploded ? 0 : 0,
              y: isExploded ? 60 : 0,
              opacity: 1,
            }}
            transition={{ type: 'spring', damping: 22, stiffness: 220 }}
            className="absolute inset-0 rounded-3xl p-5 bg-slate-900/90 border border-emerald-500/40 shadow-elevated flex flex-col justify-between"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="flex items-center justify-between text-xs border-b border-emerald-950 pb-2">
              <span className="font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> LAYER 01 • GPS PROXIMITY
              </span>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                1.4 KM
              </span>
            </div>
            <div className="space-y-1 text-xs text-slate-300">
              <div className="font-bold text-white">Sub-30 Minute Arrival Zone</div>
              <p className="text-[11px] text-slate-400">
                Coordinates matched to nearest active helper under Rule R-20 constraint.
              </p>
            </div>
            <div className="text-[10px] text-emerald-400/80 font-mono">
              GPS Freshness: &lt;14m (Rule R-18)
            </div>
          </motion.div>

          {/* LAYER 2: Middle - Identity & Skill Verified Badge */}
          <motion.div
            animate={{
              z: isExploded ? 70 : 4,
              y: isExploded ? 0 : 0,
              opacity: 1,
            }}
            transition={{ type: 'spring', damping: 22, stiffness: 220 }}
            className="absolute inset-0 rounded-3xl p-5 bg-slate-900/85 backdrop-blur-md border border-cyan-500/50 shadow-elevated flex flex-col justify-between"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="flex items-center justify-between text-xs border-b border-cyan-950 pb-2">
              <span className="font-mono text-cyan-400 font-bold flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" /> LAYER 02 • IDENTITY VETTED
              </span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                GOVT ID
              </span>
            </div>
            <div className="space-y-1 text-xs text-slate-300">
              <div className="font-bold text-white flex items-center gap-1.5">
                <span>Rajesh Kumar</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <p className="text-[11px] text-slate-400">
                10-digit Indian OTP &amp; Gov ID checked. Active Trade Badge under Rule R-03.
              </p>
            </div>
            <div className="text-[10px] text-cyan-400/80 font-mono">
              Rating: 4.9 ★ • 142 Micro-Gigs Completed
            </div>
          </motion.div>

          {/* LAYER 3: Top - Safe Escrow Vault Lock */}
          <motion.div
            animate={{
              z: isExploded ? 140 : 8,
              y: isExploded ? -60 : 0,
              opacity: 1,
            }}
            transition={{ type: 'spring', damping: 22, stiffness: 220 }}
            className="absolute inset-0 rounded-3xl p-5 bg-gradient-to-br from-emerald-950/90 to-slate-900/90 backdrop-blur-lg border border-amber-500/60 shadow-glow flex flex-col justify-between"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="flex items-center justify-between text-xs border-b border-emerald-950 pb-2">
              <span className="font-mono text-amber-400 font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> LAYER 03 • ESCROW VAULT
              </span>
              <span className="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-800">
                LOCKED
              </span>
            </div>
            <div className="space-y-1 text-xs text-slate-300">
              <div className="font-bold text-white">Funds Release on Sign-off</div>
              <p className="text-[11px] text-slate-400">
                Payment held securely. Funds release only after customer digital completion check.
              </p>
            </div>
            <div className="flex items-center justify-between text-[10px] text-amber-400 font-mono">
              <span>₹1,470 HELD IN ESCROW</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Exploded Callout Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-emerald-950 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-slate-300">Layer 1: Local Distance Check (Within 15–25 km)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <span className="text-slate-300">Layer 2: Verified ID &amp; Trade Badge</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-300">Layer 3: Protected Escrow Payout</span>
        </div>
      </div>
    </div>
  );
}
