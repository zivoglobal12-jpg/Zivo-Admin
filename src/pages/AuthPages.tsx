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
    } else if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
      setPasswordError('Password must contain at least one letter and one number');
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
        if (onLoginSuccess) {
          onLoginSuccess(response.admin);
        }
        setCurrentTab('dashboard');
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-white text-zinc-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Glow Elements */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-yellow-400/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-amber-200/50 shadow-2xl shadow-amber-900/5 space-y-6 relative z-10 animate-in fade-in zoom-in duration-300">

        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-300 mx-auto flex items-center justify-center text-zinc-900 font-bold font-serif text-3xl shadow-lg shadow-amber-500/20 transform hover:scale-105 transition-transform cursor-pointer">
            S
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl bg-gradient-to-r from-amber-700 via-amber-600 to-amber-900 bg-clip-text text-transparent">
              SELL Admin Portal
            </h1>
            <p className="text-xs text-zinc-500 mt-1 font-medium tracking-wide">
              Enterprise Physical Art Acquisition Management
            </p>
          </div>
        </div>



        {/* Error Alert Box */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
            <div className="leading-snug">{errorMessage}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Admin Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                required
                placeholder="admin@sellart.in"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border ${emailError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-zinc-200 focus:border-amber-500 focus:ring-amber-500'} text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 transition-all shadow-sm`}
              />
            </div>
            {emailError && <p className="text-red-500 text-[10px] mt-1 font-medium">{emailError}</p>}
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Admin Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                }}
                required
                placeholder="••••••••••••"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border ${passwordError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-zinc-200 focus:border-amber-500 focus:ring-amber-500'} text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 transition-all shadow-sm`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordError && <p className="text-red-500 text-[10px] mt-1 font-medium">{passwordError}</p>}
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-zinc-600 hover:text-zinc-900 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-zinc-300 text-amber-500 focus:ring-amber-500 bg-white"
              />
              <span>Remember session</span>
            </label>

            <button
              type="button"
              onClick={() => setCurrentTab('forgot-password')}
              className="font-medium text-amber-600 hover:text-amber-500 hover:underline transition-colors"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950 font-bold text-xs shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin text-zinc-950" />
                <span>Authenticating with Backend...</span>
              </>
            ) : (
              <>
                <span>Sign In to SELL Admin</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setCurrentTab('buyer-login')}
          className="w-full py-2.5 rounded-xl border border-[#4a1d3f]/30 text-[#4a1d3f] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#4a1d3f]/5 transition-colors"
        >
          <ShoppingBag size={15} /> Buyer Admin login
        </button>

        <div className="text-center pt-2 border-t border-zinc-200">
          <p className="text-[11px] text-zinc-500">
            Protected by SELL Art Acquisition Security Protocol • SSL Encrypted
          </p>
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
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="max-w-md w-full bg-zinc-900/90 backdrop-blur-xl rounded-3xl p-8 border border-amber-500/20 shadow-2xl space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 mx-auto flex items-center justify-center font-bold border border-amber-500/20">
            <Lock size={22} />
          </div>
          <h1 className="font-serif font-bold text-xl text-white">Reset Admin Password</h1>
          <p className="text-xs text-zinc-400">Enter your official admin email address to receive reset instructions.</p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-950/50 border border-emerald-800/50 text-center space-y-3">
            <CheckCircle2 size={36} className="text-emerald-400 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-300">Reset Link Dispatched!</h3>
            <p className="text-xs text-zinc-400">
              We have sent verification instructions to <span className="font-semibold text-zinc-200">{email || 'your email'}</span>.
            </p>
            <button
              onClick={() => setCurrentTab('login')}
              className="mt-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-zinc-950 font-bold text-xs shadow-md hover:opacity-90 transition-all"
            >
              Return to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Admin Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@sellart.in"
                className="w-full p-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-zinc-950 font-bold text-xs shadow-lg flex items-center justify-center gap-2 hover:opacity-95 transition-all"
            >
              <span>Send Password Reset Link</span>
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setCurrentTab('login')}
                className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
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
    <div className="min-h-screen bg-gradient-to-br from-[#2a1024] via-[#4a1d3f] to-[#1a0f17] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-amber-300/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-fuchsia-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl space-y-6 relative z-10 animate-in fade-in zoom-in duration-300">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[#4a1d3f] mx-auto flex items-center justify-center text-amber-200 shadow-lg">
            <ShoppingBag size={28} />
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl text-[#4a1d3f]">Buyer Admin</h1>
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
            <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="buyer.team@kalivo.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-zinc-200 focus:border-[#4a1d3f] focus:ring-1 focus:ring-[#4a1d3f] text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-zinc-200 focus:border-[#4a1d3f] focus:ring-1 focus:ring-[#4a1d3f] text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none"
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
            className="w-full py-3 rounded-xl bg-[#4a1d3f] hover:bg-[#36142e] text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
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

        <div className="text-center pt-2 border-t border-zinc-200 space-y-1">
          <button
            type="button"
            onClick={() => setCurrentTab('login')}
            className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-900"
          >
            ← Main admin login
          </button>
          <p className="text-[10px] text-zinc-400">Buyer Admin accounts are created by the main admin.</p>
        </div>
      </div>
    </div>
  );
};
