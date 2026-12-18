import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import {
  Button,
  Input,
  ErrorBox,
} from '../components/ui';
import {
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  UserCheck,
  Briefcase,
  User,
  KeyRound,
} from 'lucide-react';

export default function Auth() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'reset'>(
    sp.get('mode') === 'signup' ? 'signup' : 'login'
  );
  const [f, setF] = useState<any>({ role: sp.get('role') || 'Customer' });
  const [err, setErr] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const setField = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    try {
      if (mode === 'forgot') {
        const d = await api('/auth/forgot-password', { method: 'POST', body: { email: f.email } });
        if (d.debugToken) setResetToken(d.debugToken);
        toast.success(d.message || 'Reset link sent to your email.');
        setMode('reset');
        setLoading(false);
        return;
      }

      if (mode === 'reset') {
        const d = await api('/auth/reset-password', {
          method: 'POST',
          body: { token: resetToken, password: newPassword },
        });
        toast.success('Password reset! Please log in with your new password.');
        setMode('login');
        setLoading(false);
        return;
      }

      const endpoint = mode === 'signup' ? '/auth/register' : '/auth/login';
      const d = await api(endpoint, { method: 'POST', body: f });
      login(d);
      toast.success(`Welcome back, ${d.user.name.split(' ')[0]}!`);
      const requestedRedirect = sp.get('redirect');
      const roleHome =
        d.user.role === 'Admin'
          ? '/admin'
          : d.user.role === 'Worker'
          ? '/profile'
          : '/post';
      const allowRedirect =
        requestedRedirect &&
        requestedRedirect.startsWith('/') &&
        (!requestedRedirect.startsWith('/profile') || d.user.role === 'Worker') &&
        (!requestedRedirect.startsWith('/post') || d.user.role === 'Customer') &&
        (!requestedRedirect.startsWith('/admin') || d.user.role === 'Admin');
      nav(allowRedirect ? requestedRedirect : roleHome);
    } catch (x: any) {
      setErr(x);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string) => {
    setF({
      email,
      password: 'Demo@1234',
      role: email.startsWith('ravi') ? 'Worker' : email.startsWith('admin') ? 'Admin' : 'Customer',
    });
    setMode('login');
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-left transition-colors">
      <div className="grid grid-cols-1 lg:grid-cols-12 squircle-card overflow-hidden border border-slate-200/80 dark:border-emerald-950 shadow-elevated bg-white dark:bg-[#0B1B13]">
        {/* Left Column (5-col): Brand & Trust Banner */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0D2318] to-[#050E09] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden border-r border-emerald-950/60">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 squircle-icon overflow-hidden shadow-sm ring-1 ring-emerald-400/40 bg-white flex-shrink-0">
                <img
                  src="/brand/logo.png"
                  alt="WorkNest Official Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white">
                <span>Work</span>
                <span className="text-[#FBBF24]">Nest</span> India
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight leading-tight mb-3">
                Skilled local pros, booked in minutes.
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Connect with verified tradespeople across 8 Indian cities with fair upfront rates and protected escrow payouts.
              </p>
            </div>

            {/* Value Props */}
            <div className="space-y-3 pt-2 text-xs text-emerald-100/90">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>City-standard pricing with zero surge surprises</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Verified phone &amp; government ID check</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Instant confirmed time slots — zero double-bookings</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Access Pills */}
          <div className="relative z-10 pt-8 mt-6 border-t border-emerald-900/40">
            <span className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2.5">
              One-Tap Demo Credentials:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('customer@worknest.in')}
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors"
              >
                Customer Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('ravi@worknest.in')}
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors"
              >
                Worker Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@worknest.in')}
                className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (7-col): Form Container */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErr(null);
              }}
              className={`text-sm font-bold pb-1 transition-all ${
                mode === 'login'
                  ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErr(null);
              }}
              className={`text-sm font-bold pb-1 transition-all ${
                mode === 'signup'
                  ? 'text-emerald-700 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <ErrorBox error={err} />

          {/* Role Choice Pills (for signup) */}
          {mode === 'signup' && (
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                I want to:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setF({ ...f, role: 'Customer' })}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    f.role === 'Customer'
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-600 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                      : 'border-slate-200/80 dark:border-emerald-950 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs mb-0.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Hire a Pro</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-300">I have jobs to complete</div>
                </button>

                <button
                  type="button"
                  onClick={() => setF({ ...f, role: 'Worker' })}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    f.role === 'Worker'
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/60 border-emerald-600 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                      : 'border-slate-200/80 dark:border-emerald-950 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs mb-0.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Offer Services</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-300">I am an independent pro</div>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                label="Full Name"
                placeholder="Ramesh Patel"
                value={f.name || ''}
                onChange={setField('name')}
                required
              />
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="you@worknest.in"
              value={f.email || ''}
              onChange={setField('email')}
              required
            />

            {mode === 'signup' && (
              <Input
                label="Indian Mobile Number"
                placeholder="9876543210"
                value={f.phone || ''}
                onChange={setField('phone')}
                required
              />
            )}

            {mode !== 'forgot' && (
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={f.password || ''}
                onChange={setField('password')}
                required
              />
            )}

            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full text-xs font-bold mt-2"
            >
              {mode === 'login'
                ? 'Sign In to Account →'
                : mode === 'signup'
                ? 'Create Verified Account →'
                : 'Send Reset Instructions →'}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
