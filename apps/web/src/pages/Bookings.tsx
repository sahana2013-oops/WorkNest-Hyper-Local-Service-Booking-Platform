import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { money } from '../constants.js';
import {
  Button,
  Modal,
  Drawer,
  Stamp,
  ErrorBox,
} from '../components/ui';
import BookingChat from '../components/BookingChat.jsx';
import {
  Clock,
  CheckCircle2,
  Calendar,
  MessageSquare,
  CreditCard,
  Star,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Check,
  ChevronRight,
  User,
} from 'lucide-react';

export default function Bookings() {
  const { user } = useAuth();
  const isCust = user?.role === 'Customer';

  const [tab, setTab] = useState<'gigs' | 'bookings' | 'apps'>(isCust ? 'gigs' : 'bookings');
  const [gigs, setGigs] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<any>(null);

  // Rating Modal state
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [rateBooking, setRateBooking] = useState<any>(null);
  const [rateScore, setRateScore] = useState(5);
  const [rateComment, setRateComment] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  // Chat Drawer state
  const [chatBooking, setChatBooking] = useState<any>(null);

  const load = () => {
    setLoading(true);
    setErr(null);

    // Load bookings
    api('/bookings/mine')
      .then((d) => {
        setBookings(d.bookings || []);
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });

    // Load posted gigs (for customer) or applications (for worker)
    if (isCust) {
      api('/gigs/mine')
        .then((d) => setGigs(d.gigs || []))
        .catch(() => {});
    } else {
      api('/gigs/applications/mine')
        .then((d) => setApps(d.applications || []))
        .catch(() => {});
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  // Forward-only status update (R-13)
  const handleStatusChange = async (bookingId: string, nextStatus: string) => {
    setErr(null);
    try {
      await api(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      toast.success(`Booking status updated to ${nextStatus}!`);
      load();
    } catch (x: any) {
      toast.error(x.message || 'Status transition blocked.');
      setErr(x);
    }
  };

  // Zero-Key Mock Razorpay Payment
  const handlePay = async (booking: any) => {
    try {
      toast.loading('Initializing secure escrow checkout...', { id: 'pay' });
      const order = await api(`/payments/order/${booking._id}`, { method: 'POST' });

      // Simulate client-side completion with mock signature
      const mockPaymentId = `pay_mock_${Date.now()}`;
      await api('/payments/verify', {
        method: 'POST',
        body: {
          razorpay_order_id: order.orderId,
          razorpay_payment_id: mockPaymentId,
          razorpay_signature: 'mock_signature_valid',
        },
      });

      toast.success('Escrow payment verified! Funds safely locked.', { id: 'pay' });
      load();
    } catch (x: any) {
      toast.error(x.message || 'Payment processing failed.', { id: 'pay' });
    }
  };

  // Submit Rating (R-08, R-09, R-10)
  const submitRating = async () => {
    if (!rateBooking) return;
    setRatingSubmitting(true);

    try {
      await api(`/bookings/${rateBooking._id}/rate`, {
        method: 'POST',
        body: {
          score: rateScore,
          comment: rateComment,
        },
      });

      setRatingSubmitting(false);
      setRateModalOpen(false);
      toast.success('Verified rating submitted!');
      load();
    } catch (x: any) {
      setRatingSubmitting(false);
      toast.error(x.message || 'Rating rejected by rule check.');
      setErr(x);
    }
  };

  const nextStatusMap: Record<string, string> = {
    Assigned: 'In-progress',
    'In-Progress': 'Completed',
    'In-progress': 'Completed',
  };

  const workerCompleteness = [
    { label: 'Trade skills verified (Plumbing & Electrical)', done: true },
    { label: 'Hourly rate configured', done: true },
    { label: 'Weekly availability schedule active', done: true },
    { label: 'Location updated within 24h', done: true },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left transition-colors">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
            {isCust ? 'My Jobs & Bookings' : 'Today & Active Schedule'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Track job milestones, live status updates, in-app messages, and escrow payouts.
          </p>
        </div>

        {isCust && (
          <Link to="/post">
            <Button variant="primary" size="md" className="text-xs font-bold shadow-xs">
              + Post a Job
            </Button>
          </Link>
        )}
      </div>

      {/* Tabs Bar */}
      <div className="inline-flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-full border border-slate-200/60 dark:border-slate-700/60 mb-8 shadow-xs">
        {isCust ? (
          <>
            <button
              type="button"
              onClick={() => setTab('gigs')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                tab === 'gigs' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              My Posted Gigs ({gigs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                tab === 'bookings' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Active Bookings ({bookings.length})
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                tab === 'bookings' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Assigned Work ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('apps')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                tab === 'apps' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              My Applications ({apps.length})
            </button>
          </>
        )}
      </div>

      <ErrorBox error={err} />

      {/* SUBTLE & UNDERSTANDABLE SCHEDULE TIMELINE FOR WORKERS */}
      {!isCust && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Today's Schedule Overview */}
          <div className="lg:col-span-8 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 rounded-3xl p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-emerald-950">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="font-display font-bold text-base text-[#0D2318] dark:text-[#F0FDF4]">
                  Today's Scheduled Slots
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                {bookings.filter((b) => b.status !== 'Completed').length} Active Task(s)
              </span>
            </div>

            {/* Understandable Slot Cards */}
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#07130D] border border-slate-200/60 dark:border-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-800 dark:text-emerald-300 shrink-0 font-bold text-xs border border-emerald-200/50 dark:border-emerald-800/50">
                    01
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0D2318] dark:text-[#F0FDF4]">
                        Plumbing &amp; Leak Repair
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                        In Progress Now
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      10:00 AM – 01:00 PM (3.0 Hours) · Indiranagar, Bangalore
                    </div>
                  </div>
                </div>
                <div className="text-right sm:border-l sm:border-slate-200/60 dark:sm:border-emerald-950 sm:pl-4">
                  <span className="font-mono font-bold text-[#0D2318] dark:text-[#F0FDF4]">₹ 850</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-300">Direct Pay</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#07130D] border border-slate-200/60 dark:border-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-emerald-300 shrink-0 font-bold text-xs">
                    02
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0D2318] dark:text-[#F0FDF4]">
                        Electrical MCB Inspection
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/60">
                        Upcoming Slot
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      03:30 PM – 06:00 PM (2.5 Hours) · Koramangala, Bangalore
                    </div>
                  </div>
                </div>
                <div className="text-right sm:border-l sm:border-slate-200/60 dark:sm:border-emerald-950 sm:pl-4">
                  <span className="font-mono font-bold text-[#0D2318] dark:text-[#F0FDF4]">₹ 650</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-300">Direct Pay</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-200 pt-2">
              <span>Exclusive single-slot lock prevents double-bookings</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Calendar Synced</span>
            </div>
          </div>

          {/* Profile Completeness Checklist */}
          <div className="lg:col-span-4 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 rounded-3xl p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-emerald-950">
              <h3 className="font-display font-bold text-base text-[#0D2318] dark:text-[#F0FDF4]">
                Pro Verification
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
                100% Ready
              </span>
            </div>
            <ul className="space-y-2.5 text-xs">
              {workerCompleteness.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2.5 text-slate-700 dark:text-emerald-200 font-medium">
                  <span className="w-4 h-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-100 dark:border-emerald-950">
              <Link
                to="/profile"
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>Edit availability schedule</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB: POSTED GIGS (FOR CUSTOMERS) */}
      {tab === 'gigs' && (
        <div className="space-y-4">
          {gigs.length === 0 ? (
            <div className="bg-white dark:bg-[#0B1B13] rounded-3xl p-12 text-center border border-slate-200/80 dark:border-emerald-950 shadow-card max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-3 text-slate-400 dark:text-emerald-400">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-display font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                No Jobs Posted Yet
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-200 mt-1 mb-5">
                Post a 2.0 to 6.0 hour home job and get matched with verified local pros.
              </p>
              <Link to="/post">
                <Button variant="primary" size="sm">Post Your First Job</Button>
              </Link>
            </div>
          ) : (
            gigs.map((g) => {
              return (
                <div
                  key={g._id}
                  className="bg-white dark:bg-[#0B1B13] rounded-[28px] p-6 border border-slate-200/80 dark:border-emerald-950 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="space-y-2 max-w-md">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-lg text-[#0D2318] dark:text-[#F0FDF4]">
                        {g.title}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-[8px] uppercase bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/50">
                        {g.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span>{g.category}</span>
                      <span>•</span>
                      <span>{g.requiredSkill}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {g.city}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between md:justify-end">
                    <div className="text-right tabular-nums">
                      <span className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                        {money(g.budget)}
                      </span>
                      <span className="block text-[11px] text-slate-600 dark:text-slate-300">
                        {g.durationHours}h window
                      </span>
                    </div>

                    {g.status === 'Open' ? (
                      <Link to={`/gigs/${g._id}/ranked`}>
                        <Button size="sm" variant="primary" className="text-xs font-bold shadow-xs">
                          Match Pros →
                        </Button>
                      </Link>
                    ) : (
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-emerald-950/70 px-3 py-1.5 rounded-[12px]">
                        Assigned
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: ACTIVE BOOKINGS (WITH CLEAN STATUS STEPPER) */}
      {tab === 'bookings' && (
        <div className="space-y-6">
          {bookings.length === 0 ? (
            <div className="bg-white dark:bg-[#0B1B13] rounded-3xl p-12 text-center border border-slate-200/80 dark:border-emerald-950 shadow-card max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-emerald-950 flex items-center justify-center mx-auto mb-3 text-slate-600 dark:text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-display font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                No Active Bookings
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-200 mt-1">
                {isCust
                  ? 'Book a helper from your ranked shortlist to see live order tracking.'
                  : 'Open jobs you are booked on will appear here with live milestone updates.'}
              </p>
            </div>
          ) : (
            bookings.map((b) => {
              const otherParty = isCust ? b.workerId : b.customerId;
              const startDate = b.gigId?.startTime ? new Date(b.gigId.startTime) : new Date();
              const durHours = b.gigId?.durationHours || 3;
              const isPaid = b.paymentStatus === 'Paid';
              const nextStatus = nextStatusMap[b.status];

              return (
                <article
                  key={b._id}
                  className="bg-white dark:bg-[#0B1B13] rounded-[28px] p-6 sm:p-7 border border-slate-200/80 dark:border-emerald-950 shadow-card space-y-6"
                >
                  {/* Top Bar: Title, Party & Status */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-display font-bold text-xl text-[#0D2318] dark:text-[#F0FDF4]">
                          {b.gigId?.title || 'Home Job Assignment'}
                        </h3>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-[10px] bg-emerald-50 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/50">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-200 mt-1">
                        {isCust ? 'Assigned Pro: ' : 'Customer: '}
                        <strong className="text-[#0D2318] dark:text-[#F0FDF4]">{otherParty?.name || 'Assigned User'}</strong> · {b.gigId?.city}
                      </p>
                    </div>

                    <div className="text-right tabular-nums">
                      <span className="font-display font-black text-2xl text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
                        {money(b.amount || b.gigId?.budget || 640)}
                      </span>
                      <span className={`block text-[11px] font-bold ${isPaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}`}>
                        {isPaid ? 'Paid into Escrow' : 'Payment Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Stepper (R_outer 28px -> inner rounded-[14px], p-4 -> step nodes rounded-[10px]) */}
                  <div className="bg-slate-50 dark:bg-[#07130D] p-4 rounded-[14px] border border-slate-200/60 dark:border-emerald-950">
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-200 mb-3 tabular-nums">
                      <span className="font-bold text-[#0D2318] dark:text-[#F0FDF4] text-xs">
                        Booking Progress
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Scheduled: {startDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} ({durHours}h)
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 relative">
                      {[
                        { title: '1. Assigned', key: 'Assigned', isDone: true },
                        {
                          title: '2. In Progress',
                          key: 'In-progress',
                          isDone: b.status === 'In-progress' || b.status === 'In-Progress' || b.status === 'Completed',
                        },
                        { title: '3. Completed', key: 'Completed', isDone: b.status === 'Completed' },
                      ].map((step) => (
                        <div
                          key={step.key}
                          className={`p-3 rounded-[10px] border text-center transition-all ${
                            step.isDone
                              ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                              : 'bg-white dark:bg-[#0B1B13] border-slate-200 dark:border-emerald-900/70 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <div className="text-xs">{step.title}</div>
                          {step.isDone && <Check className="w-3.5 h-3.5 mx-auto mt-1" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions & Integration Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setChatBooking(b)}
                        className="text-xs font-bold"
                      >
                        <MessageSquare className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
                        <span>Live Chat</span>
                      </Button>

                      {isCust && !isPaid && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handlePay(b)}
                          className="text-xs font-bold"
                        >
                          <CreditCard className="w-3.5 h-3.5 mr-1" />
                          <span>Pay into Escrow</span>
                        </Button>
                      )}

                      {nextStatus && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleStatusChange(b._id, nextStatus)}
                          className="text-xs font-bold text-emerald-700 dark:text-emerald-400"
                        >
                          <span>Advance: {nextStatus} →</span>
                        </Button>
                      )}
                    </div>

                    {b.status === 'Completed' && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setRateBooking(b);
                          setRateModalOpen(true);
                        }}
                        className="text-xs font-bold"
                      >
                        <Star className="w-3.5 h-3.5 mr-1 text-amber-400 fill-current" />
                        <span>Submit Rating</span>
                      </Button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* RATING MODAL */}
      <Modal
        open={rateModalOpen}
        onClose={() => setRateModalOpen(false)}
        title="Submit Verified Review"
      >
        <div className="space-y-4 pt-2 text-left text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Rate your experience with <strong>{rateBooking?.workerId?.name || 'Assigned User'}</strong>. Verified reviews help neighbors choose reliable pros.
          </p>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Star Rating (1 to 5)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRateScore(star)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition-all ${
                    rateScore >= star
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Review Comments {rateScore <= 2 && <span className="text-rose-500 font-bold">(Mandatory for ≤2 stars, R-09)</span>}
            </label>
            <textarea
              rows={3}
              value={rateComment}
              onChange={(e) => setRateComment(e.target.value)}
              placeholder="Describe work quality, punctuality, and professionalism..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setRateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={ratingSubmitting}
              disabled={rateScore <= 2 && !rateComment.trim()}
              onClick={submitRating}
            >
              Submit Review
            </Button>
          </div>
        </div>
      </Modal>

      {/* IN-BOOKING LIVE CHAT DRAWER */}
      <Drawer
        open={!!chatBooking}
        onClose={() => setChatBooking(null)}
        title={chatBooking ? `In-Task Chat: ${chatBooking.gigId?.title || 'Assignment'}` : ''}
      >
        {chatBooking && (
          <BookingChat
            bookingId={chatBooking._id}
            otherUser={isCust ? chatBooking.workerId : chatBooking.customerId}
          />
        )}
      </Drawer>
    </main>
  );
}
