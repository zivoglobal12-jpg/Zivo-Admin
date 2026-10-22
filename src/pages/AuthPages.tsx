import React, { useState } from 'react';
import { NavigationTab } from '../types';
import { Sparkles, Mail, Lock, ArrowRight, ShieldCheck, CheckCircle2, Eye, EyeOff, Server, AlertCircle, Loader2, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { loginAdminApi, AdminUser } from '../services/api';
import { setWorkspace } from '../services/workspace';

interface AuthPageProps {
  setCurrentTab: (tab: NavigationTab) => void;
  onLoginSuccess?: (user: AdminUser) => void;
}

export const LoginPage: React.FC<AuthPageProps> = ({ setCurrentTab, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');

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
      setEmailError('Please enter a valid email format');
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
      const response = await loginAdminApi(email, password);

      if (response.success && response.admin) {
        setWorkspace('main');
        toast.success(`Welcome back, ${response.admin.name}!`, {
          description: `Authenticated as ${response.admin.role} (${response.admin.department || 'Operations'})`,
        });
        // App decides where to go next (the link that was opened, or the dashboard).
        if (onLoginSuccess) onLoginSuccess(response.admin);
        else setCurrentTab('dashboard');
      } else {
        const errorText = response.message || 'Authentication failed. Please check credentials.';
        setErrorMessage(errorText);
        toast.error('Login Failed', { description: errorText });
      }
    } catch (err: any) {
      const fallbackMsg = 'Server connection error. Ensure Node backend is running on http://localhost:5000.';
      setErrorMessage(fallbackMsg);
      toast.error('Network Error', { description: fallbackMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-zinc-950">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-50 via-white to-violet-50 dark:from-ink dark:via-ink dark:to-ink border-r border-ink-line p-12 text-neutral-900 dark:text-white">
        <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-brand-400/25 dark:bg-brand-600/30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[24rem] h-[24rem] rounded-full bg-violet-300/30 dark:bg-violet-600/20 blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(rgb(99 102 241) 1px, transparent 1px), linear-gradient(90deg, rgb(99 102 241) 1px, transparent 1px)', backgroundSize: '44px 44px' }}
        />

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center font-display font-extrabold text-xl text-white shadow-premium">K</div>
          <div>
            <p className="font-display font-bold text-lg leading-tight">Kalivo</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink-muted font-semibold">Admin console</p>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight">
            Run the whole art marketplace from one place.
          </h2>
          <p className="text-sm text-ink-text leading-relaxed">
            Review seller artworks, buy and price them, publish to the store, and pay sellers — with every step recorded.
          </p>
          <ul className="space-y-3">
            {[
              'Seller KYC, pickups and physical inspection',
              'Warehouse detailing and one-click publishing',
              'Seller wallets, unlock appeals and payouts',
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm text-neutral-700 dark:text-white/90">
                <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={14} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-muted flex items-center gap-2">
          <ShieldCheck size={14} /> Every admin action is recorded in the audit log.
        </p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-surface-light lg:bg-white dark:bg-zinc-950 lg:dark:bg-zinc-950">
        <div className="w-full max-w-sm space-y-7 animate-in fade-in duration-300">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center font-display font-extrabold text-xl text-white shadow-premium">K</div>
            <p className="font-display font-bold text-lg text-neutral-900 dark:text-white">Kalivo Admin</p>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">Sign in</h1>
            <p className="text-sm text-neutral-500 mt-1">Use your admin email and password.</p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="text-rose-500 shrink-0 mt-0.5" />
              <div className="leading-snug">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-4">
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
                  required
                  placeholder="you@company.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border ${
                    emailError ? 'border-rose-500' : 'border-neutral-200 dark:border-zinc-700 focus:border-brand-500'
                  } text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none shadow-sm`}
                />
              </div>
              {emailError && <p className="text-rose-600 text-[11px] mt-1 font-medium">{emailError}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Password</label>
                <button type="button" onClick={() => setCurrentTab('forgot-password')} className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200">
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
                  required
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl bg-white dark:bg-zinc-900 border ${
                    passwordError ? 'border-rose-500' : 'border-neutral-200 dark:border-zinc-700 focus:border-brand-500'
                  } text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none shadow-sm`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordError && <p className="text-rose-600 text-[11px] mt-1 font-medium">{passwordError}</p>}
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-600 dark:text-neutral-400 select-none">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="rounded border-neutral-300 accent-brand-600" />
              Keep me signed in
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gold-gradient-bg text-white font-semibold text-sm shadow-premium flex items-center justify-center gap-2 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="relative text-center">
            <div className="absolute inset-x-0 top-1/2 h-px bg-neutral-200 dark:bg-zinc-800" />
            <span className="relative bg-surface-light lg:bg-white dark:bg-zinc-950 lg:dark:bg-zinc-950 px-3 text-[11px] uppercase tracking-wider text-neutral-400 font-semibold">or</span>
          </div>

          <button
            type="button"
            onClick={() => setCurrentTab('buyer-login')}
            className="w-full py-3 rounded-xl border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-neutral-700 dark:text-neutral-200 font-semibold text-sm flex items-center justify-center gap-2 hover:border-emerald-400 hover:text-emerald-700 transition-colors"
          >
            <ShoppingBag size={16} /> Buyer admin sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC<AuthPageProps> = ({ setCurrentTab }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success('Password reset instructions sent!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-violet-50 dark:from-zinc-950 dark:via-zinc-950 dark:to-ink text-neutral-900 dark:text-white flex items-center justify-center p-4 relative overflow-hidden">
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

/**
 * @route /buyer-login
 * Sign-in for Buyer Admins: sub-admins who manage only the buyer storefront.
 * The main admin may also sign in here to open the buyer workspace.
 */
export const BuyerLoginPage: React.FC<AuthPageProps> = ({ setCurrentTab, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage('Enter the email address of your Buyer Admin account.');
      return;
    }
    if (!password) {
      setErrorMessage('Enter your password.');
      return;
    }
    setLoading(true);
    try {
      const response = await loginAdminApi(email, password, 'buyer');
      if (response.success && response.admin) {
        setWorkspace('buyer');
        toast.success(`Welcome, ${response.admin.name}`, { description: 'Buyer storefront workspace' });
        onLoginSuccess?.(response.admin);
        setCurrentTab('buyer-dashboard');
      } else {
        setErrorMessage(response.message || 'Sign-in failed. Check your email and password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-ink dark:via-emerald-950 dark:to-ink flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-300/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-fuchsia-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-6 relative z-10 animate-in fade-in zoom-in duration-300">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-700 mx-auto flex items-center justify-center text-emerald-100 shadow-lg">
            <ShoppingBag size={28} />
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl text-emerald-800 dark:text-emerald-300">Buyer Admin</h1>
            <p className="text-xs text-zinc-500 mt-1 font-medium tracking-wide">
              Orders, returns, coupons and the Kalivo storefront
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
            <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
            <div className="leading-snug">{errorMessage}</div>
          </div>
        )}

        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="buyer.team@kalivo.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Signing in…
              </>
            ) : (
              <>
                Sign in to Buyer Admin <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
          <button
            type="button"
            onClick={() => setCurrentTab('login')}
            className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          >
            ← Main admin login
          </button>
          <p className="text-[10px] text-zinc-400">Buyer Admin accounts are created by the main admin.</p>
        </div>
      </div>
    </div>
  );
};
