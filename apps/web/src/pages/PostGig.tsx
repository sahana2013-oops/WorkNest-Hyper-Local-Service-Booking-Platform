import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { api } from '../api.js';
import { CATEGORIES, CITIES, SKILLS, money } from '../constants.js';
import {
  Button,
  Input,
  ErrorBox,
  Warnings,
  HourRuler,
  NoticeCard,
  Stamp,
  IconPin,
  IconClock,
  IconRupee,
  IconCheck,
  IconWarning,
} from '../components/ui';

const getInitialStartTime = () => {
  const d = new Date(Date.now() + 36e5 * 3);
  d.setMinutes(0, 0, 0);
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};

export default function PostGig() {
  const nav = useNavigate();
  const [step, setStep] = useState(0); // 0: What, 1: When, 2: Where, 3: Price

  // Form state
  const [f, setF] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0].name,
    requiredSkill: 'Plumbing',
    city: 'Bangalore',
    address: '',
    durationHours: 3,
    startHour: 15, // 3:00 PM
    startTime: getInitialStartTime(),
    urgency: 'Medium',
    budget: '',
  });

  const [coords, setCoords] = useState({
    lat: CITIES['Bangalore'][0],
    lng: CITIES['Bangalore'][1],
  });

  const [wage, setWage] = useState(null);
  const [wageLoading, setWageLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [warn, setWarn] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [postedSuccess, setPostedSuccess] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Map refs
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);

  // Sync startHour to startTime ISO
  const updateStartTimeFromHour = (startHour, duration) => {
    const today = new Date();
    const hours = Math.floor(startHour);
    const minutes = Math.round((startHour - hours) * 60);
    today.setHours(hours, minutes, 0, 0);
    // If the time is earlier than current time today, shift to tomorrow
    if (today.getTime() < Date.now()) {
      today.setDate(today.getDate() + 1);
    }
    const isoString = new Date(today - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    setF((prev) => ({
      ...prev,
      startHour,
      durationHours: duration,
      startTime: isoString,
    }));
  };

  // City change handler
  const handleCityChange = (newCity) => {
    if (CITIES[newCity]) {
      const [lat, lng] = CITIES[newCity];
      setF((prev) => ({ ...prev, city: newCity }));
      setCoords({ lat, lng });
      if (mapInstanceRef.current && markerRef.current) {
        mapInstanceRef.current.setView([lat, lng], 13);
        markerRef.current.setLatLng([lat, lng]);
        if (circleRef.current) circleRef.current.setLatLng([lat, lng]);
      }
    }
  };

  // Map initialization
  const initMap = (node) => {
    if (!node) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
        circleRef.current = null;
      }
      return;
    }

    if (!mapInstanceRef.current) {
      const map = L.map(node).setView([coords.lat, coords.lng], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      // Marker with Marigold Pin
      const pinIcon = L.divIcon({
        className: 'custom-notice-pin',
        html: `<div style="background-color: #F5A524; border: 2.5px solid #0F2F26; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(15,47,38,0.3); font-weight: bold; font-size: 13px; color: #0F2F26;">📍</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([coords.lat, coords.lng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      // Proximity search radius circle (15km)
      const circle = L.circle([coords.lat, coords.lng], {
        radius: 15000,
        color: '#0E6E78',
        fillColor: '#0E6E78',
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: '4, 4',
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const newCoords = {
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        };
        setCoords(newCoords);
        circle.setLatLng(pos);
      });

      map.on('click', (e) => {
        marker.setLatLng(e.latlng);
        circle.setLatLng(e.latlng);
        setCoords({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
      circleRef.current = circle;

      setTimeout(() => map.invalidateSize(), 300);
    }
  };

  // Pricing recommendation fetch with 2s timeout fallback
  useEffect(() => {
    setWageLoading(true);
    const timeoutId = setTimeout(() => {
      // Fallback if service exceeds 2s
      if (wageLoading) {
        setWage({ unavailable: true, message: 'No suggestion right now. You can still post.' });
        setWageLoading(false);
      }
    }, 2000);

    const debounceFetch = setTimeout(() => {
      api('/gigs/suggest-wage', {
        method: 'POST',
        body: {
          category: f.category,
          requiredSkill: f.requiredSkill,
          durationHours: Number(f.durationHours),
          startTime: new Date(f.startTime).toISOString(),
          urgency: f.urgency,
        },
      })
        .then((data) => {
          clearTimeout(timeoutId);
          setWage(data);
          setWageLoading(false);
          // Auto-fill budget if empty
          if (!f.budget && data?.suggestedWage) {
            setF((prev) => ({ ...prev, budget: data.suggestedWage }));
          }
        })
        .catch((x) => {
          clearTimeout(timeoutId);
          setWage({ unavailable: true, message: x.message || 'No suggestion right now. You can still post.' });
          setWageLoading(false);
        });
    }, 350);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(debounceFetch);
    };
  }, [f.category, f.requiredSkill, f.durationHours, f.startTime, f.urgency]);

  // Submit Handler
  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    setWarn([]);
    setSubmitting(true);

    try {
      const payload = {
        title: f.title,
        description: f.description || `Required ${f.requiredSkill} service for ${f.durationHours} hours.`,
        category: f.category,
        requiredSkill: f.requiredSkill,
        city: f.city,
        address: f.address || `${f.city} Neighbourhood`,
        durationHours: Number(f.durationHours),
        startTime: new Date(f.startTime).toISOString(),
        urgency: f.urgency,
        budget: f.budget ? Number(f.budget) : 600,
        location: coords,
      };

      const res = await api('/gigs', { method: 'POST', body: payload });

      setSubmitting(false);
      setPostedSuccess(true);
      toast.success('Gig posted! Stamped onto the board.');

      if (res.warnings && res.warnings.length) {
        setWarn(res.warnings);
      }

      // Stamp lands, then navigate to ranked shortlist
      setTimeout(() => {
        nav(`/gigs/${res.gig._id}/ranked`);
      }, 1200);
    } catch (x) {
      setErr(x);
      setSubmitting(false);
    }
  };

  // R-12 Warning check (> 30% deviation from suggested wage)
  const isR12Deviation =
    wage?.suggestedWage &&
    f.budget &&
    Math.abs(Number(f.budget) - wage.suggestedWage) / wage.suggestedWage > 0.3;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left transition-colors">
      <div className="mb-8 pb-6 border-b border-slate-200/80 dark:border-emerald-950">
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
          Post a Home Job in Under 60 Seconds
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1.5 max-w-xl">
          Define a 2.0 to 6.0 hour booking window with upfront city rates and instant verified local pro matching.
        </p>
      </div>

      <ErrorBox error={err} />
      <Warnings list={warn} />

      {/* Two Column Layout: Form Wizard (Left) + Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7-col): Form Container with 4 Steps */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 rounded-3xl p-6 sm:p-8 shadow-card">
          {/* Step Sequence Pills */}
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-emerald-950 text-xs font-bold">
            {[
              { idx: 0, label: '01. Task Details' },
              { idx: 1, label: '02. Duration & Time' },
              { idx: 2, label: '03. Location' },
              { idx: 3, label: '04. Fair Wage' },
            ].map((s) => (
              <button
                key={s.idx}
                type="button"
                onClick={() => setStep(s.idx)}
                className={`px-3 py-1.5 rounded-full transition-all ${
                  step === s.idx
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : step > s.idx
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-emerald-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-6">
            {/* STEP 1: WHAT */}
            {step === 0 && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <Input
                  label="What needs doing?"
                  placeholder="e.g. Fix kitchen sink pipe leak"
                  value={f.title}
                  onChange={(e) => setF({ ...f, title: e.target.value })}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-1">
                      Category
                    </label>
                    <select
                      value={f.category}
                      onChange={(e) => setF({ ...f, category: e.target.value })}
                      className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control px-3.5 py-2.5 text-sm text-ink dark:text-paper focus:border-marigold focus:ring-2 focus:ring-marigold/30"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-1">
                      Primary Skill Needed
                    </label>
                    <select
                      value={f.requiredSkill}
                      onChange={(e) => setF({ ...f, requiredSkill: e.target.value })}
                      className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control px-3.5 py-2.5 text-sm text-ink dark:text-paper focus:border-marigold focus:ring-2 focus:ring-marigold/30"
                    >
                      {SKILLS.map((sk) => (
                        <option key={sk} value={sk}>
                          {sk}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-1">
                    Job Details & Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide details (tools needed, specific issues, floor number)..."
                    value={f.description}
                    onChange={(e) => setF({ ...f, description: e.target.value })}
                    className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control px-3.5 py-2.5 text-sm text-ink dark:text-paper focus:border-marigold focus:ring-2 focus:ring-marigold/30"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    disabled={!f.title.trim()}
                    onClick={() => setStep(1)}
                  >
                    Next: When →
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: WHEN (THE HOUR RULER) */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="font-display font-bold text-base text-ink dark:text-paper mb-1">
                    Pick Time Window on the Hour Ruler
                  </h3>
                  <p className="text-xs text-sage mb-4">
                    Jobs run between 2 and 6 hours so pricing stays transparent. Drag the segment to pick your start hour and adjust the length.
                  </p>

                  <HourRuler
                    variant="picker"
                    startHour={f.startHour}
                    durationHours={f.durationHours}
                    onChange={(newStart, newDuration) => {
                      updateStartTimeFromHour(newStart, newDuration);
                    }}
                    urgency={f.urgency}
                    isPastHatched={true}
                    currentHour={new Date().getHours() + new Date().getMinutes() / 60}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-2">
                    Urgency Level
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'Low', desc: 'Flexible this week' },
                      { id: 'Medium', desc: 'Standard match' },
                      { id: 'High', desc: 'Urgent (<30m dispatch)' },
                    ].map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setF({ ...f, urgency: u.id })}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          f.urgency === u.id
                            ? u.id === 'High'
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 ring-2 ring-rose-500/20'
                              : 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/60 ring-2 ring-emerald-500/20'
                            : 'border-slate-200/80 dark:border-emerald-950 hover:border-emerald-500/50'
                        }`}
                      >
                        <span className={`block font-display font-bold text-sm ${u.id === 'High' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                          {u.id}
                        </span>
                        <span className="block text-[11px] text-slate-400">{u.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(0)}>
                    ← Back
                  </Button>
                  <Button type="button" variant="primary" onClick={() => setStep(2)}>
                    Next: Where →
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: WHERE */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink/80 dark:text-paper/80 mb-1">
                      City
                    </label>
                    <select
                      value={f.city}
                      onChange={(e) => handleCityChange(e.target.value)}
                      className="w-full bg-paper dark:bg-[#122B23] border border-ink/20 dark:border-paper/20 rounded-control px-3.5 py-2.5 text-sm text-ink dark:text-paper focus:border-marigold focus:ring-2 focus:ring-marigold/30"
                    >
                      {Object.keys(CITIES).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label="Street / Landmark Address"
                    placeholder="e.g. 100 Feet Road, Indiranagar"
                    value={f.address}
                    onChange={(e) => setF({ ...f, address: e.target.value })}
                  />
                </div>

                {/* Leaflet Draggable Map with Radius Circle */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-sage">
                    <span>Pinpoint exact neighbourhood location (click or drag pin):</span>
                    <span className="font-mono text-[11px] tabular-nums">
                      {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                    </span>
                  </div>
                  <div
                    ref={initMap}
                    className="w-full h-56 rounded-control border border-ink/20 dark:border-paper/20 overflow-hidden z-10"
                  />
                </div>

                <div className="flex justify-between pt-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                    ← Back
                  </Button>
                  <Button type="button" variant="primary" onClick={() => setStep(3)}>
                    Next: Price & Review →
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: PRICE & WAGE RECEIPT */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Algorithmic Wage Recommendation Card */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3 text-xs">
                  <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-800 pb-2">
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      Suggested City Rate
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-[8px]">
                      Fair Rate Check
                    </span>
                  </div>

                  {wageLoading ? (
                    <div className="py-4 text-center text-slate-500 dark:text-slate-300">
                      Checking city hourly rates...
                    </div>
                  ) : wage?.unavailable ? (
                    <div className="py-2 text-slate-500 dark:text-slate-300">
                      {wage.message}
                    </div>
                  ) : wage ? (
                    <div className="space-y-2 text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between">
                        <span>Base Skill Rate ({f.requiredSkill}):</span>
                        <span className="font-mono font-bold">₹ 220 / hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Duration Window ({f.durationHours}h):</span>
                        <span className="font-mono">{f.durationHours <= 2.5 ? '+10% (Short job)' : 'Standard'}</span>
                      </div>
                      {f.urgency === 'High' && (
                        <div className="flex justify-between text-rose-600 font-bold">
                          <span>Urgency Dispatch Multiplier:</span>
                          <span>+25%</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-slate-200/80 dark:border-emerald-950 font-extrabold text-sm text-[#0D2318] dark:text-[#F0FDF4]">
                        <span>Recommended Benchmark:</span>
                        <span className="font-mono text-base text-emerald-700 dark:text-emerald-400">{money(wage.suggestedWage)}</span>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* User's Budget Input */}
                <div className="space-y-2">
                  <Input
                    label="Your Fixed Budget (₹)"
                    type="number"
                    min={100}
                    placeholder={wage?.suggestedWage ? String(wage.suggestedWage) : '650'}
                    value={f.budget}
                    onChange={(e) => setF({ ...f, budget: e.target.value })}
                    required
                  />

                  {/* R-12 Warning Note if budget deviates > 30% */}
                  {isR12Deviation && (
                    <div className="flex items-center gap-2 p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 rounded text-xs text-amber-900 dark:text-amber-200">
                      <IconWarning size={16} className="text-amber-600 flex-shrink-0" />
                      <span>
                        <strong>R-12 Notice:</strong> Your budget is over 30% away from the recommended rate of {money(wage?.suggestedWage)}. Gigs with fair rates match 3x faster.
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between pt-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                    ← Back
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submitting}
                    disabled={postedSuccess}
                    className="text-sm font-black"
                  >
                    Publish Micro-Gig & Find Pros →
                  </Button>
                </div>
              </motion.div>
            )}
          </form>
        </section>

        {/* Right Column (5-col): Live Gig Card Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
            <span className="font-bold text-[#0D2318] dark:text-[#F0FDF4] uppercase tracking-wider text-[11px]">
              Live Card Preview
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Real-time render</span>
          </div>

          {/* The Live Gig Card */}
          <div className="relative">
            <NoticeCard
              gig={{
                _id: 'preview',
                title: f.title || 'Untitled Micro-Gig Notice',
                category: f.category,
                requiredSkill: f.requiredSkill,
                durationHours: f.durationHours,
                budget: f.budget ? Number(f.budget) : (wage?.suggestedWage || 600),
                city: `${f.address ? f.address + ', ' : ''}${f.city}`,
                urgency: f.urgency,
                distanceKm: 0.8,
                applicants: 0,
              }}
              role="customer"
            />

            {/* Verification Seal Animation on Successful Submission */}
            <AnimatePresence>
              {postedSuccess && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-[#0B1B13]/80 backdrop-blur-sm rounded-2xl z-40">
                  <Stamp text="Published" tone="peacock" size="lg" />
                </div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-4 bg-white dark:bg-[#0B1B13] rounded-[20px] border border-slate-200/80 dark:border-emerald-950 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 shadow-xs">
            <p className="font-bold text-[#0D2318] dark:text-[#F0FDF4]">Transparent Matching:</p>
            <p>Every nearby worker is ranked by neighborhood distance, verified trade skill, and customer reviews — with zero hidden ad boosts.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
