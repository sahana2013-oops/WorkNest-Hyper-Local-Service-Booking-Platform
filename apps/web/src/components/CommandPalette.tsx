import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  Compass,
  PlusCircle,
  Calendar,
  User,
  ShieldCheck,
  Layers,
  Sparkles,
  ArrowRight,
  Command,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Tv,
  CheckCircle2,
  Bug,
  Key,
  MapPin,
  Moon,
  Sun,
  Lock,
  Palette,
} from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { useTheme } from '../theme';

interface CommandItem {
  id: string;
  label: string;
  subtitle?: string;
  group: 'Pages' | 'Categories' | 'Metros' | 'Actions';
  path?: string;
  action?: () => void;
  icon: any;
  roles?: string[];
  badge?: string;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const nav = useNavigate();
  const { user } = useAuth();
  const { isDark, toggleTheme, setThemeId } = useTheme();

  const commands: CommandItem[] = [
    // 1. Pages
    { id: 'page-home', label: 'Home Page', subtitle: 'Interactive globe & local trades', group: 'Pages', path: '/', icon: Home, roles: ['All'] },
    { id: 'page-explore', label: 'Explore Open Jobs', subtitle: 'Browse 2–6 hour verified jobs', group: 'Pages', path: '/gigs', icon: Compass, roles: ['All'] },
    { id: 'page-post', label: 'Post a New Job', subtitle: 'Book a verified pro in 60 seconds', group: 'Pages', path: '/post', icon: PlusCircle, roles: ['Customer'] },
    { id: 'page-how', label: 'How It Works', subtitle: 'Booking flow, matching & escrow guarantees', group: 'Pages', path: '/how-it-works', icon: Layers, roles: ['All'] },
    { id: 'page-trust', label: 'Trust & Safety', subtitle: '22 built-in customer & worker protections', group: 'Pages', path: '/trust', icon: ShieldCheck, roles: ['All'] },
    { id: 'page-bookings', label: 'My Bookings & Orders', subtitle: 'Order progress & live chat', group: 'Pages', path: '/bookings', icon: Calendar, roles: ['Customer', 'Worker'] },
    { id: 'page-profile', label: 'Pro Schedule & Workspace', subtitle: 'Availability slots & hourly rate settings', group: 'Pages', path: '/profile', icon: User, roles: ['Worker'] },
    { id: 'page-admin', label: 'Admin Console', subtitle: 'Live telemetry & platform controls', group: 'Pages', path: '/admin', icon: ShieldCheck, roles: ['Admin'] },

    // Themes (5 Choices)
    { id: 'theme-woody', label: 'Theme: Woody Green', subtitle: 'Forest Pine & Warm Brass', group: 'Themes', action: () => setThemeId('woody'), icon: Palette, roles: ['All'], badge: 'Theme' },
    { id: 'theme-cyber', label: 'Theme: Cyber Neon', subtitle: 'Electric Cyan & Hyper Violet', group: 'Themes', action: () => setThemeId('cyber'), icon: Palette, roles: ['All'], badge: 'Theme' },
    { id: 'theme-sunset', label: 'Theme: Sunset Terracotta', subtitle: 'Warm Clay & Golden Dune', group: 'Themes', action: () => setThemeId('sunset'), icon: Palette, roles: ['All'], badge: 'Theme' },
    { id: 'theme-midnight', label: 'Theme: Midnight Sapphire', subtitle: 'Abyssal Cobalt & Sky Cyan', group: 'Themes', action: () => setThemeId('midnight'), icon: Palette, roles: ['All'], badge: 'Theme' },
    { id: 'theme-slate', label: 'Theme: Nordic Slate', subtitle: 'Titanium Obsidian & Silver', group: 'Themes', action: () => setThemeId('slate'), icon: Palette, roles: ['All'], badge: 'Theme' },

    // 2. Categories (with Hindi cues)
    { id: 'cat-plumbing', label: 'Plumbing • नल-पाइप', subtitle: 'Pipe repair, tap leaks, drain cleaning', group: 'Categories', path: '/gigs?category=Plumbing', icon: Wrench, roles: ['All'], badge: 'Trade' },
    { id: 'cat-electrical', label: 'Electrical • बिजली', subtitle: 'MCB tripping, switchboards, wiring fixes', group: 'Categories', path: '/gigs?category=Electrical', icon: Zap, roles: ['All'], badge: 'Trade' },
    { id: 'cat-carpentry', label: 'Carpentry • बढ़ई काम', subtitle: 'Door hinges, furniture assembly, woodwork', group: 'Categories', path: '/gigs?category=Carpentry', icon: Hammer, roles: ['All'], badge: 'Trade' },
    { id: 'cat-painting', label: 'Painting • रंगाई', subtitle: 'Interior touchups, wall putty, waterproofing', group: 'Categories', path: '/gigs?category=Painting', icon: Paintbrush, roles: ['All'], badge: 'Trade' },
    { id: 'cat-appliance', label: 'Appliance Repair • उपकरण', subtitle: 'Washing machine, microwave, refrigerator diagnostics', group: 'Categories', path: '/gigs?category=Appliance%20Repair', icon: Tv, roles: ['All'], badge: 'Trade' },
    { id: 'cat-cleaning', label: 'Deep Cleaning • सफाई', subtitle: 'Bathroom foam jet, kitchen scrub, sanitation', group: 'Categories', path: '/gigs?category=Cleaning', icon: CheckCircle2, roles: ['All'], badge: 'Trade' },
    { id: 'cat-pest', label: 'Pest Control • कीट नियंत्रण', subtitle: 'Herbal termite spray, cockroach gel treatment', group: 'Categories', path: '/gigs?category=Pest%20Control', icon: Bug, roles: ['All'], badge: 'Trade' },
    { id: 'cat-locksmith', label: 'Locksmith • ताला-चाबी', subtitle: 'Emergency lock opening, key duplicate, cylinder fix', group: 'Categories', path: '/gigs?category=Locksmith', icon: Key, roles: ['All'], badge: 'Trade' },

    // 3. Metros
    { id: 'metro-bengaluru', label: 'Bengaluru Metros', subtitle: 'Indiranagar, Koramangala, Whitefield, HSR Layout', group: 'Metros', path: '/gigs?city=Bengaluru', icon: MapPin, roles: ['All'], badge: 'City' },
    { id: 'metro-mumbai', label: 'Mumbai Metros', subtitle: 'Bandra West, Andheri, Powai, South Bombay', group: 'Metros', path: '/gigs?city=Mumbai', icon: MapPin, roles: ['All'], badge: 'City' },
    { id: 'metro-delhi', label: 'Delhi NCR Hub', subtitle: 'Connaught Place, Cyber Hub Gurugram, Noida', group: 'Metros', path: '/gigs?city=Delhi', icon: MapPin, roles: ['All'], badge: 'City' },
    { id: 'metro-hyderabad', label: 'Hyderabad Tech Corridor', subtitle: 'HITEC City, Gachibowli, Jubilee Hills', group: 'Metros', path: '/gigs?city=Hyderabad', icon: MapPin, roles: ['All'], badge: 'City' },

    // 4. Actions
    {
      id: 'action-theme',
      label: `Switch Theme to ${isDark ? 'Studio Light' : 'Space Black'}`,
      subtitle: 'Toggle global high-contrast theme',
      group: 'Actions',
      action: toggleTheme,
      icon: isDark ? Sun : Moon,
      roles: ['All'],
      badge: 'System',
    },
    {
      id: 'action-auth',
      label: user ? 'Switch Account / Sign Out' : 'Sign In with Demo Accounts',
      subtitle: user ? `Currently signed in as ${user.name} (${user.role})` : 'Instant one-tap login for Customer, Worker, Admin',
      group: 'Actions',
      path: '/auth',
      icon: Lock,
      roles: ['All'],
      badge: 'Auth',
    },
  ];

