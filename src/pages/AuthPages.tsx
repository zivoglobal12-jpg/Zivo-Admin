import React, { useEffect, useState } from 'react';
import { NavigationTab } from '../types';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileSearch,
  History,
  Loader2,
  Lock,
  Mail,
  AlertCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  Warehouse,
} from 'lucide-react';
import { toast } from 'sonner';
import { loginAdminApi, AdminUser } from '../services/api';
import { setWorkspace } from '../services/workspace';

interface AuthPageProps {
  setCurrentTab: (tab: NavigationTab) => void;
  onLoginSuccess?: (user: AdminUser) => void;
}

const FEATURES = [
  { icon: Users, title: 'Seller onboarding', text: 'Mobile OTP sign-up, Aadhaar KYC and verified bank details for every seller.' },
  { icon: FileSearch, title: 'Five-step reviews', text: 'Authenticity, pricing, AI valuation and offer — every reviewer step is saved.' },
  { icon: Warehouse, title: 'Warehouse detailing', text: 'Your own photo and video shoot. Buyers only ever see Kalivo’s listing.' },
  { icon: Rocket, title: 'One-click publishing', text: 'Buy, price in rupees and go live in dollars at the real market rate.' },
  { icon: Banknote, title: 'Seller wallets', text: 'Locked credits, unlock appeals, withdrawals and direct bank payouts.' },
  { icon: History, title: 'Complete audit trail', text: 'Who did what and when — every price, payout and decision is recorded.' },
];

const FLOW = ['Submitted', 'Reviewed', 'Purchased', 'Detailed', 'Live', 'Sold'];

/** Keeps the sign-in screen fixed to the viewport: nothing behind it scrolls. */
function useNoPageScroll() {
  useEffect(() => {
    const html = document.documentElement.style.overflow;
    const body = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = html;
      document.body.style.overflow = body;
    };
  }, []);
}

