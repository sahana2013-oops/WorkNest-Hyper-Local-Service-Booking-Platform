import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../auth.jsx';
import { useTheme } from '../theme';
import Sidebar from './Sidebar';
import {
  Search,
  Moon,
  Sun,
  Menu,
  ArrowRight,
  ShieldCheck,
  User,
  LogOut,
  ChevronDown,
  Briefcase,
  Calendar,
  Palette,
  Check,
} from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const { activeTheme, mode, isDark, toggleTheme, setThemeId, setMode, themes } = useTheme();
  const nav = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [themePickerOpen, setThemePickerOpen] = useState(false);

  const closeTimerRef = useRef(null);

  const handleLeftHoverEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setSidebarOpen(true);
  };

  const handleLeftHoverLeave = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setSidebarOpen(false);
    }, 320);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setUserDropdownOpen(false);
    setThemePickerOpen(false);
  }, [location.pathname]);

  // Close popovers on outside click or Escape
  const themeRef = useRef(null);
  const userMenuRef = useRef(null);
  useEffect(() => {
    const handleOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemePickerOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setThemePickerOpen(false);
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const navLinks =
    user?.role === 'Worker'
      ? [
          { to: '/gigs', label: 'Find Jobs' },
          { to: '/profile', label: 'Pro Schedule' },
          { to: '/bookings', label: 'Bookings' },
          { to: '/how-it-works', label: 'How It Works' },
          { to: '/trust', label: 'Trust & Rules' },
        ]
      : user?.role === 'Customer'
      ? [
          { to: '/gigs', label: 'Explore' },
          { to: '/post', label: 'Post a Job' },
          { to: '/bookings', label: 'Bookings' },
          { to: '/how-it-works', label: 'How It Works' },
          { to: '/trust', label: 'Trust & Rules' },
        ]
      : user?.role === 'Admin'
      ? [
          { to: '/admin', label: 'Admin Console' },
          { to: '/gigs', label: 'Explore' },
          { to: '/how-it-works', label: 'How It Works' },
          { to: '/trust', label: 'Trust & Rules' },
        ]
      : [
          { to: '/gigs', label: 'Explore' },
          { to: '/how-it-works', label: 'How It Works' },
          { to: '/trust', label: 'Trust & Rules' },
        ];

  return (
    <>
      {/* Invisible Left Edge Hover Strip to open Sidebar smoothly - active strictly below the Tri-Pod header */}
      {!sidebarOpen && (
        <div
          onMouseEnter={handleLeftHoverEnter}
          className="fixed top-[80px] sm:top-[92px] left-0 bottom-0 w-6 sm:w-10 z-30 pointer-events-auto"
          aria-hidden="true"
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onMouseEnter={handleLeftHoverEnter}
        onMouseLeave={handleLeftHoverLeave}
      />

      {/* 03. Modular Tri-Pod Floating Header (3 Detached Apple-Squircle Pods — Viewport-Centered Pod B) */}
      <header className="sticky top-0 left-0 right-0 z-40 w-full pointer-events-none px-2.5 sm:px-5 lg:px-5 xl:px-8 pt-2.5 sm:pt-4 pb-2 transition-all duration-300">
        <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3 lg:gap-4">
          {/* POD A (Absolute Left): WorkNest Brand Anchor with Concentric Radii (R_outer 22px - 6px = 16px) */}
          <div
            className={`justify-self-start min-w-0 pointer-events-auto rounded-[22px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center gap-2.5 flex-shrink-0 border transition-all duration-300 ${
              isScrolled
                ? 'bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl shadow-elevated border-slate-200/90 dark:border-emerald-500/35'
                : 'bg-white/85 dark:bg-[#0B1B13]/85 backdrop-blur-2xl shadow-card border-slate-200/75 dark:border-emerald-500/25'
            }`}
          >
            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group select-none flex-shrink-0">
              <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-[14px] overflow-hidden shadow-xs ring-1 ring-emerald-500/35 bg-white dark:bg-[#0B1B13] group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
                <img
                  src="/brand/logo.png"
                  alt="WorkNest Official Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-display font-extrabold text-base sm:text-[21px] tracking-tight leading-none group-hover:opacity-90 transition-opacity duration-200 whitespace-nowrap">
                <span className="text-[#0D2E28] dark:text-[#5EEAD4] transition-colors">Work</span>
                <span className="text-[#C58F4E] dark:text-[#FBBF24] transition-colors">Nest</span>
              </span>
            </Link>
          </div>

          {/* POD B (Mathematically Centered Middle): R_outer 22px, p-1.5 (6px) -> R_inner 16px */}
          <div
            className={`justify-self-center pointer-events-auto rounded-[22px] p-1 xl:p-1.5 flex items-center justify-center gap-0.5 xl:gap-1 flex-shrink-0 border transition-all duration-300 ${
              isScrolled
                ? 'bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl shadow-elevated border-slate-200/90 dark:border-emerald-500/35'
                : 'bg-white/85 dark:bg-[#0B1B13]/85 backdrop-blur-2xl shadow-card border-slate-200/75 dark:border-emerald-500/25'
            }`}
          >
            {/* Desktop Navigation Links & Menu */}
            <nav className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 flex-shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-[16px] text-xs xl:text-sm font-bold transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 border flex-shrink-0 ${
                  sidebarOpen
                    ? 'text-emerald-800 dark:text-emerald-200 bg-emerald-500/15 dark:bg-emerald-500/25 border-emerald-500/40 shadow-2xs'
                    : 'text-[#0D2E28] dark:text-emerald-100 bg-emerald-50/80 dark:bg-emerald-950/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/60 border-emerald-200/70 dark:border-emerald-800/60'
                }`}
              >
                <Menu className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" strokeWidth={2} />
                <span>Menu</span>
              </motion.button>

              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={`relative px-2 xl:px-3 py-1.5 rounded-[16px] text-xs xl:text-[13px] min-[1420px]:text-sm font-semibold transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                      isActive
                        ? 'text-emerald-900 dark:text-white font-bold'
                        : 'text-[#244031] dark:text-slate-200 hover:text-emerald-950 dark:hover:text-white hover:bg-emerald-50/70 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="whitespace-nowrap relative z-10">{link.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="header-active-pill"
                        className="absolute inset-0 bg-emerald-500/[0.14] dark:bg-emerald-500/[0.24] border border-emerald-500/35 dark:border-emerald-400/45 rounded-[16px]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Mobile / Tablet Menu Button (< lg) */}
            <div className="flex lg:hidden items-center justify-center">
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="px-2.5 sm:px-3 py-1.5 rounded-[16px] text-xs font-bold flex items-center gap-1.5 text-emerald-900 dark:text-emerald-200 bg-emerald-50/90 dark:bg-emerald-950/80 border border-emerald-200/80 dark:border-emerald-800/70 shadow-2xs hover:bg-emerald-100/80 dark:hover:bg-emerald-900/70 transition-all"
              >
                <Menu className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" strokeWidth={2} />
                <span>Menu</span>
              </button>
            </div>
          </div>

          {/* POD C (Absolute Right): R_outer 22px, p-1.5 (6px) -> R_inner 16px */}
          <div
            className={`justify-self-end min-w-0 pointer-events-auto rounded-[22px] p-1 xl:p-1.5 flex items-center gap-1 xl:gap-1.5 flex-shrink-0 border transition-all duration-300 ${
              isScrolled
                ? 'bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl shadow-elevated border-slate-200/90 dark:border-emerald-500/35'
                : 'bg-white/85 dark:bg-[#0B1B13]/85 backdrop-blur-2xl shadow-card border-slate-200/75 dark:border-emerald-500/25'
            }`}
          >
            {/* Command Search Capsule */}
            <button
              onClick={() => {
                window.dispatchEvent(
                  new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true })
                );
              }}
              aria-label="Search gigs, pros, trades"
              className="hidden md:flex items-center justify-center xl:justify-between w-8 sm:w-9 xl:w-auto min-[1420px]:w-44 2xl:w-52 h-8 sm:h-9 xl:px-2.5 min-[1420px]:px-3 rounded-[16px] bg-slate-100/90 dark:bg-emerald-950/60 border border-slate-200/80 dark:border-emerald-800/60 text-xs text-slate-600 dark:text-slate-200 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-white dark:hover:bg-emerald-950 transition-all shadow-2xs group cursor-pointer flex-shrink-0"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" strokeWidth={2} />
                <span className="hidden min-[1420px]:inline truncate text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white">
                  Search trades...
                </span>
              </div>
              <kbd className="hidden xl:inline-flex items-center text-[10px] bg-white dark:bg-emerald-900/80 px-1.5 py-0.5 rounded-[8px] border border-slate-200 dark:border-emerald-700 text-slate-700 dark:text-emerald-200 font-mono font-bold shrink-0 ml-1.5">
                ⌘K
              </kbd>
            </button>

            {/* Mobile Search Button (< md) */}
            <button
              onClick={() => {
                window.dispatchEvent(
                  new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true })
                );
              }}
              aria-label="Open command search"
              className="md:hidden w-8 h-8 rounded-[16px] flex items-center justify-center text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/70 border border-emerald-200/70 dark:border-emerald-800/60 flex-shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" strokeWidth={2} />
            </button>

            {/* Theme Selector Dial */}
            <div ref={themeRef} className="relative flex-shrink-0">
              <button
                onClick={() => setThemePickerOpen(!themePickerOpen)}
                aria-label="Customize appearance and theme"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-[16px] flex items-center justify-center text-[#0D2318] dark:text-[#F0FDF4] bg-slate-100/80 dark:bg-emerald-950/60 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/70 transition-all duration-200 active:scale-95 border border-slate-200/70 dark:border-emerald-800/60 flex-shrink-0 relative"
              >
                <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-700 dark:text-emerald-400" strokeWidth={2} />
                <span
                  className="absolute bottom-1 right-1 w-2 h-2 rounded-full ring-1 ring-white dark:ring-[#0B1B13]"
                  style={{ backgroundColor: themes.find(t => t.id === activeTheme)?.primaryColor || '#10B981' }}
                />
              </button>

              <AnimatePresence>
                {themePickerOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-3 w-72 sm:w-80 p-3 squircle-card bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-emerald-900/80 shadow-elevated z-50 text-xs"
                  >
                    {/* Header with Light/Dark Mode Switcher */}
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100 dark:border-emerald-950">
                      <div>
                        <div className="font-display font-extrabold text-sm text-[#0D2318] dark:text-[#F0FDF4]">
                          Appearance
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-emerald-400/70">
                          5 High-Contrast Color Themes
                        </div>
                      </div>

                      {/* Light / Dark Mode Toggle Pill */}
                      <button
                        onClick={toggleTheme}
                        aria-label="Toggle Light/Dark Mode"
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-[12px] bg-slate-100 dark:bg-emerald-950/90 border border-slate-200/80 dark:border-emerald-800/60 text-slate-700 dark:text-emerald-200 font-bold hover:scale-105 active:scale-95 transition-all"
                      >
                        {isDark ? (
                          <>
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                            <span className="text-[10px]">Dark</span>
                          </>
                        ) : (
                          <>
                            <Moon className="w-3.5 h-3.5 text-emerald-800" />
                            <span className="text-[10px]">Light</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Theme Cards List */}
                    <div className="space-y-1.5">
                      {themes.map((t) => {
                        const isSelected = activeTheme === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => {
                              setThemeId(t.id);
                              setThemePickerOpen(false);
                            }}
                            className={`w-full flex items-center justify-between p-2.5 rounded-[16px] border transition-all text-left ${
                              isSelected
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/70 border-emerald-500/50 shadow-2xs'
                                : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className="w-6 h-6 squircle-icon ring-1 ring-black/10 dark:ring-white/15 shrink-0 shadow-2xs"
                                style={{
                                  background: `linear-gradient(135deg, ${t.primaryColor} 50%, ${t.secondaryColor} 50%)`,
                                }}
                              />
                              <div>
                                <div className="font-bold text-xs text-[#0D2318] dark:text-[#F0FDF4] flex items-center gap-1.5">
                                  {t.name}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-300">
                                  {t.tagline}
                                </div>
                              </div>
                            </div>

                            {/* Checkmark */}
                            <div className="flex items-center">
                              {isSelected ? (
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              ) : (
                                <span className="w-4 h-4 shrink-0" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Dropdown / Profile Squircle Button (Accent Color CTA) */}
            {user ? (
              <div ref={userMenuRef} className="relative flex-shrink-0">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-2.5 rounded-[16px] bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all text-xs font-bold whitespace-nowrap flex-shrink-0 shadow-sm"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[10px] bg-slate-950/90 flex items-center justify-center text-amber-400 text-[11px] font-bold flex-shrink-0">
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <span className="hidden sm:inline max-w-[70px] xl:max-w-[100px] truncate">{user.name || user.email}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80 flex-shrink-0 hidden sm:inline" />
                </button>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-3 w-60 p-1.5 squircle-lg bg-white/95 dark:bg-[#0B1B13]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-emerald-950 shadow-elevated z-50 text-xs"
                    >
                      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-emerald-950">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-[8px] bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400">
                          {user.role} Account
                        </span>
                      </div>

                      <div className="py-1">
                        {user.role === 'Customer' && (
                          <Link
                            to="/post"
                            className="flex items-center gap-2 px-3 py-2 rounded-[12px] text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors"
                          >
                            <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Post a Job</span>
                          </Link>
                        )}
                        {(user.role === 'Customer' || user.role === 'Worker') && (
                          <Link
                            to="/bookings"
                            className="flex items-center gap-2 px-3 py-2 rounded-[12px] text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors"
                          >
                            <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>My Bookings</span>
                          </Link>
                        )}
                        {user.role === 'Worker' && (
                          <Link
                            to="/profile"
                            className="flex items-center gap-2 px-3 py-2 rounded-[12px] text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors"
                          >
                            <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>Pro Schedule</span>
                          </Link>
                        )}
                        {user.role === 'Admin' && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2 px-3 py-2 rounded-[12px] text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-emerald-950/60 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Admin Console</span>
                          </Link>
                        )}
                      </div>

                      <div className="pt-1 border-t border-slate-100 dark:border-emerald-950">
                        <button
                          onClick={logout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-[12px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors font-medium"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/auth"
                aria-label="User Profile and Sign In"
                className="flex items-center gap-1.5 sm:gap-2 p-1 sm:pl-1.5 sm:pr-3 rounded-[16px] bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 transition-all whitespace-nowrap flex-shrink-0 shadow-sm"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[10px] bg-slate-950/90 flex items-center justify-center text-amber-400 flex-shrink-0">
                  <User className="w-3.5 h-3.5" strokeWidth={2} />
                </div>
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
