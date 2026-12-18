import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { money } from '../constants.js';
import {
  Button,
  Modal,
  Drawer,
  HourRuler,
  Stamp,
  ErrorBox,
  IconPin,
  IconClock,
  IconCheck,
} from '../components/ui';

export default function GigDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();

  const [gig, setGig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<any>(null);
  const [applyDrawerOpen, setApplyDrawerOpen] = useState(false);
  const [applyMessage, setApplyMessage] = useState('I am experienced in this work and available.');
  const [applied, setApplied] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setLoading(true);
    api(`/gigs/${id}`)
      .then((d) => {
        setGig(d.gig);
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Notice link copied to clipboard!');
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    try {
      await api(`/gigs/${id}/apply`, {
        method: 'POST',
        body: { message: applyMessage },
      });
      setApplied(true);
      setApplyDrawerOpen(false);
      toast.success('Application submitted successfully!');
    } catch (x: any) {
      toast.error(x.message || 'Could not submit application.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12 text-left space-y-4">
        <div className="h-6 w-32 bg-ink/10 dark:bg-paper/10 rounded animate-pulse" />
        <div className="h-10 w-3/4 bg-ink/10 dark:bg-paper/10 rounded animate-pulse" />
        <div className="h-64 bg-ink/10 dark:bg-paper/10 rounded-sheet animate-pulse" />
      </main>
    );
  }

  if (err || !gig) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-12 text-left">
        <ErrorBox error={err || { message: 'Notice not found' }} />
        <div className="mt-4">
          <Link to="/gigs">
            <Button variant="secondary" size="sm">Back to Board</Button>
          </Link>
        </div>
      </main>
    );
  }

  const startDate = gig.startTime ? new Date(gig.startTime) : null;
  const startHour = startDate ? startDate.getHours() + startDate.getMinutes() / 60 : 10;

  return (
    <main className="max-w-4xl mx-auto px-4 lg:px-8 py-8 text-left transition-colors">
      <div className="mb-4">
        <Link to="/gigs" className="text-xs font-mono font-bold text-peacock hover:underline">
          ← Back to All Notices
        </Link>
      </div>

      {/* Main Notice Document Slip */}
      <article className="bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-900/70 rounded-[28px] p-8 shadow-elevated relative overflow-hidden space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {gig.category} · {gig.city}
              </span>
              {gig.urgency === 'High' && (
                <span className="bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded-[8px] font-bold">
                  Urgent
                </span>
              )}
            </div>

            <h1 className="font-display font-black text-2xl lg:text-3xl text-slate-900 dark:text-white leading-tight">
              {gig.title}
            </h1>
          </div>

          <div className="text-right">
            <span className="font-display font-black text-3xl text-slate-900 dark:text-white tabular-nums">
              {money(gig.budget)}
            </span>
            <span className="block text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
              Fixed payout ({gig.durationHours}h)
            </span>
          </div>
        </div>

        {/* Hour Ruler for the Gig Window */}
        <div className="bg-slate-50 dark:bg-[#12271D]/80 p-4 rounded-[16px] border border-slate-200/70 dark:border-emerald-900/60 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 font-medium">
            <span>Scheduled Time Window</span>
            <span className="text-xs text-slate-700 dark:text-emerald-300 font-semibold tabular-nums">
              {startDate?.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}, {startDate?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <HourRuler
            variant="mini"
            startHour={startHour}
            durationHours={gig.durationHours}
          />
        </div>

        {/* Description & Address */}
        <div className="space-y-2 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Description of Work
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
            {gig.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200/70 dark:border-emerald-900/60 text-xs text-slate-600 dark:text-slate-200">
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">Location</span>
            <span>{gig.address || gig.city}</span>
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">Required Trade</span>
            <span>{gig.requiredSkill}</span>
          </div>
        </div>

        {/* Actions Bar (Strictly Role-Aware) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-200/70 dark:border-emerald-900/60">
          <Button size="sm" variant="secondary" onClick={handleShare} className="text-xs">
            Copy Job Link
          </Button>

          {user?.role === 'Worker' ? (
            <Button
              size="md"
              variant="primary"
              disabled={applied || gig.status !== 'Open'}
              onClick={() => setApplyDrawerOpen(true)}
              className="text-xs font-bold"
            >
              {applied ? 'Applied for Job' : gig.status !== 'Open' ? 'Position Filled' : 'Apply for this Job →'}
            </Button>
          ) : user?.role === 'Customer' && user._id === gig.customerId ? (
            <Link to={`/gigs/${gig._id}/ranked`}>
              <Button size="md" variant="primary" className="text-xs font-bold">
                View Ranked Shortlist →
              </Button>
            </Link>
          ) : user?.role === 'Customer' ? (
            <Link to="/post">
              <Button size="md" variant="primary" className="text-xs font-bold">
                Post a Similar Job →
              </Button>
            </Link>
          ) : user?.role === 'Admin' ? (
            <Link to="/admin">
              <Button size="md" variant="primary" className="text-xs font-bold">
                Inspect in Admin Console →
              </Button>
            </Link>
          ) : (
            <Link to={`/auth?role=Worker&redirect=${encodeURIComponent(`/gigs/${gig._id}`)}`}>
              <Button size="md" variant="primary" className="text-xs font-bold">
                Sign In as Pro to Apply →
              </Button>
            </Link>
          )}
        </div>
      </article>

      {/* Apply Drawer */}
      <Drawer
        isOpen={applyDrawerOpen}
        onClose={() => setApplyDrawerOpen(false)}
        title="Apply for this Micro-Gig"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-left">
          <p className="text-xs text-sage">
            Applying confirms that your verified skill ({gig.requiredSkill}) and hourly rate ceiling are in agreement with the job budget.
          </p>

          <div>
            <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-1">
              Short note to customer (Optional)
            </label>
            <textarea
              rows={3}
              value={applyMessage}
              onChange={(e) => setApplyMessage(e.target.value)}
              className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control p-3 text-xs text-ink dark:text-paper focus:border-marigold"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={applying}
            className="w-full text-xs font-bold"
          >
            Submit Application
          </Button>
        </form>
      </Drawer>
    </main>
  );
}