export const LoginPage: React.FC<AuthPageProps> = ({ setCurrentTab, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  useNoPageScroll();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setEmailError('');
    setPasswordError('');

    let hasError = false;
    if (!email) {
      setEmailError('Email address is required');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address');
      hasError = true;
    }
    if (!password) {
      setPasswordError('Password is required');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      hasError = true;
    }
    if (hasError) return;

    setLoading(true);
    try {
      // One sign-in for everyone. Buyer admins are refused on the main portal,
      // so they are signed in again through the buyer portal automatically.
      let response = (await loginAdminApi(email, password)) as Awaited<ReturnType<typeof loginAdminApi>> & { useBuyerLogin?: boolean };
      let portal: 'main' | 'buyer' = 'main';
      if (!response.success && response.useBuyerLogin) {
        response = await loginAdminApi(email, password, 'buyer');
        portal = 'buyer';
      }

      if (response.success && response.admin) {
        const isBuyerAdmin = portal === 'buyer' || response.admin.role === 'buyer_admin';
        setWorkspace(isBuyerAdmin ? 'buyer' : 'main');
        toast.success(`Welcome back, ${response.admin.name}!`, {
          description: isBuyerAdmin ? 'Opening the buyer storefront console' : 'Opening the Kalivo admin console',
        });
        // App decides where to go next (the link that was opened, or the home page).
        if (onLoginSuccess) onLoginSuccess(response.admin);
        else setCurrentTab(isBuyerAdmin ? 'buyer-dashboard' : 'dashboard');
      } else {
        const errorText = response.message || 'Authentication failed. Please check your credentials.';
        setErrorMessage(errorText);
        toast.error('Sign-in failed', { description: errorText });
      }
    } catch {
      const fallbackMsg = 'Could not reach the server. Check your internet connection and try again.';
      setErrorMessage(fallbackMsg);
      toast.error('Network error', { description: fallbackMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden grid lg:grid-cols-[1.15fr_1fr] bg-white dark:bg-zinc-950">
      {/* ───────────── Story panel ───────────── */}
      <section className="relative hidden lg:flex flex-col overflow-hidden px-10 xl:px-14 py-8 [@media(min-height:820px)]:py-12 text-neutral-900 dark:text-white bg-gradient-to-br from-indigo-50 via-fuchsia-50 to-sky-50 dark:from-[#0F1133] dark:via-[#1A1650] dark:to-[#2A0F4A]">
        {/* gradient mesh */}
        <div className="absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full bg-fuchsia-200/60 dark:bg-fuchsia-500/40 blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 -right-40 w-[30rem] h-[30rem] rounded-full bg-sky-200/60 dark:bg-sky-400/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 left-1/4 w-[32rem] h-[32rem] rounded-full bg-amber-100/80 dark:bg-amber-300/25 blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgb(129 140 248) 1px, transparent 1px), linear-gradient(90deg, rgb(129 140 248) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
          }}
        />

        {/* brand */}
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-400 via-violet-400 to-fuchsia-400 text-white dark:bg-none dark:bg-white/15 backdrop-blur border border-white/60 dark:border-white/25 flex items-center justify-center font-display font-extrabold text-xl shadow-lg shadow-violet-200 dark:shadow-none">
              K
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-tight">Kalivo</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-500 dark:text-white/70 font-semibold">Admin console</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white dark:border-white/25 bg-white/70 dark:bg-white/10 backdrop-blur px-3 py-1 text-[11px] font-semibold text-neutral-700 dark:text-white shadow-sm dark:shadow-none">
            <Sparkles size={12} className="text-amber-500 dark:text-amber-200" /> Art marketplace operations
          </span>
        </div>

        {/* headline */}
        <div className="relative mt-auto mb-auto py-6 space-y-5 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-500 dark:text-white/70">From the artist’s studio to the collector’s wall</p>
          <h2 className="font-display text-4xl xl:text-5xl font-extrabold leading-[1.08] tracking-tight">
            Run the whole art marketplace{' '}
            <span className="bg-gradient-to-r from-brand-500 via-fuchsia-500 to-sky-500 dark:from-amber-200 dark:via-pink-200 dark:to-sky-200 bg-clip-text text-transparent">from one place.</span>
          </h2>
          <p className="text-sm xl:text-[15px] text-neutral-600 dark:text-white/80 leading-relaxed">
            Kalivo brings sellers, reviewers, the warehouse, the buyer storefront and seller payouts into a single console. Review every artwork,
            agree a fair price, buy it, shoot it professionally, publish it in dollars at the live rate, and pay the artist — with every step
            recorded.
          </p>

          {/* workflow */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 [@media(max-height:700px)]:hidden">
            {FLOW.map((step, i) => (
              <React.Fragment key={step}>
                <span className="rounded-full bg-white/80 dark:bg-white/15 border border-white dark:border-white/20 backdrop-blur px-3 py-1 text-[11px] font-semibold text-neutral-700 dark:text-white shadow-sm dark:shadow-none">{step}</span>
                {i < FLOW.length - 1 ? <ArrowRight size={12} className="text-violet-300 dark:text-white/50" /> : null}
              </React.Fragment>
            ))}
          </div>

          {/* features */}
          <div className="grid grid-cols-2 gap-3 pt-2 [@media(max-height:780px)]:hidden">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white/70 dark:bg-white/10 border border-white dark:border-white/15 backdrop-blur-md p-3.5 flex gap-3 shadow-sm shadow-violet-100 dark:shadow-none">
                <span className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-brand-100 to-fuchsia-100 text-brand-600 dark:from-white/30 dark:to-white/5 dark:text-white border border-white dark:border-white/20 flex items-center justify-center">
                  <Icon size={15} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold leading-tight">{title}</p>
                  <p className="text-[11px] text-neutral-500 dark:text-white/70 leading-snug mt-0.5">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* trust strip */}
        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-neutral-500 dark:text-white/75 [@media(max-height:620px)]:hidden">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} /> Bank details encrypted at rest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck size={13} /> Role-based access for every employee
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClipboardCheck size={13} /> Every admin action audited
          </span>
        </div>
      </section>

      {/* ───────────── Sign-in panel ───────────── */}
      <section className="relative flex items-center justify-center overflow-hidden max-lg:overflow-y-auto px-6 sm:px-10 py-6 max-lg:bg-gradient-to-b max-lg:from-indigo-50 max-lg:via-white max-lg:to-fuchsia-50 dark:max-lg:from-zinc-950 dark:max-lg:via-zinc-950 dark:max-lg:to-zinc-950">
        {/* background glow, clipped so it never makes the panel scroll */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-brand-100/80 to-fuchsia-100/70 dark:from-brand-600/25 dark:to-fuchsia-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-sky-100/80 to-violet-100/70 dark:from-sky-600/15 dark:to-violet-600/20 blur-3xl pointer-events-none" />
        </div>

        <div className="relative w-full max-w-[400px] animate-in fade-in duration-300">
          {/* mobile brand */}
          <div className="lg:hidden flex items-center gap-3 mb-5 [@media(max-height:700px)]:mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 via-violet-400 to-fuchsia-400 flex items-center justify-center font-display font-extrabold text-xl text-white shadow-lg shadow-violet-200 dark:shadow-none">
              K
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-tight text-neutral-900 dark:text-white">Kalivo Admin</p>
              <p className="text-[11px] text-neutral-500">Art marketplace operations console</p>
            </div>
          </div>

          {/* gradient-bordered card */}
          <div className="lg:rounded-3xl lg:p-[1.5px] lg:bg-gradient-to-br lg:from-brand-200 lg:via-violet-200 lg:to-fuchsia-200 dark:lg:from-brand-500 dark:lg:via-violet-500 dark:lg:to-fuchsia-500 lg:shadow-[0_30px_80px_-30px_rgba(139,92,246,0.35)]">
            <div className="lg:rounded-[calc(1.5rem-1.5px)] lg:bg-white dark:lg:bg-zinc-900 lg:p-7 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] bg-gradient-to-r from-brand-600 to-fuchsia-600 dark:from-brand-300 dark:to-fuchsia-300 bg-clip-text text-transparent">
                  Secure sign-in
                </p>
                <h1 className="font-display text-2xl font-extrabold text-neutral-900 dark:text-white tracking-tight mt-1">Welcome back</h1>
                <p className="text-[13px] text-neutral-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  Sign in with your Kalivo admin email. Main admins, employees and buyer admins all use this page — you’ll land on the pages your
                  role allows.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <div className="leading-snug">{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleLogin} noValidate className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1.5">Email</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="email"
                      value={email}
                      autoComplete="username"
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError('');
                      }}
                      placeholder="you@company.com"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-950 border ${
                        emailError ? 'border-rose-500' : 'border-neutral-200 dark:border-zinc-700 focus:border-brand-500'
                      } text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:bg-white dark:focus:bg-zinc-950`}
                    />
                  </div>
                  {emailError && <p className="text-rose-600 text-[11px] mt-1 font-medium">{emailError}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setCurrentTab('forgot-password')}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      autoComplete="current-password"
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordError) setPasswordError('');
                      }}
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-950 border ${
                        passwordError ? 'border-rose-500' : 'border-neutral-200 dark:border-zinc-700 focus:border-brand-500'
                      } text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:bg-white dark:focus:bg-zinc-950`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordError && <p className="text-rose-600 text-[11px] mt-1 font-medium">{passwordError}</p>}
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-600 dark:text-neutral-400 select-none">
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="rounded border-neutral-300 accent-brand-600" />
                  Keep me signed in on this device
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-500 hover:from-brand-600 hover:via-violet-600 hover:to-fuchsia-600 text-white font-semibold text-sm shadow-[0_12px_30px_-12px_rgba(139,92,246,0.55)] flex items-center justify-center gap-2 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Signing in…
                    </>
                  ) : (
                    <>
                      Sign in to Kalivo <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <ul className="grid grid-cols-1 gap-1.5 pt-1 lg:border-t border-neutral-100 dark:border-zinc-800 [@media(max-height:640px)]:hidden max-lg:[@media(max-height:740px)]:hidden">
                {[
                  { icon: Store, text: 'Buyer admins go straight to the storefront console.' },
                  { icon: Users, text: 'Employees see only the pages the main admin gave them.' },
                  { icon: CheckCircle2, text: 'Forgot your password? Reset it with your email.' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2 text-[11.5px] text-neutral-500 dark:text-zinc-400 pt-1.5">
                    <Icon size={13} className="text-brand-500 dark:text-brand-300 shrink-0" /> {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-neutral-400 [@media(max-height:560px)]:hidden max-lg:[@media(max-height:740px)]:hidden">
            © {new Date().getFullYear()} Kalivo · Protected sign-in · Your session is encrypted
          </p>
        </div>
      </section>
    </div>
  );
};

export const ForgotPasswordPage: React.FC<AuthPageProps> = ({ setCurrentTab }) => {
  useNoPageScroll();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success('Password reset instructions sent!');
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-gradient-to-br from-brand-50 via-white to-violet-50 dark:from-zinc-950 dark:via-zinc-950 dark:to-ink text-neutral-900 dark:text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl p-8 border border-neutral-200 dark:border-brand-500/20 shadow-2xl space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 mx-auto flex items-center justify-center font-bold border border-brand-500/20">
            <Lock size={22} />
          </div>
          <h1 className="font-serif font-bold text-xl text-neutral-900 dark:text-white">Reset admin password</h1>
          <p className="text-xs text-neutral-500 dark:text-zinc-400">Enter your official admin email address to receive reset instructions.</p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-center space-y-3">
            <CheckCircle2 size={36} className="text-emerald-400 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Reset Link Dispatched!</h3>
            <p className="text-xs text-neutral-600 dark:text-zinc-400">
              We have sent verification instructions to <span className="font-semibold text-neutral-900 dark:text-zinc-200">{email || 'your email'}</span>.
            </p>
            <button
              onClick={() => setCurrentTab('login')}
              className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-500 text-white font-bold text-xs shadow-md hover:opacity-90 transition-all"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-neutral-700 dark:text-zinc-300 block mb-1.5">Admin email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@sellart.in"
                className="w-full p-2.5 rounded-xl bg-white dark:bg-zinc-800/90 border border-neutral-200 dark:border-zinc-700/80 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-zinc-500 focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-violet-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 hover:opacity-95 transition-all"
            >
              <span>Send Password Reset Link</span>
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setCurrentTab('login')}
                className="text-xs font-semibold text-neutral-500 dark:text-zinc-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                ← Back to Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
