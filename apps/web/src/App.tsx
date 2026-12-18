import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { Toaster } from 'sonner';
import Header from './components/Header.jsx';
import Footer from './components/Footer';
import { useAuth } from './auth.jsx';
import Home from './pages/Home';
import Explore from './pages/Explore';
import GigDetail from './pages/GigDetail';
import PostGig from './pages/PostGig';
import Ranked from './pages/Ranked';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import HowItWorks from './pages/HowItWorks';
import TrustAndSafety from './pages/TrustAndSafety';
import Kit from './pages/Kit';
import NotFound from './pages/NotFound';
import CommandPalette from './components/CommandPalette';
import InteractiveBackground from './components/InteractiveBackground';
import { ScrollProvider } from './motion/ScrollProvider';

// FR-03: Role-gated route guard with explicit destination preservation & clear Role Switch view
const Guard = ({ roles, children }: { roles?: string[]; children: React.ReactNode }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const target = `${location.pathname}${location.search}`;
    const roleHint = roles?.length === 1 ? `&role=${encodeURIComponent(roles[0])}` : '';
    return <Navigate to={`/auth?redirect=${encodeURIComponent(target)}${roleHint}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const homeForRole =
      user.role === 'Worker' ? '/profile' : user.role === 'Admin' ? '/admin' : '/post';
    const homeLabel =
      user.role === 'Worker'
        ? 'Go to Pro Schedule'
        : user.role === 'Admin'
        ? 'Open Admin Console'
        : 'Open Post a Job';

    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="p-8 rounded-[28px] bg-white dark:bg-[#0B1B13] border border-slate-200/80 dark:border-emerald-900/70 shadow-elevated space-y-4">
          <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
            Role-Restricted Workspace
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
            This page is for {roles.join(' / ')} accounts
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
            You are currently signed in as <span className="font-bold text-slate-900 dark:text-white">{user.name}</span> ({user.role}).
            Customer, Worker, and Admin tools are separated so each role sees only its own workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={homeForRole}
              className="w-full sm:w-auto px-5 py-2.5 rounded-[14px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors"
            >
              {homeLabel}
            </Link>
            <Link
              to={`/auth?redirect=${encodeURIComponent(location.pathname)}${roles.length === 1 ? `&role=${encodeURIComponent(roles[0])}` : ''}`}
              className="w-full sm:w-auto px-5 py-2.5 rounded-[14px] bg-slate-100 dark:bg-emerald-950/70 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-emerald-800/70 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-emerald-900/70 transition-colors"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};

// Crisp vector-sharp page transition (no permanent transform compositor layer)
const pageTransition3D = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: 0.12,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50 pointer-events-none bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500 shadow-[0_0_12px_rgba(245,158,11,0.45)]"
    />
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageTransition3D}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1"
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/gigs" element={<Explore />} />
          <Route path="/explore" element={<Navigate to="/gigs" replace />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/trust" element={<TrustAndSafety />} />
          <Route path="/gigs/:id" element={<GigDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/signup" element={<Navigate to="/auth" replace />} />
          <Route path="/_kit" element={<Kit />} />
          <Route path="/_motion" element={<Kit />} />
          <Route
            path="/post"
            element={
              <Guard roles={['Customer']}>
                <PostGig />
              </Guard>
            }
          />
          <Route
            path="/gigs/:id/ranked"
            element={
              <Guard roles={['Customer']}>
                <Ranked />
              </Guard>
            }
          />
          <Route
            path="/bookings"
            element={
              <Guard roles={['Customer', 'Worker']}>
                <Bookings />
              </Guard>
            }
          />
          <Route
            path="/profile"
            element={
              <Guard roles={['Worker']}>
                <Profile />
              </Guard>
            }
          />
          <Route
            path="/admin"
            element={
              <Guard roles={['Admin']}>
                <Admin />
              </Guard>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ScrollProvider>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col overflow-x-clip bg-transparent text-[#0D2318] dark:text-[#F0FDF4] selection:bg-amber-500/25 selection:text-emerald-950 dark:selection:text-emerald-100 relative">
          <ScrollProgressBar />
          <InteractiveBackground />
          <Toaster richColors position="top-right" />
          <Header />
          <CommandPalette />
          <AnimatedRoutes />
          <Footer />
        </div>
      </MotionConfig>
    </ScrollProvider>
  );
}
