import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';
import { northlineApiFetch } from '../lib/northlineApi';

interface StaffAccessBoundaryProps {
  checking: boolean;
  authenticated: boolean;
  onAuthenticated: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export const StaffAccessBoundary: React.FC<StaffAccessBoundaryProps> = ({
  checking,
  authenticated,
  onAuthenticated,
  onSignOut,
  children,
}) => {
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await northlineApiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { authenticated?: boolean; error?: string };
      if (!response.ok || !data.authenticated) {
        throw new Error(data.error || 'Sign-in was not accepted.');
      }
      setPassword('');
      onAuthenticated();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to sign in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-[45vh] flex items-center justify-center text-sm text-slate-300">
        <Loader2 className="w-4 h-4 mr-2 animate-spin text-cyan-400" /> Checking staff session…
      </div>
    );
  }

  if (authenticated) {
    return (
      <div className="space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#081226]/70 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-[55vh] flex items-center justify-center px-4 py-10">
      <AnimatePresence mode="wait">
        <motion.section
          key="staff-login"
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-cyan-300/20 bg-[#071225]/88 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:p-9"
        >
          <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">Northline staff</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Operations access</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Sign in to open customer records, dispatch tools, and operating controls.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <label htmlFor="staff-password" className="block text-xs font-semibold text-slate-200">
                Staff password
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="staff-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-white/15 bg-[#020817]/85 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/10"
                  placeholder="Enter your staff password"
                />
              </div>
              {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
              <button
                type="submit"
                disabled={isSubmitting || password.length < 12}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0047FF] px-5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(0,71,255,0.26)] transition-all hover:bg-[#195EFF] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                {isSubmitting ? 'Signing in…' : 'Sign in securely'}
              </button>
            </form>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
};
