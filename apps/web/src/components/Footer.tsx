import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, MapPin, Moon, Search, ShieldCheck, Sun } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { useTheme } from '../theme';

const WORDMARK_LETTERS = ['W', 'O', 'R', 'K', 'N', 'E', 'S', 'T'];

const SERVICE_CITIES = [
  { label: 'Bengaluru', query: 'Bangalore' },
  { label: 'Mumbai', query: 'Mumbai' },
  { label: 'Delhi NCR', query: 'Delhi' },
  { label: 'Hyderabad', query: 'Hyderabad' },
];

export default function Footer() {
  const { user } = useAuth();
  const { isDark, toggleTheme, activeTheme, themes } = useTheme();
  const navigate = useNavigate();

  const [quickQuery, setQuickQuery] = useState('');
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);

  const currentTheme = themes.find((t) => t.id === activeTheme) || themes[0];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    navigate(trimmed ? `/gigs?q=${encodeURIComponent(trimmed)}` : '/gigs');
    setQuickQuery('');
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true }));
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strictly role-aware links matching Header & Sidebar RBAC rules
  const workspaceLinks =
    user?.role === 'Worker'
      ? [
          { label: 'Find Open Jobs', to: '/gigs' },
          { label: 'Pro Schedule', to: '/profile' },
          { label: 'My Bookings', to: '/bookings' },
          { label: 'Switch Account', to: '/auth' },
        ]
      : user?.role === 'Customer'
      ? [
          { label: 'Explore Trades', to: '/gigs' },
          { label: 'Post a Job', to: '/post' },
          { label: 'My Bookings', to: '/bookings' },
          { label: 'Switch Account', to: '/auth' },
        ]
      : user?.role === 'Admin'
      ? [
          { label: 'Admin Console', to: '/admin' },
          { label: 'Explore Jobs', to: '/gigs' },
          { label: 'How It Works', to: '/how-it-works' },
          { label: 'Switch Account', to: '/auth' },
        ]
      : [
          { label: 'Explore Jobs', to: '/gigs' },
          { label: 'Book a Verified Pro', to: '/auth?role=Customer&redirect=/post' },
          { label: 'Join as a Trade Pro', to: '/auth?role=Worker&mode=signup' },
          { label: 'Sign In', to: '/auth' },
        ];

  return (
    <footer className="relative z-10 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-6 mt-auto">
      {/* Subtle ambient aura framing outside the glass shell */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-8 -bottom-2 h-28 blur-3xl opacity-35 dark:opacity-45 -z-10 rounded-full"
        style={{
          background:
            'radial-gradient(60% 100% at 25% 100%, var(--accent-primary), transparent 70%), radial-gradient(60% 100% at 75% 100%, var(--accent-amber), transparent 70%)',
        }}
      />

      {/* Rounded Tri-Pod Glass Card Surface (R_outer = 30px squircle) */}
      <div
        className="group/footer relative overflow-hidden rounded-[30px] backdrop-blur-2xl border transition-colors duration-300 bg-white/78 dark:bg-[var(--bg-glass)]"
        style={{
          borderColor: 'var(--border-strong)',
          boxShadow: isDark
            ? 'var(--shadow-elevated), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            : 'var(--shadow-elevated), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        }}
      >
        {/* Ambient Radial Mesh Layer Inside Card (Adapts across all 5 Light/Dark themes) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 opacity-85 transition-opacity duration-700"
          style={{
            background: isDark
              ? 'radial-gradient(680px circle at 12% 10%, color-mix(in srgb, var(--accent-primary) 14%, transparent), transparent 56%), radial-gradient(620px circle at 88% 95%, color-mix(in srgb, var(--accent-amber) 12%, transparent), transparent 56%)'
              : 'radial-gradient(680px circle at 12% 10%, color-mix(in srgb, var(--accent-primary) 10%, transparent), transparent 56%), radial-gradient(620px circle at 88% 95%, color-mix(in srgb, var(--accent-amber) 10%, transparent), transparent 56%)',
          }}
        />

        {/* (#4 Subtle Fusion) Oversized Blurred Brand Aura Bleeding at Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-10 sm:-bottom-14 inset-x-0 flex justify-center overflow-hidden z-0"
        >
          <span
            className="font-display font-black uppercase tracking-tighter leading-none whitespace-nowrap text-[5.5rem] sm:text-[9.5rem] lg:text-[13.5rem] bg-clip-text text-transparent blur-3xl group-hover/footer:blur-2xl opacity-[0.16] dark:opacity-[0.28] group-hover/footer:opacity-[0.24] dark:group-hover/footer:opacity-[0.38] transition-all duration-700"
            style={{
              backgroundImage: 'linear-gradient(95deg, var(--accent-primary), var(--accent-amber))',
            }}
          >
            WORKNEST
          </span>
        </div>

        {/* (#1 Frosted Foreground Grid) 4-Column Layout */}
        <div className="relative z-10 px-6 sm:px-10 pt-9 sm:pt-12 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Brand Anchor + Quick Glass Finder Pill */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <Link to="/" className="inline-flex items-center gap-3 group/logo">
                  <div className="w-10 h-10 rounded-[14px] overflow-hidden shadow-sm ring-1 ring-emerald-500/35 bg-white dark:bg-[#0B1B13] shrink-0 group-hover/logo:scale-105 transition-transform duration-200">
                    <img
                      src="/brand/logo.png"
                      alt="WorkNest Official Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="font-display font-extrabold text-xl tracking-tight block leading-none">
                      <span className="text-[var(--text-primary)]">Work</span>
                      <span className="text-[#C58F4E] dark:text-[#FBBF24]">Nest</span>
                    </span>
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      Verified Home Trades · 8 Metros
                    </span>
                  </div>
                </Link>

                <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed max-w-md">
                  Book vetted neighborhood specialists for fixed 2–6 hour windows with transparent hourly city rates, live slot locks, and escrow release on sign-off.
                </p>
              </div>

              {/* Minimalist Glass Pill Quick-Search Form */}
              <form
                onSubmit={handleQuickSearch}
                className="flex items-center gap-1.5 p-1.5 rounded-full border bg-white/80 dark:bg-white/[0.06] backdrop-blur-md transition-all focus-within:ring-2 focus-within:ring-emerald-500/25 max-w-md"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Search className="w-4 h-4 ml-3 shrink-0 text-[var(--accent-primary)]" strokeWidth={2} />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Find plumbing, AC repair, Indiranagar..."
                  aria-label="Quick search trades or locality"
                  className="w-full min-w-0 bg-transparent !border-0 !shadow-none focus:!shadow-none focus:!border-transparent text-xs sm:text-[13px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-1.5 py-1.5 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-sm active:scale-[0.97] transition-all cursor-pointer"
                >
                  <span>Find Pros</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                </button>
              </form>
            </div>

            {/* Right 3-Column Directory (Collapses neatly to 2 cols on mobile) */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-7 sm:gap-8">
              {/* Column 1: Role-Gated Workspace */}
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-3.5">
                  {user?.role ? `${user.role} Hub` : 'Marketplace'}
                </h3>
                <ul className="space-y-2.5">
                  {workspaceLinks.map((item) => (
                    <li key={`${item.to}-${item.label}`}>
                      <Link
                        to={item.to}
                        className="group/link inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowRight
                          className="w-3 h-3 opacity-0 -translate-x-1 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all text-[var(--accent-primary)]"
                          strokeWidth={2}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Active Metros */}
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-3.5">
                  Service Cities
                </h3>
                <ul className="space-y-2.5">
                  {SERVICE_CITIES.map((city) => (
                    <li key={city.query}>
                      <Link
                        to={`/gigs?city=${encodeURIComponent(city.query)}`}
                        className="group/link inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-[var(--accent-primary)] opacity-75 group-hover/link:opacity-100 transition-opacity" strokeWidth={2} />
                        <span>{city.label}</span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to="/gigs"
                      className="inline-flex items-center gap-1 text-[13px] font-bold text-[var(--accent-primary)] hover:underline"
                    >
                      <span>All 8 metros</span>
                      <ArrowRight className="w-3 h-3" strokeWidth={2.2} />
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Trust & Tools */}
              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-3.5">
                  Trust &amp; Flow
                </h3>
                <ul className="space-y-2.5">
                  <li>
                    <Link
                      to="/how-it-works"
                      className="text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      How Matching Works
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/trust"
                      className="text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      22 Safety Rules
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/trust"
                      className="text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      Escrow Sign-Off
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={openCommandPalette}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <span>Quick Search</span>
                      <kbd className="text-[10px] px-1.5 py-0.5 rounded-[7px] bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 font-mono font-bold text-[var(--text-primary)]">
                        ⌘K
                      </kbd>
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Thin Divider & Utility Bar */}
        <div
          className="relative z-10 border-t px-6 sm:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--text-muted)] font-medium">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={2.2} />
              <span>© {new Date().getFullYear()} WorkNest</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
            <span>Standard Hourly Rates · Dual-Party Sign-Off</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Mode Switch Pill matching active theme */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Light and Dark Mode"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold text-[var(--text-primary)] bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.07] dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={2} />
              )}
              <span>{currentTheme.name} · {isDark ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-[11px] font-bold text-[var(--text-primary)] bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.07] dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span>Top</span>
              <ArrowUp className="w-3 h-3 text-[var(--accent-primary)]" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* (#2 Stretching Letters Wordmark) Full-Width Interactive Brand Signature */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          onMouseLeave={() => setHoveredLetter(null)}
          className="relative z-10 w-full px-4 sm:px-8 pt-6 sm:pt-8 pb-3 sm:pb-5 select-none overflow-hidden"
          aria-label="WorkNest"
        >
          <div className="w-full flex items-end justify-between">
            {WORDMARK_LETTERS.map((char, idx) => {
              const dist = hoveredLetter === null ? null : Math.abs(hoveredLetter - idx);
              const isNest = idx >= 4;
              const targetScaleY = dist === 0 ? 1.22 : dist === 1 ? 1.09 : 1;
              const targetY = dist === 0 ? -4 : dist === 1 ? -1.5 : 0;

              return (
                <motion.span
                  key={`${char}-${idx}`}
                  onMouseEnter={() => setHoveredLetter(idx)}
                  animate={{
                    scaleY: targetScaleY,
                    y: targetY,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 18,
                    mass: 0.7,
                  }}
                  style={{
                    transformOrigin: 'bottom center',
                    color: isNest ? 'var(--accent-amber)' : 'var(--text-primary)',
                  }}
                  className={`inline-block font-display font-black uppercase leading-[0.82] tracking-[-0.04em] cursor-default will-change-transform text-[clamp(2.35rem,11.2vw,9.4rem)] transition-opacity duration-200 ${
                    hoveredLetter !== null && dist !== 0 && dist !== 1
                      ? 'opacity-70'
                      : isNest
                      ? 'opacity-95'
                      : 'opacity-90'
                  }`}
                >
                  {char}
                </motion.span>
              );
            })}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