  // Filter commands by role and query
  const filtered = commands.filter((cmd) => {
    if (cmd.roles && !cmd.roles.includes('All')) {
      if (!user || !cmd.roles.includes(user.role)) return false;
    }
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      (cmd.subtitle && cmd.subtitle.toLowerCase().includes(q)) ||
      cmd.group.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      } else if (open) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
        } else if (e.key === 'Enter' && filtered[selectedIndex]) {
          e.preventDefault();
          handleSelect(filtered[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, selectedIndex]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (cmd: CommandItem) => {
    setOpen(false);
    setQuery('');
    if (cmd.action) {
      cmd.action();
    } else if (cmd.path) {
      nav(cmd.path);
    }
  };

  return (
    <>
      {/* Palette Overlay Dialog (Triggered from Header Search or Ctrl/Cmd+K) */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#050E09]/60 dark:bg-black/80 backdrop-blur-md"
            />

            {/* Modal Box (Apple Squircle) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className="relative w-full max-w-2xl bg-white dark:bg-[#0B1B13] squircle-card shadow-2xl border border-slate-200 dark:border-emerald-900/60 overflow-hidden z-10"
            >
              {/* Search Bar Input */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-emerald-950 bg-emerald-50/40 dark:bg-emerald-950/40">
                <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search pages, trade categories, Indian metros, or actions..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm font-semibold text-[#0D2318] dark:text-[#F0FDF4] placeholder:text-slate-400 dark:placeholder:text-emerald-400/50 focus:outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="text-[11px] text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-300 font-semibold px-1.5 py-0.5"
                  >
                    Clear
                  </button>
                )}
                <kbd className="text-[10px] bg-slate-200/80 dark:bg-emerald-950 px-2 py-0.5 squircle-sm text-slate-600 dark:text-emerald-300 font-mono font-bold border border-slate-300/40 dark:border-emerald-800/40">
                  ESC
                </kbd>
              </div>

              {/* Recommended Quick Searches Bar */}
              <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-50/70 dark:bg-[#07130D] border-b border-slate-100 dark:border-emerald-950 overflow-x-auto text-[11px] no-scrollbar">
                <span className="text-slate-400 dark:text-emerald-400/60 font-semibold shrink-0 pl-1">
                  Recommended:
                </span>
                {[
                  { label: 'Plumbing', q: 'Plumbing' },
                  { label: 'Electrical', q: 'Electrical' },
                  { label: 'Carpentry', q: 'Carpentry' },
                  { label: 'Bengaluru', q: 'Bengaluru' },
                  { label: 'Mumbai', q: 'Mumbai' },
                  { label: 'Post a Gig', q: 'Post' },
                ].map((rec) => (
                  <button
                    key={rec.label}
                    type="button"
                    onClick={() => setQuery(rec.q)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-all font-semibold shadow-2xs text-[11px]"
                  >
                    {rec.label}
                  </button>
                ))}
              </div>

              {/* Command List */}
              <div className="p-3 max-h-96 overflow-y-auto space-y-1">
                {filtered.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No matching results for "{query}"
                    </p>
                    <p className="text-xs text-slate-400 dark:text-emerald-400/70 mt-1">
                      Try searching for "Plumbing", "Bengaluru", "Bookings", or "Theme".
                    </p>
                  </div>
                ) : (
                  filtered.map((cmd, idx) => {
                    const Icon = cmd.icon;
                    const isSelected = idx === selectedIndex;

                    return (
                      <button
                        key={cmd.id}
                        onClick={() => handleSelect(cmd)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs transition-all text-left ${
                          isSelected
                            ? 'bg-emerald-700 dark:bg-emerald-600 text-white shadow-md'
                            : 'text-[#0D2318] dark:text-[#F0FDF4] hover:bg-emerald-50/80 dark:hover:bg-emerald-950/70'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100/70 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/40 dark:border-emerald-800/30'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold flex items-center gap-2 truncate">
                              <span
                                className={
                                  isSelected
                                    ? 'text-white'
                                    : 'text-[#0D2318] dark:text-[#F0FDF4]'
                                }
                              >
                                {cmd.label}
                              </span>
                              {cmd.badge && (
                                <span
                                  className={`text-[9px] px-1.5 py-0.2 rounded-full uppercase font-bold tracking-wider ${
                                    isSelected
                                      ? 'bg-white/25 text-white'
                                      : 'bg-emerald-100/60 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300/40 dark:border-emerald-800/40'
                                  }`}
                                >
                                  {cmd.badge}
                                </span>
                              )}
                            </div>
                            {cmd.subtitle && (
                              <p
                                className={`text-[11px] truncate mt-0.5 ${
                                  isSelected
                                    ? 'text-emerald-100'
                                    : 'text-slate-500 dark:text-emerald-300/70'
                                }`}
                              >
                                {cmd.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-3">
                          <span
                            className={`text-[10px] font-mono transition-opacity ${
                              isSelected
                                ? 'text-emerald-100 opacity-100 font-bold'
                                : 'text-slate-400 opacity-0'
                            }`}
                          >
                            Press ↵
                          </span>
                          <ArrowRight
                            className={`w-4 h-4 transition-transform ${
                              isSelected
                                ? 'text-white translate-x-0.5'
                                : 'text-slate-400 dark:text-emerald-500/50 opacity-40'
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="bg-slate-50 dark:bg-[#07130D] px-5 py-2.5 border-t border-slate-100 dark:border-emerald-950 flex justify-between items-center text-[11px] text-slate-500 dark:text-emerald-400/80 font-medium">
                <div className="flex items-center gap-3">
                  <span>
                    Use{' '}
                    <kbd className="font-mono bg-white dark:bg-emerald-950 px-1 py-0.5 rounded border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-300">
                      ↑
                    </kbd>{' '}
                    <kbd className="font-mono bg-white dark:bg-emerald-950 px-1 py-0.5 rounded border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-300">
                      ↓
                    </kbd>{' '}
                    to navigate
                  </span>
                  <span>
                    <kbd className="font-mono bg-white dark:bg-emerald-950 px-1 py-0.5 rounded border border-slate-200 dark:border-emerald-800 text-slate-700 dark:text-emerald-300">
                      ↵
                    </kbd>{' '}
                    to select
                  </span>
                </div>
                <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                  WorkNest v1.4.0
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
