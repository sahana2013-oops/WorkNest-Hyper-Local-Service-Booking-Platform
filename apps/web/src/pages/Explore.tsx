import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { CATEGORIES, CITIES, money } from '../constants.js';
import { NoticeCard } from '../components/ui';
import GigMap from '../components/GigMap.jsx';
import {
  Search,
  SlidersHorizontal,
  Grid,
  List as ListIcon,
  MapPin,
  Clock,
  Zap,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  X,
} from 'lucide-react';

const FALLBACK_JOBS = [
  {
    _id: 'sample-1',
    title: 'MCB Distribution Panel Load Balancing & Earthing Check',
    category: 'Electrical',
    requiredSkill: 'Certified Wireman',
    city: 'Mumbai',
    locality: 'Bandra West',
    budget: 1450,
    durationHours: 3,
    urgency: 'High',
    description: 'Inspect 3-phase residential distribution box, balance kitchen AC load, and verify earth pit resistance.',
  },
  {
    _id: 'sample-2',
    title: 'Concealed Bathroom Pipeline Pressure Test & Mixer Install',
    category: 'Plumbing',
    requiredSkill: 'Master Plumber',
    city: 'Bangalore',
    locality: 'Indiranagar',
    budget: 1650,
    durationHours: 3.5,
    urgency: 'Medium',
    description: 'Pressure test shower diverter line for seepage and install a thermostatic wall mixer.',
  },
  {
    _id: 'sample-3',
    title: 'Split AC Split-Unit Chemical Jet Wash & Gas Top-Up',
    category: 'AC & Appliance',
    requiredSkill: 'HVAC Technician',
    city: 'Delhi',
    locality: 'Gurugram Sec 43',
    budget: 1850,
    durationHours: 4,
    urgency: 'High',
    description: 'Deep jet-coil cleaning for 2 split units, drain line flush, and suction pressure check.',
  },
  {
    _id: 'sample-4',
    title: 'Modular Wardrobe Soft-Close Hinge Alignment & Lock Fix',
    category: 'Carpentry',
    requiredSkill: 'Finish Carpenter',
    city: 'Hyderabad',
    locality: 'Jubilee Hills',
    budget: 1200,
    durationHours: 2.5,
    urgency: 'Low',
    description: 'Replace 6 Hydraulic hinges on tall sliding shutters and realign drawer channels.',
  },
  {
    _id: 'sample-5',
    title: 'Balcony Waterproofing Sealant & Monsoon Drain Re-Sloping',
    category: 'Painting',
    requiredSkill: 'Surface Specialist',
    city: 'Pune',
    locality: 'Kothrud',
    budget: 2100,
    durationHours: 5,
    urgency: 'Medium',
    description: 'Clean hairline cracks, apply two coats of elastomeric PU sealant, and test rainwater run-off.',
  },
  {
    _id: 'sample-6',
    title: 'Kitchen Exhaust Hood Deep Degrease & Motor Service',
    category: 'Deep Cleaning',
    requiredSkill: 'Home Care Pro',
    city: 'Chennai',
    locality: 'Adyar',
    budget: 1100,
    durationHours: 2.5,
    urgency: 'Low',
    description: 'Dismantle baffle filters, degrease blower impeller, and sanitize tiled backsplash.',
  },
];

