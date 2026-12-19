import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  Sun,
  Moon,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ApiError } from '../services/api';
import { usePageMeta } from '../utils/seo';

export function LoginPage() {
  usePageMeta(
    'Sign In | SamleyGuardOs',
    'Sign in to your SamleyGuardOs Company, Supervisor, Guard, or Platform Admin portal.',
    { noIndex: true },
  );
  const { loginWithCredentials } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginWithCredentials(identifier, password);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'PASSWORD_SETUP_REQUIRED') {
        setError(
          'Your account is waiting for password setup. Please open the private invite link sent to you via SMS (or ask your company owner to share your invite link) to create your password first.',
        );
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-[#0D182D] text-slate-900 dark:text-slate-100">
      {/* Left Column: Brand & Portal Overview */}
      <section className="relative bg-[#0B1324] text-white flex flex-col justify-between px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12 xl:px-20 border-b lg:border-b-0 lg:border-r border-slate-800/80">
        {/* Top Row: Logo & Back Link */}
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10A878] rounded-xl">
            <BrandLogo lightText />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to website</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="lg:hidden p-2 rounded-lg border border-slate-700/80 text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center Editorial Copy */}
        <div className="my-6 lg:my-0 max-w-xl">
          <p className="text-xs font-semibold text-[#10A878] tracking-wide mb-2.5">
            Samley Technologies
          </p>
          <h1
            className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] text-white"
            style={{ textWrap: 'balance' }}
          >
            Sign in to SamleyGuardOs
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-300 max-w-md">
            Access your operations workspace to coordinate guard deployments, verify shift
            attendance, review occurrence books, and monitor site activity.
          </p>

          <dl className="hidden sm:block mt-8 pt-7 border-t border-slate-800 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3">
              <dt className="text-sm font-semibold text-white shrink-0 sm:w-44">
                Company Management
              </dt>
              <dd className="text-sm text-slate-400">
                Sites, rosters, clients, and billing.
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3">
              <dt className="text-sm font-semibold text-white shrink-0 sm:w-44">
                Field Supervisors
              </dt>
              <dd className="text-sm text-slate-400">
                Shift reviews, logs, and incidents.
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3">
              <dt className="text-sm font-semibold text-white shrink-0 sm:w-44">
                Security Guards
              </dt>
              <dd className="text-sm text-slate-400">
                Duty check-ins, reports, and alerts.
              </dd>
            </div>
          </dl>
        </div>

        {/* Bottom Legal Line */}
        <div className="hidden lg:flex items-center justify-between text-xs text-slate-500">
          <span>&copy; 2026 Samley Technologies</span>
          <span>Security Operations Platform</span>
        </div>
      </section>

      {/* Right Column: Sign-In Form */}
      <main className="relative flex flex-col justify-between bg-white dark:bg-[#0D182D] px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        {/* Top Utility Row (Desktop Theme Switch) */}
        <div className="hidden lg:flex items-center justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700/80 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>

        {/* Centered Form Area (flat on surface, no nested card box) */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-4">
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Account sign in
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Enter your work email or Employee ID and password.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300 leading-relaxed"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Work Email or Employee ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@company.com or GRD-1001"
                  className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:border-[#10A878] focus-visible:ring-2 focus-visible:ring-[#10A878]/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-10 pr-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1324] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:border-[#10A878] focus-visible:ring-2 focus-visible:ring-[#10A878]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#10A878] hover:bg-[#0E9369] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10A878] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0D182D]"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
            <p>
              New guard or supervisor? Open your private SMS invite link to create your password.
            </p>
            <p>
              New security company?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#10A878] hover:text-[#0E9369] hover:underline"
              >
                Register your company
              </Link>
            </p>
          </div>
        </div>

        {/* Mobile Footer */}
        <footer className="lg:hidden mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          &copy; 2026 Samley Technologies · SamleyGuardOs
        </footer>
        <div className="hidden lg:block h-4" aria-hidden="true" />
      </main>
    </div>
  );
}
