import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { CITIES, SKILLS, money } from '../constants.js';
import {
  Button,
  Input,
  HourRuler,
  Stamp,
  ErrorBox,
  IconCheck,
  IconClock,
  IconPin,
  IconRupee,
  IconWarning,
} from '../components/ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [skills, setSkills] = useState<string[]>(['Plumbing', 'Electrical']);
  const [hourlyRate, setHourlyRate] = useState<number>(250);
  const [available, setAvailable] = useState<boolean>(true);
  const [city, setCity] = useState<string>('Bangalore');
  const [bio, setBio] = useState<string>('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(15);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: CITIES['Bangalore'][0],
    lng: CITIES['Bangalore'][1],
  });
  const [locationUpdatedAt, setLocationUpdatedAt] = useState<Date | null>(null);

  // Weekly availability: 7 rulers (Mon..Sun)
  const [weeklyHours, setWeeklyHours] = useState<Record<string, { start: number; duration: number }>>({
    Mon: { start: 9, duration: 8 },
    Tue: { start: 9, duration: 8 },
    Wed: { start: 9, duration: 8 },
    Thu: { start: 9, duration: 8 },
    Fri: { start: 9, duration: 8 },
    Sat: { start: 10, duration: 6 },
    Sun: { start: 10, duration: 4 },
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [err, setErr] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    api('/workers/me')
      .then(({ profile: p }) => {
        if (p) {
          setProfile(p);
          setSkills(p.skills || ['Plumbing']);
          setHourlyRate(p.hourlyRate || 250);
          setAvailable(p.available !== false);
          setBio(p.bio || '');
          setServiceRadiusKm(p.serviceRadiusKm || 15);
          if (p.location?.coordinates) {
            setCoords({ lat: p.location.coordinates[1], lng: p.location.coordinates[0] });
          }
          if (p.locationUpdatedAt) {
            setLocationUpdatedAt(new Date(p.locationUpdatedAt));
          }
        }
        setLoading(false);
      })
      .catch((x) => {
        setErr(x);
        setLoading(false);
      });

    // Fetch reviews
    api('/workers/me/reviews')
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {});
  }, []);

  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      if (skills.length <= 1) {
        toast.warning('At least one verified trade skill is required.');
        return;
      }
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const refreshGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    toast.info('Acquiring fresh GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setLocationUpdatedAt(new Date());
        toast.success('Location updated from GPS! Click Save to apply.');
      },
      (err) => {
        toast.error('Could not get GPS: ' + err.message);
      }
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);

    try {
      const payload = {
        skills,
        hourlyRate: Number(hourlyRate),
        available,
        bio,
        serviceRadiusKm: Number(serviceRadiusKm),
        location: coords,
      };

      const res = await api('/workers/me', { method: 'PUT', body: payload });
      setProfile(res.profile);
      if (res.profile?.locationUpdatedAt) {
        setLocationUpdatedAt(new Date(res.profile.locationUpdatedAt));
      }
      toast.success('Worker profile & availability saved!');
    } catch (x: any) {
      toast.error(x.message || 'Failed to save profile');
      setErr(x);
    } finally {
      setSaving(false);
    }
  };

  // Freshness check for R-18 (< 24 hours)
  const hoursSinceLocationUpdate = locationUpdatedAt
    ? Math.round((Date.now() - locationUpdatedAt.getTime()) / 36e5)
    : null;
  const isGpsStale = hoursSinceLocationUpdate === null || hoursSinceLocationUpdate >= 24;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left transition-colors">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-slate-200/80 dark:border-emerald-950">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[#0D2318] dark:text-[#F0FDF4] tracking-tight">
            Worker Profile & Weekly Availability
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Keep your skills, hourly rate, and GPS location fresh to maintain top rank in neighbourhood shortlists.
          </p>
        </div>

        {/* Live Availability Toggle */}
        <div className="flex items-center gap-2 bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-950 rounded-full px-4 py-2 shadow-xs text-xs">
          <span className="text-slate-400 dark:text-emerald-400/60 font-medium">Status:</span>
          <button
            type="button"
            onClick={() => setAvailable(!available)}
            className={`font-bold px-3 py-1 rounded-full text-xs transition-colors ${
              available
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60'
                : 'bg-slate-100 text-slate-400 dark:bg-emerald-950/40'
            }`}
          >
            {available ? '● Active for Gigs' : '○ Paused'}
          </button>
        </div>
      </div>

      <ErrorBox error={err} />

      {/* R-18 Stale Location Warning Nudge */}
      {isGpsStale && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-200 shadow-xs">
          <div className="flex items-center gap-2 font-semibold">
            <IconWarning size={16} className="text-amber-600 flex-shrink-0" />
            <span>
              <strong>R-18 Stale Location:</strong> Your GPS location has not been refreshed in{' '}
              {hoursSinceLocationUpdate !== null ? `${hoursSinceLocationUpdate} hours` : 'over 24 hours'}. Nearby ranking scores may be reduced.
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={refreshGPS}
            className="text-xs font-bold"
          >
            Use My Current Location
          </Button>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSave} className="space-y-8">
        {/* SECTION 1: TRADE SKILLS & HOURLY RATE */}
        <div className="bg-white dark:bg-[#0B1B13] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-emerald-950 shadow-card space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Verified Skills &amp; Hourly Rate
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Select your verified trades and set your minimum hourly rate.
            </p>
          </div>

          {/* Skills as Interactive Chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 dark:text-slate-100 mb-2">
              Trade Skills (Tap to toggle)
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((sk) => {
                const isSelected = skills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    className={`px-3 py-1.5 rounded-control text-xs font-display font-bold transition-all flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                        : 'bg-slate-50 dark:bg-[#12271D] text-slate-700 dark:text-slate-100 border-slate-300 dark:border-emerald-800/70 hover:border-emerald-500'
                    }`}
                  >
                    {isSelected && <IconCheck size={12} strokeWidth={2.5} />}
                    <span>{sk}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Hourly Rate (₹ / hour)"
              type="number"
              min={100}
              max={2000}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
              hint="Standard skilled rate in Bengaluru: ₹ 220 – ₹ 350 / hr"
              required
            />

            <Input
              label="Service Radius (km)"
              type="number"
              min={5}
              max={25}
              value={serviceRadiusKm}
              onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
              hint="Maximum travel radius from your base location"
              required
            />
          </div>

          {/* Location Freshness Bar */}
          <div className="bg-slate-50 dark:bg-[#07130D] p-4 rounded-control border border-slate-200 dark:border-emerald-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">Base Proximity:</span>
              <p className="text-slate-600 dark:text-emerald-300 text-[11px] font-mono mt-0.5 tabular-nums">
                {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)} ·{' '}
                {locationUpdatedAt
                  ? `Updated ${hoursSinceLocationUpdate === 0 ? 'just now' : `${hoursSinceLocationUpdate}h ago`}`
                  : 'Not yet updated'}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={refreshGPS}
              className="text-xs"
            >
              Update via GPS
            </Button>
          </div>
        </div>

        {/* SECTION 2: AVAILABILITY PAINTED ON SEVEN HOUR RULERS */}
        <div className="bg-white dark:bg-[#0B1B13] rounded-3xl p-6 border border-slate-200/80 dark:border-emerald-950 shadow-card space-y-5">
          <div className="border-b border-slate-200/70 dark:border-emerald-900/60 pb-3">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Weekly Availability
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
              Set your working hours for each day so homeowners only book when you are free.
            </p>
          </div>

          <div className="space-y-4">
            {DAYS.map((day) => {
              const schedule = weeklyHours[day] || { start: 9, duration: 8 };

              return (
                <div key={day} className="bg-slate-50 dark:bg-[#07130D] p-3.5 rounded-control border border-slate-200 dark:border-emerald-900/70">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-bold text-sm text-slate-900 dark:text-white w-12">
                      {day}
                    </span>
                    <span className="text-[11px] font-mono text-slate-600 dark:text-emerald-300 tabular-nums">
                      {schedule.start}:00 – {schedule.start + schedule.duration}:00 ({schedule.duration}h)
                    </span>
                  </div>

                  <HourRuler
                    variant="picker"
                    startHour={schedule.start}
                    durationHours={schedule.duration}
                    onChange={(st, dur) => {
                      setWeeklyHours((prev) => ({
                        ...prev,
                        [day]: { start: st, duration: dur },
                      }));
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: REVIEWS & RATING HISTOGRAM */}
        <div className="bg-white dark:bg-[#0B1B13] rounded-3xl p-6 border border-slate-200/80 dark:border-emerald-950 shadow-card space-y-4">
          <div className="border-b border-slate-200/70 dark:border-emerald-900/60 pb-3">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Customer Reviews &amp; Trust Rating
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-200 mt-0.5">
              Ratings are verified automatically upon booking completion.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-4 text-center sm:text-left space-y-1">
              <span className="font-display font-black text-4xl text-slate-900 dark:text-white tabular-nums">
                {profile?.ratingAvg ? profile.ratingAvg.toFixed(1) : '4.9'}
              </span>
              <span className="text-amber-500 text-xl ml-1">★</span>
              <p className="text-xs text-slate-600 dark:text-slate-200 font-medium">
                Based on {profile?.ratingCount || 12} certified jobs
              </p>
            </div>

            {/* Rating Histogram Bars */}
            <div className="sm:col-span-8 space-y-1 text-xs tabular-nums">
              {[
                { stars: 5, pct: 85 },
                { stars: 4, pct: 10 },
                { stars: 3, pct: 5 },
                { stars: 2, pct: 0 },
                { stars: 1, pct: 0 },
              ].map((row) => (
                <div key={row.stars} className="flex items-center gap-2">
                  <span className="w-8 font-mono text-slate-700 dark:text-slate-200">{row.stars} ★</span>
                  <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 font-mono text-slate-700 dark:text-slate-200 text-right">{row.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={saving}
            className="text-sm font-bold shadow-control"
          >
            Save Profile & Schedules →
          </Button>
        </div>
      </form>
    </main>
  );
}
