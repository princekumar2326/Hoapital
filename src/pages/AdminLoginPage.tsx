import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

type ViewMode = 'login' | 'forgot' | 'reset';

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authReady, isAdmin, isConfigured, signInWithEmail, resetPassword, confirmPasswordReset } =
    useSite();

  const stateMessage = (location.state as { registeredMessage?: string } | null)?.registeredMessage;

  const [mode, setMode] = useState<ViewMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(stateMessage ?? null);

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockUntil, setLockUntil] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!lockUntil) return;
    const tick = () => {
      const remaining = Math.ceil((lockUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockUntil(0);
        setSecondsLeft(0);
        setFailedAttempts(0);
      } else {
        setSecondsLeft(remaining);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [lockUntil]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-slate-600 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#0D7C85]" />
        Checking administrator session...
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const switchMode = (next: ViewMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (secondsLeft > 0) {
      setError(`Too many failed attempts. Please wait ${secondsLeft}s before trying again.`);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your password (minimum 6 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(trimmedEmail, password, rememberMe);
      setFailedAttempts(0);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockUntil(Date.now() + LOCKOUT_MS);
        setError('Too many failed sign-in attempts. Form temporarily locked for 30 seconds.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Please verify your email and password.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter the email address associated with your administrator account.');
      return;
    }

    setSubmitting(true);
    try {
      const msg = await resetPassword(trimmedEmail);
      setSuccess(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (resetToken.trim().length < 20) {
      setError('Please paste the complete reset token issued for your account.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const msg = await confirmPasswordReset(resetToken, newPassword);
      setSuccess(msg);
      setResetToken('');
      setNewPassword('');
      setConfirmNewPassword('');
      setMode('login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired reset token.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col">
      <SeoHead
        title="Admin Login | Solanki Hospital & Pre Medical Center"
        description="Restricted administrator sign-in portal for Solanki Hospital & Pre Medical Center, Agra."
      />

      {/* Top minimal bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 text-[#0B1F3A] font-bold text-sm">
          <BrandLogo size={32} />
          <span className="hidden sm:inline">Solanki Hospital &amp; Pre Medical Center</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D7C85] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Website
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          {/* Card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-[#0B1F3A] px-7 py-6 text-white">
              <div className="inline-flex items-center gap-2 text-[#5AD1D9] text-xs font-semibold tracking-wide uppercase mb-2">
                <ShieldCheck className="w-4 h-4" />
                Private Admin Portal
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                {mode === 'login' && 'Administrator Sign In'}
                {mode === 'forgot' && 'Forgot Password'}
                {mode === 'reset' && 'Set New Password'}
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                {mode === 'login' &&
                  'Authorized hospital administrators only. Sign in with your registered email and password.'}
                {mode === 'forgot' &&
                  'Enter your registered administrator email to request a password reset.'}
                {mode === 'reset' &&
                  'Paste the one-time reset token issued for your account and choose a strong password.'}
              </p>
            </div>

            <div className="p-7 space-y-5">
              {!isConfigured && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-semibold">Database connection not configured</p>
                    <p className="mt-0.5 text-amber-800">
                      Set the server-side <code className="font-mono">DATABASE_URL</code> secret for Neon PostgreSQL before signing in.
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-3 flex items-start gap-2.5 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 flex items-start gap-2.5 text-xs text-emerald-900"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              {mode === 'login' && (
                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@hospital-domain.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-[#0D7C85] focus:ring-[#0D7C85]"
                      />
                      Remember Me
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-[#0D7C85] hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || secondsLeft > 0}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1F3A] hover:bg-[#0D7C85] text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing in...
                      </>
                    ) : secondsLeft > 0 ? (
                      `Locked (${secondsLeft}s)`
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        Sign In Securely
                      </>
                    )}
                  </button>

                  <p className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
                    Don&apos;t have an account?{' '}
                    <Link
                      to="/admin/register"
                      className="font-semibold text-[#0D7C85] hover:text-[#0B1F3A] transition-colors"
                    >
                      Create Account
                    </Link>
                  </p>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={handleForgotPassword} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Administrator Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@hospital-domain.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1F3A] hover:bg-[#0D7C85] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Request Password Reset'
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="font-semibold text-[#0D7C85] hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Have a reset token?
                    </button>
                  </div>
                </form>
              )}

              {mode === 'reset' && (
                <form onSubmit={handleResetPassword} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="reset-token"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Reset Token
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-token"
                        type="text"
                        required
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        placeholder="Paste one-time reset token"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="new-password"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      New Password (8+ characters)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Create a strong new password"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="confirm-new-password"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="confirm-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1F3A] hover:bg-[#0D7C85] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Updating password...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="w-full text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-500">
            Access is restricted to pre-authorized administrators provisioned by the hospital owner.
          </p>
        </div>
      </main>
    </div>
  );
}
