import React from 'react';
import { ArrowLeft, Home, SearchX } from 'lucide-react';

/** Shown for any URL that is not an admin page, e.g. /dashboardxyz. */
export const NotFoundPage: React.FC<{ goHome: () => void; homeLabel?: string; fullScreen?: boolean }> = ({ goHome, homeLabel = 'Go to dashboard', fullScreen }) => (
  <div className={`flex items-center justify-center ${fullScreen ? 'min-h-screen bg-neutral-50 dark:bg-zinc-950 p-6' : 'py-16'}`}>
    <div className="max-w-md w-full text-center rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-10 space-y-4">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-gold-500/10 text-gold-600 flex items-center justify-center">
        <SearchX size={26} />
      </div>
      <h1 className="font-serif font-bold text-6xl text-gold-500">404</h1>
      <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Page not found</h2>
      <p className="text-xs text-neutral-500">
        There is no page at <span className="font-mono text-neutral-700 dark:text-neutral-300 break-all">{window.location.pathname}</span>. Check the address or go
        back.
      </p>
      <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
        <button
          onClick={() => window.history.back()}
          className="px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center justify-center gap-2 hover:border-gold-500"
        >
          <ArrowLeft size={14} /> Go back
        </button>
        <button onClick={goHome} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-2">
          <Home size={14} /> {homeLabel}
        </button>
      </div>
    </div>
  </div>
);
