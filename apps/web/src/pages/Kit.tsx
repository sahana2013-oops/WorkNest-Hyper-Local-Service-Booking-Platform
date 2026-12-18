import React, { useState } from 'react';
import {
  Button,
  Input,
  Badge,
  Modal,
  Drawer,
  Tabs,
  Stepper,
  Rating,
  Skeleton,
  ErrorBox,
  Warnings,
  Avatar,
  EmptyState,
  HourRuler,
  NoticeCard,
  DistanceRings,
  FactorBar,
  Stamp,
  IconHomeServices,
  IconTutoring,
  IconDelivery,
  IconTech,
  IconDesign,
  IconEvents,
  IconBusiness,
  IconPersonalHelp,
  IconRepair,
  IconMarketing,
  IconPin,
  IconClock,
  IconRupee,
  IconRank,
  IconCheck,
  IconWarning,
  IconBell,
} from '../components/ui';
import { useMotionPreferences } from '../motion/ScrollProvider';

export default function Kit() {
  const [activeTab, setActiveTab] = useState('signature');
  const [theme, setTheme] = useState('light');
  const [pickerStart, setPickerStart] = useState(17.5);
  const [pickerDuration, setPickerDuration] = useState(3);
  const [selectedRingWorker, setSelectedRingWorker] = useState('w1');
  const [ringRadius, setRingRadius] = useState(15);
  const [activeStamp, setActiveStamp] = useState('Booked');
  const [stampKey, setStampKey] = useState(0);
  const { reducedMotion, setReducedMotion } = useMotionPreferences();

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  };

  const sampleWorkers = [
    { id: 'w1', rank: 1, name: 'Ravi Kumar', distanceKm: 0.8, bearingDeg: 35, score: 0.88 },
    { id: 'w2', rank: 2, name: 'Meena S.', distanceKm: 2.4, bearingDeg: 120, score: 0.82 },
    { id: 'w3', rank: 3, name: 'Suresh P.', distanceKm: 4.1, bearingDeg: 210, score: 0.79 },
    { id: 'w4', rank: 4, name: 'Ananya D.', distanceKm: 8.5, bearingDeg: 290, score: 0.74 },
    { id: 'w5', rank: 5, name: 'Kiran B.', distanceKm: 14.2, bearingDeg: 80, score: 0.69 },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 py-12 transition-colors">
      {/* Top Banner & Theme Toggles */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-ink/15 dark:border-paper/15">
        <div>
          <span className="text-xs font-mono font-bold text-peacock uppercase tracking-wider">
            WorkNest Design System
          </span>
          <h1 className="text-4xl lg:text-5xl font-display font-black text-ink dark:text-paper tracking-tight mt-1">
            "The Notice Board" Component Kit
          </h1>
          <p className="text-sage max-w-xl mt-2 text-sm">
            Bespoke tactile micro-gig marketplace elements. Cool chalk canvas, paper notices, 24h Hour Ruler, distance rings, and explainable factor bars.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            onClick={toggleTheme}
            className="text-xs"
          >
            {theme === 'light' ? '🌙 Night Shift Dark' : '☀️ Cool Chalk Light'}
          </Button>

          <Button
            size="sm"
            variant={reducedMotion ? 'primary' : 'secondary'}
            onClick={() => setReducedMotion(!reducedMotion)}
            className="text-xs"
          >
            {reducedMotion ? 'Reduced Motion: ON' : 'Motion: FULL'}
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8">
        <Tabs
          tabs={[
            { id: 'signature', label: '1. Signature Instruments' },
            { id: 'tokens', label: '2. Design Tokens & Palette' },
            { id: 'icons', label: '3. Custom 24px Glyph Set' },
            { id: 'primitives', label: '4. Form & UI Primitives' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* TAB 1: SIGNATURE COMPONENTS */}
      {activeTab === 'signature' && (
        <div className="space-y-12">
          {/* 1. The Hour Ruler */}
          <section className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
            <div className="mb-4">
              <span className="text-xs font-mono text-peacock font-bold">Signature Instrument 4.1</span>
              <h2 className="text-2xl font-display font-bold text-ink dark:text-paper">
                The Hour Ruler
              </h2>
              <p className="text-xs text-sage mt-1">
                24-hour horizontal instrument. Snaps hard to 2–6h (R-04), hatches past hours (R-06), flags collision with busy slots (R-14), and displays R-22 urgency alert.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-ink/70 dark:text-paper/70 block mb-2">
                  A. Interactive Picker (Drag segment to move, drag right edge to adjust length 2–6h)
                </span>
                <HourRuler
                  variant="picker"
                  startHour={pickerStart}
                  durationHours={pickerDuration}
                  onChange={(start, dur) => {
                    setPickerStart(start);
                    setPickerDuration(dur);
                  }}
                  isPastHatched={true}
                  currentHour={12}
                  busyIntervals={[
                    { startHour: 14, endHour: 16.5, label: 'Booked on other gig' },
                  ]}
                  urgency="High"
                  isMoreThan24h={pickerStart > 20}
                />
              </div>

              <div>
                <span className="text-xs font-bold text-ink/70 dark:text-paper/70 block mb-2">
                  B. Mini Ruler (For Notice Cards & Lists)
                </span>
                <div className="max-w-md">
                  <HourRuler variant="mini" startHour={18} durationHours={3} />
                </div>
              </div>
            </div>
          </section>

          {/* 2. The Notice (Gig Card) */}
          <section className="bg-chalk dark:bg-ink-night p-6 rounded-sheet border border-ink/15 dark:border-paper/15">
            <div className="mb-4">
              <span className="text-xs font-mono text-peacock font-bold">Signature Component 4.2</span>
              <h2 className="text-2xl font-display font-bold text-ink dark:text-paper">
                The Pinned Notice
              </h2>
              <p className="text-xs text-sage mt-1">
                Paper slips with 4px radius, top-right cut notch, marigold pin, fold line at 62%, and 12° peeling tear-off tab.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* High Urgency Notice */}
              <NoticeCard
                gig={{
                  _id: 'g1',
                  title: 'Emergency: Burst kitchen pipe flood',
                  category: 'Home Services',
                  requiredSkill: 'Plumbing',
                  durationHours: 2,
                  startTime: new Date(Date.now() + 3600000 * 2).toISOString(),
                  budget: 1200,
                  city: 'Indiranagar, Bengaluru',
                  urgency: 'High',
                  distanceKm: 0.8,
                  applicants: 4,
                  fitReason: 'Matches your verified Plumbing badge',
                }}
                role="worker"
              />

              {/* Standard Open Notice */}
              <NoticeCard
                gig={{
                  _id: 'g2',
                  title: 'Maths revision tutoring for Class 10 board exam',
                  category: 'Education & Tutoring',
                  requiredSkill: 'Tutoring',
                  durationHours: 3,
                  startTime: new Date(Date.now() + 3600000 * 18).toISOString(),
                  budget: 900,
                  city: 'Koramangala, Bengaluru',
                  urgency: 'Medium',
                  distanceKm: 2.1,
                  applicants: 2,
                }}
                role="worker"
              />

              {/* Applied / Stamped Notice */}
              <NoticeCard
                gig={{
                  _id: 'g3',
                  title: 'Move double-bed sofa down two floors',
                  category: 'Home Services',
                  requiredSkill: 'Moving',
                  durationHours: 2,
                  startTime: new Date(Date.now() + 3600000 * 26).toISOString(),
                  budget: 650,
                  city: 'HSR Layout, Bengaluru',
                  urgency: 'Low',
                  distanceKm: 3.5,
                  applicants: 5,
                }}
                isApplied={true}
                role="worker"
              />
            </div>
          </section>

          {/* 3. Distance Rings & Factor Bar Side-by-Side */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Distance Rings */}
            <div>
              <div className="mb-4">
                <span className="text-xs font-mono text-peacock font-bold">Signature Component 4.3</span>
                <h3 className="text-xl font-display font-bold text-ink dark:text-paper">
                  Distance Rings
                </h3>
                <p className="text-xs text-sage mt-1">
                  Concentric radial zones (5, 10, 15, 25 km) plotting workers at actual bearings.
                </p>
              </div>

              <DistanceRings
                currentRadiusKm={ringRadius}
                onRadiusChange={setRingRadius}
                workers={sampleWorkers}
                selectedWorkerId={selectedRingWorker}
                onSelectWorker={setSelectedRingWorker}
              />
            </div>

            {/* Factor Bar & Rubber Stamps */}
            <div className="space-y-8">
              <div className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
                <div className="mb-4">
                  <span className="text-xs font-mono text-peacock font-bold">Signature Component 4.4</span>
                  <h3 className="text-xl font-display font-bold text-ink dark:text-paper">
                    Explainable Factor Bar
                  </h3>
                  <p className="text-xs text-sage mt-1">
                    5-segment proportional breakdown replacing opaque match scores.
                  </p>
                </div>

                <div className="space-y-5">
                  <FactorBar
                    factors={{
                      distanceScore: 0.95,
                      skillScore: 1.0,
                      availabilityScore: 0.9,
                      ratingScore: 0.96,
                      experienceScore: 0.8,
                      totalScore: 0.93,
                    }}
                    softRules={[
                      { ruleId: 'R-18', message: 'Worker location updated 2 hours ago' },
                    ]}
                  />

                  <FactorBar
                    factors={{
                      distanceScore: 0.65,
                      skillScore: 0.8,
                      availabilityScore: 0.85,
                      ratingScore: 0.9,
                      experienceScore: 0.5,
                      totalScore: 0.76,
                    }}
                    softRules={[
                      { ruleId: 'R-19', message: 'Worker has 2 completed jobs' },
                    ]}
                  />
                </div>
              </div>

              {/* Rubber Stamps */}
              <div className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
                <div className="mb-4">
                  <span className="text-xs font-mono text-peacock font-bold">Signature Component 4.4b</span>
                  <h3 className="text-xl font-display font-bold text-ink dark:text-paper">
                    The Rubber Stamp
                  </h3>
                  <p className="text-xs text-sage mt-1">
                    Impact squash confirmation stamps for state transitions.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 py-2">
                  <Stamp key={`s1-${stampKey}`} text="Booked" tone="marigold" size="md" />
                  <Stamp key={`s2-${stampKey}`} text="Paid" tone="completed" size="md" />
                  <Stamp key={`s3-${stampKey}`} text="Posted" tone="peacock" size="md" />
                  <Stamp key={`s4-${stampKey}`} text="Completed" tone="ink" size="md" />
                  <Stamp key={`s5-${stampKey}`} text="Rated" tone="marigold" size="md" />
                </div>

                <div className="mt-4 pt-3 border-t border-ink/10 dark:border-paper/10">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setStampKey((k) => k + 1)}
                  >
                    Replay Stamp Impacts 💥
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: TOKENS & PALETTE */}
      {activeTab === 'tokens' && (
        <div className="space-y-8">
          <section className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
            <h2 className="text-2xl font-display font-bold text-ink dark:text-paper mb-4">
              Palette & Radii Tokens
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: '--ink', hex: '#0F2F26', role: 'Deep text & dark surfaces' },
                { name: '--marigold', hex: '#F5A524', role: 'Action primary & pin head' },
                { name: '--peacock', hex: '#0E6E78', role: 'Links, info & selection' },
                { name: '--chalk', hex: '#E7EEE8', role: 'Cool pale green-grey canvas' },
                { name: '--paper', hex: '#FBFBF6', role: 'Notice surface & inputs' },
                { name: '--gulal', hex: '#D93F6A', role: 'High urgency & hard errors' },
                { name: '--sage', hex: '#8FA89B', role: 'Secondary text & ticks' },
                { name: '--ink-night', hex: '#0A1F19', role: 'Night shift background' },
              ].map((token) => (
                <div
                  key={token.name}
                  className="p-4 rounded-control border border-ink/10 dark:border-paper/10 flex flex-col justify-between"
                  style={{ backgroundColor: token.hex === '#FBFBF6' ? '#FFFFFF' : token.hex + '15' }}
                >
                  <div
                    className="w-full h-12 rounded-control mb-3 border border-black/10"
                    style={{ backgroundColor: token.hex }}
                  />
                  <div>
                    <span className="font-mono font-bold text-xs text-ink dark:text-paper">{token.name}</span>
                    <span className="block font-mono text-[11px] text-sage">{token.hex}</span>
                    <span className="text-[11px] text-ink/70 dark:text-paper/70 mt-1 block">{token.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CUSTOM 24PX ICONS */}
      {activeTab === 'icons' && (
        <div className="space-y-8">
          <section className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
            <div className="mb-4">
              <h2 className="text-2xl font-display font-bold text-ink dark:text-paper">
                Custom 24px Marker-Stroke Icon Set
              </h2>
              <p className="text-xs text-sage mt-1">
                Zero emojis in UI. Hand-crafted 1.75px consistent round-cap vector glyphs for all 10 gig categories + core UI functions.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {[
                { name: 'Home Services', Comp: IconHomeServices },
                { name: 'Education & Tutoring', Comp: IconTutoring },
                { name: 'Delivery & Logistics', Comp: IconDelivery },
                { name: 'Technology & IT', Comp: IconTech },
                { name: 'Design & Creative', Comp: IconDesign },
                { name: 'Events & Photo', Comp: IconEvents },
                { name: 'Business Help', Comp: IconBusiness },
                { name: 'Personal Help', Comp: IconPersonalHelp },
                { name: 'Repair & Fixes', Comp: IconRepair },
                { name: 'Marketing & SEO', Comp: IconMarketing },
                { name: 'Pin / Location', Comp: IconPin },
                { name: 'Hour / Clock', Comp: IconClock },
                { name: 'Rupee Currency', Comp: IconRupee },
                { name: 'Ranking Star', Comp: IconRank },
                { name: 'Verified Check', Comp: IconCheck },
                { name: 'Rule Warning', Comp: IconWarning },
                { name: 'Notification Bell', Comp: IconBell },
              ].map((item) => (
                <div
                  key={item.name}
                  className="p-4 bg-chalk/40 dark:bg-ink/50 border border-ink/10 dark:border-paper/10 rounded-control flex flex-col items-center text-center justify-center gap-2.5"
                >
                  <item.Comp size={28} className="text-peacock dark:text-marigold" strokeWidth={1.75} />
                  <span className="text-xs font-semibold text-ink dark:text-paper">{item.name}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: PRIMITIVES */}
      {activeTab === 'primitives' && (
        <div className="space-y-8">
          <section className="bg-paper dark:bg-[#122B23] p-6 rounded-sheet border border-ink/15 dark:border-paper/15 shadow-notice">
            <h2 className="text-2xl font-display font-bold text-ink dark:text-paper mb-4">
              Buttons & Form Inputs
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-display font-bold text-sm text-ink dark:text-paper">Buttons</h3>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary">Marigold Primary</Button>
                  <Button variant="secondary">Paper Secondary</Button>
                  <Button variant="ghost">Ghost Action</Button>
                  <Button variant="danger">Gulal Alert</Button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-display font-bold text-sm text-ink dark:text-paper">Form Slip Inputs</h3>
                <Input
                  label="What do you need done?"
                  placeholder="e.g. Fix leaking bathroom tap"
                  hint="Keep it specific and descriptive."
                />
                <Input
                  label="Budget (₹)"
                  placeholder="650"
                  error="Duration must be between 2 and 6 hours (R-04)"
                />
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
