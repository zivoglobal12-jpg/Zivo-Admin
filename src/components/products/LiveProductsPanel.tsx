import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Film, Images, RefreshCw, Search, Store } from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { SkeletonCardGrid } from '../common/Skeleton';
import { ErrorNotice, formatDateTime } from '../../pages/BuyerCommercePages';
import { LiveProduct, fetchLiveProductsApi } from '../../services/insightsApi';

/** Every artwork published to the buyer website, as buyers see it. */

const STATUS: Record<LiveProduct['status'], { text: string; tone: string }> = {
  active: { text: 'On sale', tone: 'bg-emerald-500/90 text-white' },
  reserved: { text: 'Reserved', tone: 'bg-amber-500/90 text-white' },
  sold: { text: 'Sold', tone: 'bg-neutral-900/90 text-white' },
};

const inr = (v: number) => `₹${Math.round(v || 0).toLocaleString('en-IN')}`;
const usd = (v: number | null) => (v === null ? '' : `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

export const LiveProductsPanel: React.FC = () => {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<LiveProduct['status'] | ''>('');
  const [rows, setRows] = useState<LiveProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchLiveProductsApi(query).then((res) => {
      if (res.success) setRows(res.data || []);
      else setError(res.message || 'Live products could not be loaded');
      setLoading(false);
    });
  }, [query]);
  useEffect(load, [load]);

  const shown = useMemo(() => (status ? rows.filter((r) => r.status === status) : rows), [rows, status]);
  const count = (s: LiveProduct['status']) => rows.filter((r) => r.status === s).length;
  const value = rows.filter((r) => r.status !== 'sold').reduce((n, r) => n + r.priceInr, 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {([
          ['', 'All published', rows.length],
          ['active', 'On sale', count('active')],
          ['reserved', 'Reserved', count('reserved')],
          ['sold', 'Sold', count('sold')],
        ] as const).map(([id, text, n]) => (
          <button
            key={id || 'all'}
            onClick={() => setStatus(id as any)}
            className={`text-left p-3 rounded-2xl border ${status === id ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-gold-500'}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{text}</p>
            <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{n}</p>
          </button>
        ))}
        <div className="p-3 rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Value on sale</p>
          <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{inr(value)}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or artist"
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:border-gold-500"
          />
        </div>
        <button
          onClick={load}
          className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold flex items-center gap-1.5 hover:border-gold-500"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {loading && !rows.length ? <SkeletonCardGrid count={8} /> : null}

      {shown.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {shown.map((p) => (
            <div key={p.id} className="rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="relative aspect-[4/5] bg-neutral-100 dark:bg-zinc-800">
                <SafeImage src={p.imageUrl} alt={p.title} fallbackType="artwork" className="w-full h-full object-cover" />
                <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-1 rounded-lg ${STATUS[p.status].tone}`}>{STATUS[p.status].text}</span>
                {p.detailed ? (
                  <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-1 rounded-lg bg-white/90 text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={11} /> Detailed
                  </span>
                ) : null}
              </div>
              <div className="p-3 space-y-1">
                <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">{p.title}</p>
                <p className="text-[11px] text-neutral-500 truncate">
                  {p.artistName} · {p.medium}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-bold text-neutral-900 dark:text-white">{inr(p.priceInr)}</span>
                  <span className="text-[11px] text-neutral-500">{usd(p.priceUsd)}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Eye size={11} /> {p.views}
                  </span>
                  <span className="flex items-center gap-1">
                    <Images size={11} /> {p.photos}
                  </span>
                  <span className="flex items-center gap-1">
                    <Film size={11} /> {p.videos}
                  </span>
                </div>
                <p className="text-[10px] text-neutral-400">
                  Live since {formatDateTime(p.publishedAt)}
                  {p.seller ? ` · seller ${p.seller.name}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : !loading ? (
        <div className="py-16 text-center text-neutral-500">
          <Store className="mx-auto mb-2 text-neutral-300" />
          <p className="text-sm">Nothing is live on the buyer website yet. Publish from Products.</p>
        </div>
      ) : null}
    </div>
  );
};