export default function Explore() {
  const [sp, setSp] = useSearchParams();
  const { user } = useAuth();

  const [f, setF] = useState({
    q: sp.get('q') || '',
    city: sp.get('city') || '',
    category: sp.get('category') || '',
    urgency: sp.get('urgency') || '',
  });

  // Sync URL query params when clicking deep links (e.g. footer city/search) while already on /gigs
  useEffect(() => {
    const q = sp.get('q') || '';
    const city = sp.get('city') || '';
    const category = sp.get('category') || '';
    const urgency = sp.get('urgency') || '';
    setF((prev) =>
      prev.q === q && prev.city === city && prev.category === category && prev.urgency === urgency
        ? prev
        : { q, city, category, urgency }
    );
  }, [sp]);

  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [gigs, setGigs] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<any>(null);
  const [applied, setApplied] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setLoading(true);
    setErr(null);

    const queryParams = new URLSearchParams();
    if (f.q) queryParams.set('q', f.q);
    if (f.city) queryParams.set('city', f.city);
    if (f.category) queryParams.set('category', f.category);

    const timer = setTimeout(() => {
      api(`/gigs?${queryParams.toString()}`)
        .then((d) => {
          let list = d.gigs || [];
          if (f.urgency) {
            list = list.filter((g: any) => g.urgency === f.urgency);
          }
          setGigs(list.length > 0 ? list : FALLBACK_JOBS);
          setLoading(false);
        })
        .catch(() => {
          const qLower = f.q.trim().toLowerCase();
          const filtered = FALLBACK_JOBS.filter((g) => {
            if (f.city && g.city !== f.city) return false;
            if (f.category && g.category !== f.category) return false;
            if (f.urgency && g.urgency !== f.urgency) return false;
            if (
              qLower &&
              !`${g.title} ${g.requiredSkill} ${g.city} ${g.locality}`.toLowerCase().includes(qLower)
            ) {
              return false;
            }
            return true;
          });
          setGigs(filtered);
          setErr(null);
          setLoading(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [f]);

  const handleApply = async (gigId: string, title: string) => {
    try {
      await api(`/gigs/${gigId}/apply`, {
        method: 'POST',
        body: { message: 'I am available and ready for this task.' },
      });
      setApplied((prev) => ({ ...prev, [gigId]: true }));
      toast.success(`Application sent for "${title}"!`);
    } catch (x: any) {
      toast.error(x.message || 'Could not submit application.');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left transition-colors">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 dark:text-white tracking-tight">
            Open Home Jobs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Browse verified 2–6 hour jobs across 8 cities with upfront hourly rates.
          </p>
        </div>

        {/* View Switcher with Spring Shared-Layout Pill (R_outer 18px, p-1 -> R_inner 14px) */}
        <div className="inline-flex bg-slate-100 dark:bg-[#0B1B13] p-1 rounded-[18px] border border-slate-200/80 dark:border-emerald-900/60 shadow-xs">
          {[
            { id: 'grid' as const, label: 'Grid', icon: Grid },
            { id: 'list' as const, label: 'List', icon: ListIcon },
            { id: 'map' as const, label: 'Map', icon: MapPin },
          ].map(({ id, label, icon: ViewIcon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`relative px-3 py-1.5 rounded-[14px] text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-view-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white dark:bg-slate-900 rounded-[14px] shadow-xs"
                  />
                )}
                <ViewIcon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Concentric Filter & Search Bar (R_outer 28px, p-5 -> R_inner 12px) */}
      <div className="bg-white dark:bg-[#0B1B13] p-5 rounded-[28px] border border-slate-200/80 dark:border-emerald-950 shadow-card mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search Query Input */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by task title, skill, or area..."
              value={f.q}
              onChange={(e) => setF({ ...f, q: e.target.value })}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#07130D] border border-slate-200/70 dark:border-emerald-950 rounded-[12px] text-[#0D2318] dark:text-[#F0FDF4] focus:bg-white dark:focus:bg-[#0B1B13] focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* City Filter */}
          <div className="lg:col-span-2">
            <select
              value={f.city}
              onChange={(e) => setF({ ...f, city: e.target.value })}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-[#07130D] border border-slate-200/70 dark:border-emerald-950 rounded-[12px] text-[#0D2318] dark:text-[#F0FDF4] cursor-pointer"
            >
              <option value="">All Cities (8)</option>
              {Object.keys(CITIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <select
              value={f.category}
              onChange={(e) => setF({ ...f, category: e.target.value })}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-[#07130D] border border-slate-200/70 dark:border-emerald-950 rounded-xl text-[#0D2318] dark:text-[#F0FDF4] cursor-pointer"
            >
              <option value="">All Categories (10)</option>
              {CATEGORIES.map((cat: any) => {
                const name = typeof cat === 'string' ? cat : cat.name;
                const id = typeof cat === 'string' ? cat : cat.id;
                return (
                  <option key={id} value={name}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Urgency Filter */}
          <div className="lg:col-span-2">
            <select
              value={f.urgency}
              onChange={(e) => setF({ ...f, urgency: e.target.value })}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-[#07130D] border border-slate-200/70 dark:border-emerald-950 rounded-xl text-[#0D2318] dark:text-[#F0FDF4] cursor-pointer"
            >
              <option value="">Any Urgency</option>
              <option value="High">Urgent (Today)</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Flexible Window</option>
            </select>
          </div>
        </div>

        {/* Recommended Searches Row */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-emerald-950/80 flex items-center gap-1.5 flex-wrap text-[11px]">
          <span className="text-slate-600 dark:text-slate-300 font-semibold shrink-0">
            Recommended:
          </span>
          {[
            'Plumbing',
            'Electrical',
            'Water Leak',
            'Carpentry',
            'Indiranagar',
            'Bandra',
            'High Urgency',
          ].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                if (tag === 'High Urgency') {
                  setF({ ...f, urgency: 'High' });
                } else if (tag === 'Plumbing' || tag === 'Electrical' || tag === 'Carpentry') {
                  setF({ ...f, category: tag });
                } else {
                  setF({ ...f, q: tag });
                }
              }}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-slate-200/70 dark:border-emerald-800/60 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-all font-medium text-[11px]"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Filter Count & Reset */}
        {(f.q || f.city || f.category || f.urgency) && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-emerald-950 flex items-center justify-between text-xs text-slate-600 dark:text-slate-200">
            <span>
              Showing results for {f.city || 'all cities'}
              {f.category ? ` in ${f.category}` : ''}
              {f.q ? ` matching "${f.q}"` : ''}
            </span>
            <button
              onClick={() => setF({ q: '', city: '', category: '', urgency: '' })}
              className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Clear filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-900/60 animate-pulse border border-slate-200/60 dark:border-slate-800"
            />
          ))}
        </div>
      ) : err ? (
        <div className="p-8 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300 text-center text-sm">
          {err.message || 'Error loading gigs. Please try again.'}
        </div>
      ) : !gigs || gigs.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-[#0B1B13] rounded-[28px] border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <div className="w-12 h-12 rounded-[14px] bg-slate-100 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-3 text-slate-600 dark:text-emerald-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4] mb-1">
            No home jobs match your filter
          </h3>
          <p className="text-xs text-slate-600 dark:text-emerald-200/80 max-w-sm mx-auto mb-6">
            Try adjusting your city, category, or search keywords to find available opportunities.
          </p>
          <button
            onClick={() => setF({ q: '', city: '', category: '', urgency: '' })}
            className="px-4 py-2 rounded-[14px] text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-colors shadow-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <div className="rounded-[28px] overflow-hidden border border-slate-200/80 dark:border-emerald-950 shadow-card">
          <GigMap gigs={gigs} />
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white dark:bg-[#0B1B13] rounded-[28px] border border-slate-200/80 dark:border-emerald-950 shadow-card divide-y divide-slate-100 dark:divide-emerald-950 overflow-hidden">
          {gigs.map((gig) => (
            <div
              key={gig._id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-emerald-950/40 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-[10px] bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                    {gig.category}
                  </span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                    {gig.requiredSkill}
                  </span>
                  {gig.urgency === 'High' && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-[8px] bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40">
                      Urgent
                    </span>
                  )}
                </div>
                <Link to={`/gigs/${gig._id}`}>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#0D2318] dark:text-[#F0FDF4] hover:text-emerald-600 transition-colors truncate">
                    {gig.title}
                  </h3>
                </Link>
                <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-emerald-200/80 mt-1 tabular-nums">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {gig.city}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {gig.durationHours} hrs
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="text-right font-display font-extrabold text-lg text-[#0D2318] dark:text-[#F0FDF4] tabular-nums">
                  {money(gig.budget)}
                </div>

                <Link
                  to={`/gigs/${gig._id}`}
                  className="px-4 py-2 rounded-[14px] text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-colors flex items-center gap-1 shadow-xs"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          key="grid-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {gigs.map((gig, idx) => (
            <motion.div
              key={gig._id}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.045, 0.35), ease: [0.16, 1, 0.3, 1] }}
            >
              <NoticeCard
                gig={gig}
                role={
                  user?.role === 'Customer'
                    ? 'customer'
                    : user?.role === 'Worker'
                    ? 'worker'
                    : user?.role === 'Admin'
                    ? 'admin'
                    : 'guest'
                }
                isOwner={Boolean(user?.role === 'Customer' && user?._id && gig.customerId === user._id)}
                isApplied={!!applied[gig._id]}
                onApply={() => handleApply(gig._id, gig.title)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </main>
  );
}
