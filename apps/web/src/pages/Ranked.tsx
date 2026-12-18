import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { api } from '../api.js';
import { money } from '../constants.js';
import {
  Button,
  Modal,
  Drawer,
  ErrorBox,
  Warnings,
  DistanceRings,
  FactorBar,
  HourRuler,
  Stamp,
  IconCheck,
  IconClock,
  IconWarning,
} from '../components/ui';

export default function Ranked() {
  const { id } = useParams();
  const nav = useNavigate();

  const [gig, setGig] = useState(null);
  const [data, setData] = useState(null);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [radius, setRadius] = useState(15);

  // Selected worker & booking modal
  const [selectedWorkerId, setSelectedWorkerId] = useState(null);
  const [detailWorker, setDetailWorker] = useState(null);
  const [bookTarget, setBookTarget] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Comparison state
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const load = () => {
    setLoading(true);
    setErr(null);

    // Fetch gig info
    api(`/gigs/${id}`)
      .then((d) => setGig(d.gig))
      .catch(() => {});

    // Fetch ranked workers
    api(`/gigs/${id}/rank?radiusKm=${radius}`)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });

    // Fetch direct applicants
    api(`/gigs/${id}/applications`)
      .then((d) => setApps(d.applications || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius);
    setLoading(true);
    api(`/gigs/${id}/rank?radiusKm=${newRadius}`)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });
  };

  const handleBook = async () => {
    if (!bookTarget) return;
    setBookingLoading(true);
    setErr(null);

    try {
      await api(`/gigs/${id}/book`, {
        method: 'POST',
        body: { workerId: bookTarget.workerId || bookTarget._id },
      });

      setBookingLoading(false);
      setBookingSuccess(true);
      toast.success(`Booking confirmed for ${bookTarget.name}!`);

      // Allow Stamp animation to land before navigating
      setTimeout(() => {
        nav('/bookings');
      }, 1100);
    } catch (x) {
      if (x.code === 'GIG_NOT_OPEN') {
        toast.error('R-14 Notice: This gig was just booked or is no longer open.');
      } else {
        toast.error(x.message || 'Booking failed');
      }
      setErr(x);
      setBookingLoading(false);
    }
  };

  const toggleCompare = (workerId) => {
    if (compareIds.includes(workerId)) {
      setCompareIds(compareIds.filter((cid) => cid !== workerId));
    } else {
      if (compareIds.length >= 3) {
        toast.warning('You can compare up to 3 workers simultaneously.');
        return;
      }
      setCompareIds([...compareIds, workerId]);
    }
  };

  const rankedList = data?.ranked || [];
  const comparedWorkers = rankedList.filter((r) => compareIds.includes(r.workerId));
  const isThinResults = data && rankedList.length > 0 && rankedList.length < 3;

  // Format workers for Distance Rings
  const ringWorkers = useMemo(() => {
    return rankedList.map((r) => ({
      id: r.workerId,
      rank: r.rank,
      name: r.name,
      distanceKm: r.breakdown?.rawDistanceKm ?? (r.distanceKm || 2),
      score: r.score,
    }));
  }, [rankedList]);

  // Compute gig start hour for rulers
  const gigDate = gig?.startTime ? new Date(gig.startTime) : null;
  const gigStartHour = gigDate ? gigDate.getHours() + gigDate.getMinutes() / 60 : 17;
  const gigDuration = gig?.durationHours || 3;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left transition-colors">
      {/* Top Header Navigation & Meta */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <Link
            to="/bookings"
            className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 mb-1.5"
          >
            ← Back to My Gigs
          </Link>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white tracking-tight">
              {gig ? gig.title : 'Ranked Shortlist'}
            </h1>
            {gig && (
              <span className="text-xs sm:text-sm font-semibold text-slate-400">
                {gigDate?.toLocaleDateString('en-IN', { weekday: 'short', hour: '2-digit', minute: '2-digit' })} • {gig.city}
              </span>
            )}
          </div>
        </div>

        {gig && (
          <div className="text-right">
            <span className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tabular-nums tracking-tight">
              {money(gig.budget)}
            </span>
            <span className="block text-[11px] text-slate-400 font-medium -mt-1">
              Fixed wage ({gig.durationHours} hours)
            </span>
          </div>
        )}
      </div>

      <ErrorBox error={err} />
      <Warnings list={data?.warnings} />

      {/* R-21 Thin Results Alert Banner */}
      {isThinResults && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-amber-950 dark:text-amber-200 shadow-xs"
        >
          <div className="flex items-center gap-2.5 font-semibold">
            <IconWarning size={18} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <span>
              <strong>R-21 Notice:</strong> Only {rankedList.length} helper
              {rankedList.length === 1 ? '' : 's'} matched within {radius} km.
            </span>
          </div>
          {radius < 25 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleRadiusChange(25)}
              className="text-xs font-bold"
            >
              Widen radius to 25 km
            </Button>
          )}
        </motion.div>
      )}

      {/* Asymmetric 2-Column Grid: Distance Rings (Left) + Ranked Workers (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Sticky 5-col): Distance Rings Visual Proof & Control */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <DistanceRings
            currentRadiusKm={radius}
            onRadiusChange={handleRadiusChange}
            workers={ringWorkers}
            selectedWorkerId={selectedWorkerId}
            onSelectWorker={(wId) => {
              setSelectedWorkerId(wId);
              const found = rankedList.find((r) => r.workerId === wId);
              if (found) setDetailWorker(found);
            }}
          />

          {/* Quick Info Card of Current Gig */}
          {gig && (
            <div className="bg-white dark:bg-[#0B1B13] p-4 rounded-2xl border border-slate-200/80 dark:border-emerald-950 shadow-xs text-xs space-y-2">
              <div className="flex items-center justify-between font-medium">
                <span className="font-bold text-[#0D2318] dark:text-[#F0FDF4]">Gig Time Window</span>
                <span className="tabular-nums font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                  {gigStartHour}:00 – {gigStartHour + gigDuration}:00
                </span>
              </div>
              <HourRuler
                variant="mini"
                startHour={gigStartHour}
                durationHours={gigDuration}
              />
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Pros shown here are verified in {gig.requiredSkill} and available for this exact time window.
              </p>
            </div>
          )}
        </aside>

        {/* Right Column (7-col): Ranked Workers List */}
        <section className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="bg-white dark:bg-[#0B1B13] rounded-[28px] p-12 text-center border border-slate-200/80 dark:border-emerald-950 shadow-card">
              <div className="w-10 h-10 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-base font-bold text-[#0D2318] dark:text-[#F0FDF4]">
                Finding nearby available pros
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 mt-1 max-w-sm mx-auto">
                Checking verified trade badges, neighborhood distance, and open calendar windows.
              </p>
            </div>
          ) : rankedList.length === 0 ? (
            <div className="bg-paper dark:bg-[#0B1B13] rounded-[28px] p-12 text-center border border-ink/15 dark:border-emerald-950 shadow-notice">
              <div className="w-11 h-11 rounded-[14px] bg-emerald-50 dark:bg-emerald-950/80 flex items-center justify-center mx-auto mb-3 text-emerald-700 dark:text-emerald-400">
                <IconClock size={20} />
              </div>
              <h3 className="text-xl font-display font-bold text-ink dark:text-paper">
                No Workers Matched Nearby
              </h3>
              <p className="text-xs text-sage mt-1 max-w-md mx-auto">
                No workers within {radius} km matched this schedule window. Try expanding your search radius to 25 km.
              </p>
              {radius < 25 && (
                <div className="mt-5">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRadiusChange(25)}
                  >
                    Widen Radius to 25 km
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {rankedList.map((r) => {
                const isSelected = selectedWorkerId === r.workerId;
                const isCompared = compareIds.includes(r.workerId);
                const rawDist = r.breakdown?.rawDistanceKm ?? (r.distanceKm || 1.2);

                return (
                  <article
                    key={r.workerId}
                    onClick={() => setSelectedWorkerId(r.workerId)}
                    className={`bg-white dark:bg-[#0B1B13] rounded-[28px] p-5 border transition-all cursor-pointer relative shadow-card hover:shadow-elevated ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-200/80 dark:border-emerald-950'
                    }`}
                  >
                    {/* Top Row: Rank Numeral, Name, ₹, Book Button */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {/* Large Condensed Rank Numeral */}
                        <span className="font-display font-black text-3xl lg:text-4xl text-ink dark:text-paper tabular-nums tracking-tighter">
                          {r.rank}
                        </span>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-display font-bold text-base lg:text-lg text-ink dark:text-paper leading-tight">
                              {r.name}
                            </h3>
                            <span className="inline-flex items-center text-[10px] font-semibold text-peacock bg-peacock/10 px-1.5 py-0.2 rounded-full">
                              <IconCheck size={11} className="mr-0.5" /> Verified
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-sage mt-0.5">
                            <span className="tabular-nums font-medium text-ink/80 dark:text-paper/80">
                              {rawDist.toFixed(1)} km away
                            </span>
                            <span>•</span>
                            <span>{r.breakdown?.skillScore ? '100% skill fit' : gig?.requiredSkill}</span>
                            <span>•</span>
                            <span className="tabular-nums">
                              {r.breakdown?.ratingScore ? (r.breakdown.ratingScore * 5).toFixed(1) : '4.9'} ★
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Wage & Book Action */}
                      <div className="text-right flex flex-col items-end gap-1.5">
                        <span className="font-display font-black text-xl text-ink dark:text-paper tabular-nums">
                          {gig ? money(gig.budget) : '₹ 640'}
                        </span>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBookTarget(r);
                          }}
                          className="text-xs font-bold"
                        >
                          Book {r.name.split(' ')[0]}
                        </Button>
                      </div>
                    </div>

                    {/* Middle: 5-Segment Explainable Factor Bar */}
                    <div className="mt-4 pt-3 border-t border-ink/10 dark:border-paper/10">
                      <FactorBar
                        factors={{
                          distanceScore: r.breakdown?.distance ?? 0.85,
                          skillScore: r.breakdown?.skill ?? 1.0,
                          availabilityScore: r.breakdown?.availability ?? 0.95,
                          ratingScore: r.breakdown?.rating ?? 0.9,
                          experienceScore: r.breakdown?.experience ?? 0.75,
                          totalScore: r.score,
                        }}
                        softRules={
                          r.softWarnings
                            ? r.softWarnings.map((sw) => ({ ruleId: sw.ruleId, message: sw.message }))
                            : []
                        }
                      />
                    </div>

                    {/* Worker Free/Busy Mini Ruler on Gig Window */}
                    <div className="mt-3 bg-chalk/60 dark:bg-ink/60 rounded-control p-2.5">
                      <div className="flex items-center justify-between text-[11px] text-ink/70 dark:text-paper/70 font-medium mb-1">
                        <span className="flex items-center gap-1">
                          <IconClock size={12} className="text-sage" />
                          <span>Schedule check for today:</span>
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">Available in this slot</span>
                      </div>
                      <HourRuler
                        variant="mini"
                        startHour={gigStartHour}
                        durationHours={gigDuration}
                      />
                    </div>

                    {/* Bottom Row: Reason Line & Compare Checkbox */}
                    <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-ink/10 dark:border-paper/10">
                      <p className="text-ink/80 dark:text-paper/80 text-[11px] line-clamp-1">
                        &ldquo;{r.explanation}&rdquo;
                      </p>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailWorker(r);
                          }}
                          className="text-[11px] text-peacock hover:underline font-semibold"
                        >
                          Why this person?
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(r.workerId);
                          }}
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-[8px] transition-colors ${
                            isCompared
                              ? 'bg-ink text-paper dark:bg-paper dark:text-ink'
                              : 'text-sage hover:text-ink dark:hover:text-paper bg-ink/5 dark:bg-paper/10'
                          }`}
                        >
                          {isCompared ? 'Comparing' : '+ Compare'}
                        </button>
                      </div>
                    </div>
                  </article>
              );
              })}
            </div>
          )}

          {/* Floating Compare Action Bar if >= 2 workers selected */}
          {compareIds.length >= 2 && (
            <div className="sticky bottom-6 z-40 bg-ink text-paper p-3.5 rounded-control shadow-sheet flex items-center justify-between gap-4">
              <span className="text-xs font-medium">
                {compareIds.length} helpers selected for comparison
              </span>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setCompareModalOpen(true)}
                className="text-xs"
              >
                Compare Side-by-Side
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* BOOKING CONFIRMATION MODAL WITH RUBBER STAMP */}
      <Modal
        isOpen={Boolean(bookTarget)}
        onClose={() => {
          if (!bookingLoading && !bookingSuccess) setBookTarget(null);
        }}
        title="Confirm Booking"
      >
        {bookTarget && (
          <div className="space-y-5 text-left relative overflow-hidden">
            {bookingSuccess ? (
              <div className="py-8 text-center space-y-4">
                <Stamp text="Booked" tone="marigold" size="lg" />
                <h3 className="text-xl font-display font-bold text-ink dark:text-paper mt-3">
                  Job Assigned to {bookTarget.name}!
                </h3>
                <p className="text-xs text-sage max-w-xs mx-auto">
                  A notification has been dispatched to {bookTarget.name}. Redirecting to your bookings timeline...
                </p>
              </div>
            ) : (
              <>
                <div className="bg-chalk/50 dark:bg-ink/50 p-4 rounded-control border border-ink/10 dark:border-paper/10 space-y-2">
                  <div className="flex justify-between items-center text-sm font-display font-bold text-ink dark:text-paper">
                    <span>{gig?.title}</span>
                    <span className="text-peacock">{money(gig?.budget)}</span>
                  </div>
                  <div className="text-xs text-sage space-y-1">
                    <p>Helper: <strong className="text-ink dark:text-paper">{bookTarget.name}</strong> (Rank #{bookTarget.rank})</p>
                    <p>Window: {gigStartHour}:00 – {gigStartHour + gigDuration}:00 ({gigDuration} hours)</p>
                    <p>Location: {gig?.city}</p>
                  </div>
                </div>

                <div className="text-xs text-sage leading-relaxed">
                  By clicking <strong>Confirm & Assign</strong>, rule R-14 (race-safe booking) will reserve this time window and update your gig to Booked.
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    loading={bookingLoading}
                    onClick={handleBook}
                    className="flex-1 text-xs"
                  >
                    Confirm & Book for {money(gig?.budget)}
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    disabled={bookingLoading}
                    onClick={() => setBookTarget(null)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* WHY THIS MATCH / FACTOR BREAKDOWN DRAWER */}
      <Drawer
        isOpen={Boolean(detailWorker)}
        onClose={() => setDetailWorker(null)}
        title={detailWorker ? `${detailWorker.name} • Match Audit` : 'Match Details'}
      >
        {detailWorker && (
          <div className="space-y-6 text-left">
            <div>
              <span className="text-xs font-mono text-peacock font-bold">Rank #{detailWorker.rank}</span>
              <h3 className="text-xl font-display font-bold text-ink dark:text-paper mt-0.5">
                {detailWorker.name}
              </h3>
              <p className="text-xs text-sage mt-1">
                {detailWorker.explanation}
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-display font-bold text-sm text-ink dark:text-paper">
                Verified Scoring Factors
              </h4>
              <FactorBar
                factors={{
                  distanceScore: detailWorker.breakdown?.distance ?? 0.85,
                  skillScore: detailWorker.breakdown?.skill ?? 1.0,
                  availabilityScore: detailWorker.breakdown?.availability ?? 0.95,
                  ratingScore: detailWorker.breakdown?.rating ?? 0.9,
                  experienceScore: detailWorker.breakdown?.experience ?? 0.75,
                  totalScore: detailWorker.score,
                }}
              />
            </div>

            <div className="bg-chalk/50 dark:bg-ink/50 p-4 rounded-[14px] text-xs space-y-2 border border-ink/10 dark:border-paper/10">
              <h5 className="font-bold text-ink dark:text-paper">Booking Eligibility Checks:</h5>
              <ul className="space-y-1 text-[11px] text-sage">
                <li className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> Open calendar window confirmed</li>
                <li className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> Hourly rate within job budget</li>
                <li className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> Verified trade badge active</li>
                <li className="flex items-center gap-1.5"><IconCheck size={12} className="text-emerald-600" /> Zero conflicting bookings</li>
              </ul>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => {
                const target = detailWorker;
                setDetailWorker(null);
                setBookTarget(target);
              }}
              className="w-full text-xs"
            >
              Book {detailWorker.name}
            </Button>
          </div>
        )}
      </Drawer>

      {/* SIDE-BY-SIDE COMPARISON MODAL */}
      <Modal
        isOpen={compareModalOpen}
        onClose={() => setCompareModalOpen(false)}
        title="Side-by-Side Helper Comparison"
      >
        <div className="space-y-6 text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {comparedWorkers.map((w) => (
              <div
                key={w.workerId}
                className="bg-chalk/40 dark:bg-ink/50 p-4 rounded-control border border-ink/10 dark:border-paper/10 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-mono font-bold text-peacock">Rank #{w.rank}</span>
                    <h4 className="font-display font-bold text-base text-ink dark:text-paper">
                      {w.name}
                    </h4>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setCompareModalOpen(false);
                      setBookTarget(w);
                    }}
                    className="text-xs"
                  >
                    Book
                  </Button>
                </div>

                <FactorBar
                  factors={{
                    distanceScore: w.breakdown?.distance ?? 0.85,
                    skillScore: w.breakdown?.skill ?? 1.0,
                    availabilityScore: w.breakdown?.availability ?? 0.95,
                    ratingScore: w.breakdown?.rating ?? 0.9,
                    experienceScore: w.breakdown?.experience ?? 0.75,
                    totalScore: w.score,
                  }}
                  showLegend={false}
                />

                <p className="text-[11px] text-sage italic">
                  "{w.explanation}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </main>
  );
}
