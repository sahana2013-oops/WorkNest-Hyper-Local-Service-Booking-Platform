import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../auth.jsx';
import { useTheme } from '../theme';
import {
  X,
  Compass,
  Briefcase,
  Layers,
  ShieldCheck,
  Calendar,
  User,
  Sliders,
  Sparkles,
  MapPin,
  ArrowRight,
  LogOut,
  Moon,
  Sun,
  Activity,
  CheckCircle2,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function Sidebar({ isOpen, onClose, onMouseEnter, onMouseLeave }: SidebarProps) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, activeTheme, setThemeId, themes } = useTheme();
  const nav = useNavigate();

  const allNavItems = [
    { to: '/', label: 'Overview', icon: Sparkles, desc: 'Interactive globe & price estimator', roles: ['All'] },
    { to: '/gigs', label: user?.role === 'Worker' ? 'Find Open Jobs' : 'Explore Jobs', icon: Compass, desc: 'Browse local trade openings', roles: ['All'] },
    { to: '/post', label: 'Post a Job', icon: Briefcase, desc: 'Book a verified pro in 60 seconds', roles: ['Customer'] },
    { to: '/profile', label: 'Pro Schedule', icon: User, desc: 'Availability slots & hourly rate settings', roles: ['Worker'] },
    { to: '/bookings', label: 'My Bookings', icon: Calendar, desc: 'Order tracking & live chat', roles: ['Customer', 'Worker'] },
    { to: '/admin', label: 'Admin Console', icon: Sliders, desc: 'Live telemetry & platform controls', roles: ['Admin'] },
    { to: '/how-it-works', label: 'How It Works', icon: Layers, desc: 'Booking, matching & escrow flow', roles: ['All'] },
    { to: '/trust', label: 'Trust & Safety', icon: ShieldCheck, desc: '22 built-in customer & worker protections', roles: ['All'] },
  ];

  const navItems = allNavItems.filter(
    (item) => item.roles.includes('All') || (user && item.roles.includes(user.role))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            onMouseEnter={onMouseLeave}
            className="fixed inset-0 bg-slate-950/40 dark:bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Sidebar Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%', transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ type: 'spring', damping: 30, stiffness: 360 }}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            className="fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl border-r border-slate-200/80 dark:border-emerald-950/80 shadow-elevated z-50 flex flex-col justify-between p-6 overflow-y-auto"
          >
            {/* Top Brand & Close */}
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-emerald-950 mb-6">
                <Link to="/" onClick={onClose} className="flex items-center gap-3 group">
                  <div className="relative w-9 h-9 squircle-icon overflow-hidden shadow-sm ring-1 ring-emerald-500/30 group-hover:scale-105 group-hover:ring-emerald-500/60 transition-all duration-300 ease-out bg-white dark:bg-[#0B1B13] flex-shrink-0">
                    <img
                      src="/brand/logo.png"
                      alt="WorkNest Official Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="font-display font-bold text-base block leading-none">
                      <span className="text-[#0D2E28] dark:text-[#5EEAD4]">Work</span>
                      <span className="text-[#C58F4E] dark:text-[#FBBF24]">Nest</span>
                    </span>
                    <span className="text-[11px] text-emerald-800/80 dark:text-emerald-400 font-semibold">
                      Verified Home Trades
                    </span>
                  </div>
                </Link>

                <button
                  onClick={onClose}
                  aria-label="Close Sidebar"
                  className="w-8 h-8 squircle-icon flex items-center justify-center text-slate-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/70 transition-colors"
                >
                  <X className="w-4 h-4 text-emerald-800 dark:text-emerald-300" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="space-y-1 mb-8">
                <div className="text-[10px] font-bold text-emerald-800/60 dark:text-emerald-400/60 uppercase tracking-wider px-3 mb-2">
                  Marketplace Features
                </div>
                {navItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: 0.05 + idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                      whileHover={{ x: 4 }}
                    >
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-start gap-3 px-3.5 py-2.5 rounded-[16px] transition-all ${
                            isActive
                              ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-white font-bold border border-emerald-200/60 dark:border-emerald-700/70 shadow-xs'
                              : 'text-[#244031] dark:text-slate-100 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/60 hover:text-emerald-950 dark:hover:text-white'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div className="text-left">
                          <div className="text-xs font-semibold">{item.label}</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 font-normal leading-tight">
                            {item.desc}
                          </div>
                        </div>
                      </NavLink>
                    </motion.div>
                  );
                })}
              </div>

              {/* City Metro Hubs */}
              <div className="px-3 mb-6">
                <div className="text-[10px] font-bold text-emerald-800/60 dark:text-emerald-400/60 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Tier-1 Indian Metros</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune', 'Chennai'].map((city) => (
                    <Link
                      key={city}
                      to={`/gigs?city=${encodeURIComponent(city.split(' ')[0])}`}
                      onClick={onClose}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50/80 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors"
                    >
                      {city}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom User Area & Multi-Theme Selector */}
            <div className="pt-4 border-t border-slate-100 dark:border-emerald-950 space-y-3">
              {/* Theme Swatches Row */}
              <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    5 Color Themes
                  </span>
                  <button
                    onClick={toggleTheme}
                    className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                  >
                    {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-emerald-700" />}
                    <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-1">
                  {themes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setThemeId(t.id)}
                      title={`${t.name} (${t.tagline})`}
                      className={`flex-1 py-2 px-1 rounded-[14px] flex flex-col items-center gap-1 border transition-all ${
                        activeTheme === t.id
                          ? 'border-emerald-600 dark:border-emerald-400 bg-white dark:bg-[#0B1B13] shadow-xs scale-105'
                          : 'border-transparent hover:bg-white/40 dark:hover:bg-emerald-900/30 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="w-5 h-5 squircle-icon ring-1 ring-black/10 dark:ring-white/20 shadow-2xs"
                        style={{
                          background: `linear-gradient(135deg, ${t.primaryColor} 50%, ${t.secondaryColor} 50%)`,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-200 px-1">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>8 Indian Cities Live</span>
                </span>
                <span className="text-emerald-800/80 dark:text-emerald-200 font-medium">Verified Trades</span>
              </div>

              {user ? (
                <div className="p-3 rounded-[18px] bg-slate-50 dark:bg-emerald-950/60 border border-slate-200/60 dark:border-emerald-800/60 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{user.role} Account</div>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    title="Sign Out"
                    className="p-2 squircle-icon text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-[16px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>Sign In / Demo Access</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
