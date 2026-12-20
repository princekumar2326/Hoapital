import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

function evaluatePasswordStrength(pw: string) {
  const checks = {
    length: pw.length >= 8,
    letter: /[A-Za-z]/.test(pw),
    mixedCase: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  let score = 0;
  if (checks.length) score += 1;
  if (checks.mixedCase) score += 1;
  if (checks.number) score += 1;
  if (checks.symbol) score += 1;
  if (pw.length >= 12) score += 1;

  const clamped = Math.min(score, 4);
  const labels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;
  const barColors = [
    'bg-slate-200',
    'bg-red-500',
    'bg-amber-500',
    'bg-sky-500',
    'bg-emerald-600',
  ] as const;

  return {
    checks,
    score: clamped,
    label: pw.length === 0 ? '' : labels[clamped],
    barColor: barColors[clamped],
  };
}

export function AdminRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { authReady, isAdmin, isConfigured, needsInitialSetup, registerAdmin } = useSite();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [invitationToken, setInvitationToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [inviteFromUrl, setInviteFromUrl] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read ?invite= once into React state and strip it from the address bar so the token doesn't linger in history
  useEffect(() => {
    const paramToken = searchParams.get('invite');
    if (paramToken && paramToken.trim().length > 0) {
      setInvitationToken(paramToken.trim());
      setInviteFromUrl(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [searchParams]);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-slate-600 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#0D7C85]" />
        Checking registration authorization...
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!needsInitialSetup && invitationToken.trim().length < 20) {
      setError(
        'Public registration is disabled. Please enter a valid invitation token issued by an authorized administrator.'
      );
      return;
    }
    if (!strength.checks.length || !strength.checks.letter || !strength.checks.number) {
      setError('Password must be at least 8 characters long and include both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerAdmin({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        confirmPassword,
        invitationToken: needsInitialSetup ? '' : invitationToken,
      });

      navigate('/admin/login', {
        replace: true,
        state: { registeredMessage: result.message },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration denied. Only authorized initial setup or a valid invitation is accepted.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col">
      <SeoHead
        title="Create Admin Account | Solanki Hospital & Pre Medical Center"
        description="Restricted administrator account registration via one-time initial setup or authorized invitation."
      />

      {/* Top minimal bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 text-[#0B1F3A] font-bold text-sm">
          <BrandLogo size={32} />
          <span className="hidden sm:inline">Solanki Hospital &amp; Pre Medical Center</span>
        </Link>
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D7C85] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Login
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-[#0B1F3A] px-7 py-6 text-white">
              <div className="inline-flex items-center gap-2 text-[#5AD1D9] text-xs font-semibold tracking-wide uppercase mb-2">
                <ShieldCheck className="w-4 h-4" />
                {needsInitialSetup ? 'Initial Administrator Setup' : 'Invited Admin Registration'}
              </div>
              <h1 className="text-xl font-bold tracking-tight">Create Admin Account</h1>
              <p className="text-xs text-slate-300 mt-1">
                {needsInitialSetup
                  ? 'No administrator exists yet. Complete this one-time setup to create the primary administrator account.'
                  : 'Public registration is disabled. Use a single-use invitation issued by an authenticated administrator.'}
              </p>
            </div>

            <div className="p-7 space-y-5">
              {!isConfigured && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div>
                    <p className="font-semibold">Database connection not configured</p>
                    <p className="mt-0.5 text-amber-800">
                      Set the server-side <code className="font-mono">DATABASE_URL</code> secret for Neon PostgreSQL before registering.
                    </p>
                  </div>
                </div>
              )}

              {isConfigured && needsInitialSetup && (
                <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 flex items-start gap-2.5 text-xs text-teal-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0D7C85]" />
                  <span>
                    One-time initial setup is available. Once the first administrator account is created, this setup closes permanently.
                  </span>
                </div>
              )}

              {isConfigured && !needsInitialSetup && !inviteFromUrl && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    An administrator account already exists. Only visitors with a valid administrator invitation token can create a new admin account.
                  </span>
                </div>
              )}

              {isConfigured && !needsInitialSetup && inviteFromUrl && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  <span>
                    Invitation token detected. Enter the exact email address that was invited and choose a strong password.
                  </span>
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

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-fullname"
                    className="block text-xs font-semibold text-[#0B1F3A]"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-fullname"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. / Mr. / Ms. Full Name"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#0B1F3A]"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-email"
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

                {!needsInitialSetup && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-invite-token"
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      Administrator Invitation Token
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-invite-token"
                        type="password"
                        autoComplete="off"
                        required
                        value={invitationToken}
                        onChange={(e) => setInvitationToken(e.target.value)}
                        placeholder="Paste your single-use invitation token"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-[#0B1F3A]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {password.length > 0 && (
                    <div className="space-y-2 pt-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Password strength</span>
                        <span className="font-semibold text-[#0B1F3A]">{strength.label}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 h-1.5">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`rounded-full transition-colors ${
                              strength.score >= step ? strength.barColor : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-slate-600 pt-0.5">
                        {[
                          { ok: strength.checks.length, label: '8+ characters' },
                          { ok: strength.checks.number, label: 'Includes a number' },
                          { ok: strength.checks.mixedCase, label: 'Upper & lowercase' },
                          { ok: strength.checks.symbol, label: 'Special character' },
                        ].map((item) => (
                          <li
                            key={item.label}
                            className={`inline-flex items-center gap-1 ${
                              item.ok ? 'text-emerald-700 font-medium' : 'text-slate-400'
                            }`}
                          >
                            <Check className="w-3 h-3 shrink-0" />
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-confirm-password"
                    className="block text-xs font-semibold text-[#0B1F3A]"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D7C85]/25 focus:border-[#0D7C85]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F3A] p-1 cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {confirmPassword.length > 0 && confirmPassword !== password && (
                    <p className="text-[11px] text-red-600">Passwords do not match.</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1F3A] hover:bg-[#0D7C85] text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Create Account
                    </>
                  )}
                </button>
              </form>

              <div className="pt-2 border-t border-slate-100 text-center">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D7C85] hover:text-[#0B1F3A] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Login
                </Link>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] text-slate-500">
            Accounts are strictly administrator-only and protected with salted server-side password hashing.
          </p>
        </div>
      </main>
    </div>
  );
}
