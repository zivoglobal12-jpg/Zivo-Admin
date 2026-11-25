import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  Download,
  Eye,
  Gavel,
  ImageOff,
  MessageSquare,
  Package,
  Palette,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
  Warehouse,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { NavigationTab } from '../types';
import { SafeImage } from '../components/common/SafeImage';
import { ErrorNotice, formatDateTime } from './BuyerCommercePages';
import {
  AnalyticsData,
  AuditEntry,
  CounterOfferRow,
  DashboardData,
  NegotiationOutcome,
  NegotiationRow,
  OperationsData,
  fetchAnalyticsApi,
  fetchAuditLogsApi,
  fetchCounterOffersApi,
  fetchDashboardApi,
  fetchNegotiationsApi,
  fetchOperationsApi,
} from '../services/insightsApi';
import { useRoute } from '../services/router';
import { Skeleton, SkeletonDashboard, SkeletonList } from '../components/common/Skeleton';

/* ───────────────────────────── shared bits ───────────────────────────── */

const GOLD = '#4F46E5';
const PALETTE = ['#4F46E5', '#0EA5E9', '#10B981', '#8B5CF6', '#F43F5E', '#F59E0B', '#14B8A6', '#6366F1'];
const CARD = 'rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft';
const BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-1.5 disabled:opacity-50';
const INPUT =
  'px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:border-gold-500';
const TOOLTIP = { backgroundColor: '#0F172A', borderRadius: 12, border: '1px solid #1E293B', color: '#FFF', fontSize: 12 };

const inr = (v: number | null | undefined) => (v === null || v === undefined ? '—' : `₹${Math.round(Number(v) || 0).toLocaleString('en-IN')}`);
const usd = (v: number | null | undefined) =>
  v === null || v === undefined ? '—' : `$${(Number(v) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const label = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function timeAgo(value?: string | null) {
  if (!value) return '—';
  const s = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return formatDateTime(value);
}

/** Load once and on demand; keeps the last good data on refresh. */
function useLoad<T>(fn: () => Promise<{ success: boolean; data?: T; message?: string }>, deps: React.DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fn().then((res) => {
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Could not load the data');
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(load, [load]);
  return { data, error, loading, load };
}

const Header: React.FC<{ title: string; subtitle: string; children?: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
    <div>
      <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-xs text-neutral-500 mt-1 max-w-2xl">{subtitle}</p>
    </div>
    {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
  </div>
);

const Stat: React.FC<{ icon: React.ElementType; label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: string; onClick?: () => void }> = ({
  icon: Icon,
  label: text,
  value,
  hint,
  tone = 'text-gold-600 bg-gold-500/10',
  onClick,
}) => (
  <button onClick={onClick} disabled={!onClick} className={`${CARD} p-4 text-left ${onClick ? 'hover:border-gold-500 transition-colors' : 'cursor-default'}`}>
    <div className="flex items-center justify-between">
      <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{text}</p>
      <span className={`p-1.5 rounded-lg ${tone}`}>
        <Icon size={15} />
      </span>
    </div>
    <p className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white">{value}</p>
    {hint ? <p className="text-[11px] text-neutral-500 mt-0.5">{hint}</p> : null}
  </button>
);

const Card: React.FC<{ title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }> = ({ title, aside, className = '', children }) => (
  <section className={`${CARD} p-5 space-y-4 ${className}`}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-bold font-serif text-neutral-900 dark:text-white">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

const Empty: React.FC<{ text: string }> = ({ text }) => <p className="py-8 text-center text-xs text-neutral-400">{text}</p>;

const Thumb: React.FC<{ src?: string; size?: string }> = ({ src, size = 'w-10 h-10' }) =>
  src ? (
    <SafeImage src={src} alt="" className={`${size} rounded-lg object-cover shrink-0`} />
  ) : (
    <div className={`${size} rounded-lg bg-neutral-100 dark:bg-zinc-800 flex items-center justify-center text-neutral-400 shrink-0`}>
      <ImageOff size={14} />
    </div>
  );


/* Audit action → readable text */
const ACTION_TEXT: Record<string, string> = {
  published: 'Published to buyer storefront',
  unpublished: 'Removed from storefront',
  purchased: 'Marked as purchased',
  storefront_price: 'Changed selling price',
  detailing_saved: 'Saved warehouse detailing',
  appeal_approved: 'Approved unlock appeal',
  appeal_rejected: 'Rejected unlock appeal',
};
const actionText = (a: AuditEntry) => ACTION_TEXT[a.action] || label(a.action);

const ActivityList: React.FC<{ rows: AuditEntry[] }> = ({ rows }) =>
  rows.length ? (
    <ol className="space-y-3">
      {rows.map((l) => (
        <li key={l.id} className="flex gap-3">
          <span className="mt-1 w-2 h-2 rounded-full bg-gold-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-neutral-900 dark:text-white">
              {actionText(l)}
              {l.toStatus ? <span className="text-neutral-500 font-normal"> → {label(l.toStatus)}</span> : null}
            </p>
            <p className="text-[11px] text-neutral-500 truncate">
              {l.entityType} · {l.actorName} · {timeAgo(l.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <Empty text="No activity recorded yet." />
  );

type Nav = { setCurrentTab: (tab: NavigationTab) => void };

const DASH_STATS = 4;

/* ───────────────────────────── Dashboard ───────────────────────────── */

export const DashboardPage: React.FC<Nav & { onSelectArtwork?: (a: any) => void }> = ({ setCurrentTab }) => {
  const { data: d, error, loading, load } = useLoad<DashboardData>(fetchDashboardApi, []);
  const go = (tab: string) => () => setCurrentTab(tab as NavigationTab);

  return (
    <div className="space-y-6">
      <Header title="Dashboard" subtitle="Live figures from sellers, reviewers, the warehouse, the buyer store and seller wallets.">
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {!d ? (
        loading ? <SkeletonDashboard stats={DASH_STATS} /> : null
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat icon={Users} label="Sellers" value={d.stats.sellers} hint={`${d.stats.sellersNewThisMonth} new this month · ${d.stats.kycPending} KYC pending`} onClick={go('sellers')} />
            <Stat icon={ShieldCheck} label="Reviewers" value={d.stats.reviewers} hint={`${d.stats.reviewersActive} active`} tone="text-sky-600 bg-sky-500/10" onClick={go('reviewers')} />
            <Stat icon={Palette} label="Artworks" value={d.stats.artworksTotal} hint={`${d.stats.inReview} in review · ${d.stats.live} live · ${d.stats.sold} sold`} tone="text-violet-600 bg-violet-500/10" onClick={go('products')} />
            <Stat icon={ShoppingBag} label="Buyer revenue" value={usd(d.stats.revenueUsd)} hint={`${d.stats.ordersPaid} paid orders · ${d.stats.buyers} buyers`} tone="text-emerald-600 bg-emerald-500/10" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat icon={Wallet} label="Seller wallets · locked" value={inr(d.stats.wallet.locked)} hint="Waiting for unlock" tone="text-amber-600 bg-amber-500/10" onClick={go('payments-dashboard')} />
            <Stat icon={Wallet} label="Seller wallets · available" value={inr(d.stats.wallet.available)} hint="Sellers can withdraw" tone="text-emerald-600 bg-emerald-500/10" />
            <Stat icon={BadgeIndianRupee} label="Withdrawals to pay" value={d.stats.openWithdrawals} hint={inr(d.stats.openWithdrawalsInr)} tone="text-rose-600 bg-rose-500/10" onClick={go('withdrawal-requests')} />
            <Stat icon={CheckCircle2} label="Paid to sellers" value={inr(d.stats.wallet.withdrawn)} hint="All time" tone="text-sky-600 bg-sky-500/10" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Last 6 months" className="lg:col-span-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={d.trend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" stroke="#888" fontSize={11} />
                    <YAxis stroke="#888" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="sellers" name="New sellers" fill={GOLD} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="artworks" name="Artworks submitted" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title="Needs your action">
              <ul className="space-y-1.5">
                {d.actions.map((a) => (
                  <li key={a.id}>
                    <button onClick={go(a.tab)} className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-neutral-50 dark:hover:bg-zinc-800 text-left">
                      <span className="text-xs text-neutral-700 dark:text-neutral-300">{a.label}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${a.count ? 'bg-gold-500/15 text-gold-700' : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-400'}`}>{a.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Artwork pipeline">
              <div className="space-y-2.5">
                {d.pipeline.map((p, i) => {
                  const max = Math.max(...d.pipeline.map((x) => x.count), 1);
                  return (
                    <div key={p.stage}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-neutral-600 dark:text-neutral-300">{p.stage}</span>
                        <b className="text-neutral-900 dark:text-white">{p.count}</b>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(p.count / max) * 100}%`, background: PALETTE[i % PALETTE.length] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card title="Latest artworks" aside={<button onClick={go('artwork-table')} className="text-[11px] font-bold text-gold-600">All</button>}>
              {d.recentArtworks.length ? (
                <ul className="space-y-3">
                  {d.recentArtworks.map((a) => (
                    <li key={a.id} className="flex items-center gap-3">
                      <Thumb src={a.imageUrl} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">{a.title}</p>
                        <p className="text-[11px] text-neutral-500 truncate">
                          {a.seller || '—'} · {label(a.stage)} · {timeAgo(a.createdAt)}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">{inr(a.priceInr)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No artworks yet." />
              )}
            </Card>
            <Card title="Recent activity" aside={<button onClick={go('audit-log')} className="text-[11px] font-bold text-gold-600">Audit logs</button>}>
              <ActivityList rows={d.recentActivity} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

/* ───────────────────────────── Operations ───────────────────────────── */

const STAGE_TEXT: Record<string, string> = {
  in_review: 'In review',
  ready: 'Ready to buy',
  purchased: 'Purchased',
  live: 'Live',
  reserved: 'Reserved',
  sold: 'Sold',
  rejected: 'Rejected',
};

export const OperationsDashboardPage: React.FC<Nav & { onSelectArtwork?: (a: any) => void }> = ({ setCurrentTab }) => {
  const { data: d, error, loading, load } = useLoad<OperationsData>(fetchOperationsApi, []);
  const go = (tab: string) => () => setCurrentTab(tab as NavigationTab);

  return (
    <div className="space-y-6">
      <Header title="Operations" subtitle="Where every artwork is right now: review, pickup, inspection, warehouse detailing and seller payouts.">
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {!d ? (
        loading ? <SkeletonDashboard stats={DASH_STATS} /> : null
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {d.stages.map((s) => (
              <button key={s.stage} onClick={go(s.stage === 'in_review' ? 'reviews-dashboard' : 'products')} className={`${CARD} p-3 text-left hover:border-gold-500`}>
                <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{STAGE_TEXT[s.stage] || s.stage}</p>
                <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{s.count}</p>
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Pickups in progress" aside={<button onClick={go('delivery-management')} className="text-[11px] font-bold text-gold-600">Delivery</button>} className="lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                {Object.entries(d.delivery.byStatus).map(([s, n]) => (
                  <span key={s} className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-neutral-300">
                    {label(s)}: <b>{n}</b>
                  </span>
                ))}
              </div>
              {d.delivery.open.length ? (
                <ul className="divide-y divide-neutral-100 dark:divide-zinc-800">
                  {d.delivery.open.map((t) => (
                    <li key={t.id} className="py-2.5 flex items-center gap-3">
                      <Thumb src={t.artwork?.imageUrl} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate text-neutral-900 dark:text-white">{t.artwork?.title || '—'}</p>
                        <p className="text-[11px] text-neutral-500">
                          {t.taskNumber} · {t.seller?.name} {t.seller?.city ? `(${t.seller.city})` : ''}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700">{label(t.status)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No pickups in progress." />
              )}
            </Card>
            <Card title="Physical inspection" aside={<button onClick={go('product-verification')} className="text-[11px] font-bold text-gold-600">Open</button>}>
              {Object.keys(d.inspections).length ? (
                <ul className="space-y-2">
                  {Object.entries(d.inspections).map(([s, n]) => (
                    <li key={s} className="flex justify-between text-xs">
                      <span className="text-neutral-600 dark:text-neutral-300">{label(s)}</span>
                      <b>{n}</b>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No inspections yet." />
              )}
              <div className="pt-3 border-t border-neutral-100 dark:border-zinc-800">
                <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400 mb-2">Seller withdrawals</p>
                {Object.keys(d.withdrawals).length ? (
                  <ul className="space-y-1.5">
                    {Object.entries(d.withdrawals).map(([s, v]) => (
                      <li key={s} className="flex justify-between text-xs">
                        <span className="text-neutral-600 dark:text-neutral-300">{label(s)}</span>
                        <span>
                          <b>{v.count}</b> · {inr(v.amountInr)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-neutral-400">None yet.</p>
                )}
              </div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Warehouse · waiting for detailing" aside={<Warehouse size={16} className="text-gold-600" />}>
              {d.warehouse.length ? (
                <ul className="space-y-3">
                  {d.warehouse.map((a) => (
                    <li key={a.id}>
                      <button onClick={go('products')} className="w-full flex items-center gap-3 text-left">
                        <Thumb src={a.imageUrl} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate text-neutral-900 dark:text-white">{a.title}</p>
                          <p className="text-[11px] text-neutral-500">
                            {a.detailingComplete ? 'Detailing complete' : `${a.missing} detailing item(s) missing`} · {a.priced ? 'priced' : 'no price'}
                          </p>
                        </div>
                        <ArrowRight size={14} className="text-neutral-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="Nothing waiting in the warehouse." />
              )}
            </Card>
            <Card title="New artworks without a reviewer" aside={<button onClick={go('artwork-table')} className="text-[11px] font-bold text-gold-600">Assign</button>}>
              {d.unassigned.length ? (
                <ul className="space-y-3">
                  {d.unassigned.map((a) => (
                    <li key={a.id} className="flex items-center gap-3">
                      <Thumb src={a.imageUrl} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate text-neutral-900 dark:text-white">{a.title}</p>
                        <p className="text-[11px] text-neutral-500">
                          {a.seller} {a.city ? `· ${a.city}` : ''} · {timeAgo(a.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="Every new artwork has a reviewer." />
              )}
            </Card>
            <Card title="Stuck in review > 3 days" aside={<AlertTriangle size={16} className="text-amber-500" />}>
              {d.stuck.length ? (
                <ul className="space-y-3">
                  {d.stuck.map((a) => (
                    <li key={a.id} className="flex items-center gap-3">
                      <Thumb src={a.imageUrl} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate text-neutral-900 dark:text-white">{a.title}</p>
                        <p className="text-[11px] text-neutral-500">
                          {label(a.status)} · {a.reviewer || 'no reviewer'} · last change {timeAgo(a.updatedAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="Nothing is stuck." />
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

/* ───────────────────────────── Analytics ───────────────────────────── */

function downloadCsv(name: string, rows: Record<string, any>[]) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const Donut: React.FC<{ data: { name: string; value: number }[] }> = ({ data }) =>
  data.length ? (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  ) : (
    <Empty text="No data yet." />
  );

export const AnalyticsPage: React.FC<Nav> = () => {
  // URL: /analytics?months=12&view=money
  const route = useRoute();
  const months = [3, 6, 12, 24].includes(route.getNumber('months', 6)) ? route.getNumber('months', 6) : 6;
  const setMonths = (m: number) => route.setQuery({ months: m === 6 ? null : m });
  const { data: d, error, loading, load } = useLoad<AnalyticsData>(() => fetchAnalyticsApi(months), [months]);
  const metric = (['growth', 'catalog', 'money'].includes(route.get('view')) ? route.get('view') : 'growth') as 'growth' | 'catalog' | 'money';
  const setMetric = (m: 'growth' | 'catalog' | 'money') => route.setQuery({ view: m === 'growth' ? null : m });

  return (
    <div className="space-y-6">
      <Header title="Analytics" subtitle="Growth, catalogue, conversion, pricing and reviewer performance, all from live data.">
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className={INPUT}>
          {[3, 6, 12, 24].map((m) => (
            <option key={m} value={m}>
              Last {m} months
            </option>
          ))}
        </select>
        <button onClick={() => d && downloadCsv(`handimade-analytics-${months}m.csv`, d.series)} className={BUTTON} disabled={!d}>
          <Download size={14} /> Export CSV
        </button>
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {!d ? (
        loading ? <SkeletonDashboard stats={DASH_STATS} /> : null
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            <Stat icon={Users} label="New sellers" value={d.totals.sellers} />
            <Stat icon={Users} label="New buyers" value={d.totals.buyers} tone="text-sky-600 bg-sky-500/10" />
            <Stat icon={Palette} label="Submitted" value={d.totals.submitted} tone="text-violet-600 bg-violet-500/10" />
            <Stat icon={Package} label="Published" value={d.totals.published} tone="text-emerald-600 bg-emerald-500/10" />
            <Stat icon={ShoppingBag} label="Paid orders" value={d.totals.orders} tone="text-emerald-600 bg-emerald-500/10" />
            <Stat icon={BadgeIndianRupee} label="Revenue" value={usd(d.totals.revenueUsd)} tone="text-emerald-600 bg-emerald-500/10" />
            <Stat icon={Wallet} label="Paid to sellers" value={inr(d.totals.payoutsInr)} tone="text-amber-600 bg-amber-500/10" />
          </div>

          <Card
            title="Trends"
            aside={
              <div className="flex gap-1">
                {(['growth', 'catalog', 'money'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMetric(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${metric === m ? 'gold-gradient-bg text-white' : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-500'}`}
                  >
                    {m === 'growth' ? 'Sign-ups' : m === 'catalog' ? 'Catalogue' : 'Money'}
                  </button>
                ))}
              </div>
            }
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                {metric === 'growth' ? (
                  <AreaChart data={d.series}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" stroke="#888" fontSize={11} />
                    <YAxis stroke="#888" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="sellers" name="Sellers" stroke={GOLD} fill={GOLD} fillOpacity={0.2} strokeWidth={2} />
                    <Area type="monotone" dataKey="buyers" name="Buyers" stroke="#0EA5E9" fill="#0EA5E9" fillOpacity={0.15} strokeWidth={2} />
                    <Area type="monotone" dataKey="reviewers" name="Reviewers" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.1} strokeWidth={2} />
                  </AreaChart>
                ) : metric === 'catalog' ? (
                  <BarChart data={d.series}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" stroke="#888" fontSize={11} />
                    <YAxis stroke="#888" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="submitted" name="Submitted" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="published" name="Published" fill="#10B981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="orders" name="Paid orders" fill={GOLD} radius={[6, 6, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={d.series}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month" stroke="#888" fontSize={11} />
                    <YAxis yAxisId="usd" stroke="#10B981" fontSize={11} />
                    <YAxis yAxisId="inr" orientation="right" stroke={GOLD} fontSize={11} />
                    <Tooltip contentStyle={TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line yAxisId="usd" type="monotone" dataKey="revenueUsd" name="Buyer revenue ($)" stroke="#10B981" strokeWidth={2.5} />
                    <Line yAxisId="inr" type="monotone" dataKey="payoutsInr" name="Paid to sellers (₹)" stroke={GOLD} strokeWidth={2.5} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Conversion funnel" className="lg:col-span-2">
              <div className="space-y-2.5">
                {d.funnel.map((f, i) => {
                  const top = d.funnel[0].count || 1;
                  const prev = i ? d.funnel[i - 1].count : f.count;
                  return (
                    <div key={f.step}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-neutral-600 dark:text-neutral-300">{f.step}</span>
                        <span>
                          <b className="text-neutral-900 dark:text-white">{f.count}</b>
                          <span className="text-neutral-400"> · {Math.round((f.count / top) * 100)}% of submitted{i && prev ? ` · ${Math.round((f.count / prev) * 100)}% from previous` : ''}</span>
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(f.count / top) * 100}%`, background: PALETTE[i % PALETTE.length] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card title="Pricing & margin">
              <div className="space-y-2 text-xs">
                {[
                  ['Artworks priced', d.pricing.priced],
                  ['Avg seller asking', inr(d.pricing.avgAskingInr)],
                  ['Avg agreed (purchase)', inr(d.pricing.avgAgreedInr)],
                  ['Avg selling price', `${inr(d.pricing.avgSellingInr)}${d.pricing.avgSellingUsd ? ` · ${usd(d.pricing.avgSellingUsd)}` : ''}`],
                  ['Total margin', inr(d.pricing.marginInr)],
                  ['Margin %', `${d.pricing.marginPercent}%`],
                  ['Avg days, upload → live', d.avgDaysToPublish ?? '—'],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between py-1 border-b border-neutral-100 dark:border-zinc-800 last:border-0">
                    <span className="text-neutral-500">{k}</span>
                    <b className="text-neutral-900 dark:text-white">{v}</b>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card title="Categories">
              <Donut data={d.categories} />
            </Card>
            <Card title="Mediums">
              <Donut data={d.mediums} />
            </Card>
            <Card title="Sellers by state">
              <Donut data={d.sellerStates} />
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card title="Reviewer performance">
              {d.reviewers.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-[11px] uppercase text-neutral-400">
                        <th className="py-2">Reviewer</th>
                        <th>Reviewed</th>
                        <th>Approved</th>
                        <th>Rejected</th>
                        <th>Open</th>
                        <th>Approval</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-zinc-800">
                      {d.reviewers.map((r) => (
                        <tr key={r.name}>
                          <td className="py-2 font-semibold text-neutral-900 dark:text-white">{r.name}</td>
                          <td>{r.total}</td>
                          <td className="text-emerald-600">{r.approved}</td>
                          <td className="text-rose-600">{r.rejected}</td>
                          <td>{r.open}</td>
                          <td>{r.approvalRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty text="No reviews yet." />
              )}
            </Card>
            <Card title="Top artists">
              {d.topArtists.length ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.topArtists} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis type="number" stroke="#888" fontSize={11} allowDecimals={false} />
                      <YAxis type="category" dataKey="name" stroke="#888" fontSize={11} width={110} />
                      <Tooltip contentStyle={TOOLTIP} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="artworks" name="Artworks" fill={GOLD} radius={[0, 6, 6, 0]} />
                      <Bar dataKey="live" name="Live" fill="#10B981" radius={[0, 6, 6, 0]} />
                      <Bar dataKey="sold" name="Sold" fill="#0EA5E9" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <Empty text="No artists yet." />
              )}
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card title="Most viewed on the store" className="lg:col-span-1">
              {d.mostViewed.length ? (
                <ul className="space-y-3">
                  {d.mostViewed.map((v) => (
                    <li key={v.id} className="flex items-center gap-3">
                      <Thumb src={v.imageUrl} />
                      <p className="flex-1 text-xs font-semibold truncate text-neutral-900 dark:text-white">{v.title}</p>
                      <span className="text-xs text-neutral-500 flex items-center gap-1">
                        <Eye size={12} /> {v.views}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No product views yet." />
              )}
            </Card>
            <Card title="Buyer orders by status">
              <Donut data={Object.entries(d.orderStatus).map(([k, v]) => ({ name: label(k), value: v }))} />
            </Card>
            <Card title="Buyer price offers">
              <Donut data={Object.entries(d.buyerOffers).map(([k, v]) => ({ name: label(k), value: v }))} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

/* ───────────────────────────── Audit logs ───────────────────────────── */

export const AuditLogPage: React.FC<Nav> = () => {
  // URL: /audit-log?q=…&entity=Artwork&actor=admin&from=2026-10-01&to=…&page=2
  const route = useRoute();
  const query = route.get('q');
  const [search, setSearch] = useState(query);
  const entityType = route.get('entity');
  const actorType = route.get('actor');
  const from = route.get('from');
  const to = route.get('to');
  const page = Math.max(Math.floor(route.getNumber('page', 1)), 1);
  const setEntityType = (v: string) => route.setQuery({ entity: v });
  const setActorType = (v: string) => route.setQuery({ actor: v });
  const setFrom = (v: string) => route.setQuery({ from: v });
  const setTo = (v: string) => route.setQuery({ to: v });
  const setPage = (v: number | ((p: number) => number)) => {
    const n = typeof v === 'function' ? v(page) : v;
    route.setQuery({ page: n > 1 ? n : null });
  };
  const [rows, setRows] = useState<AuditEntry[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== query) route.setQuery({ q: search.trim(), page: null });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchAuditLogsApi({ search: query, entityType, actorType, from, to, page, limit: 30 }).then((res) => {
      if (res.success) {
        setRows(res.data || []);
        setTypes(res.entityTypes || []);
        setTotal(res.pagination?.total || 0);
        setPages(res.pagination?.totalPages || 1);
      } else setError(res.message || 'Audit logs could not be loaded');
      setLoading(false);
    });
  }, [query, entityType, actorType, from, to, page]);
  useEffect(load, [load]);

  const ACTOR_TONE: Record<string, string> = {
    admin: 'bg-gold-500/10 text-gold-700',
    seller: 'bg-amber-500/10 text-amber-700',
    delivery: 'bg-sky-500/10 text-sky-700',
    system: 'bg-neutral-500/10 text-neutral-600',
  };

  return (
    <div className="space-y-6">
      <Header title="Audit Logs" subtitle={`Every recorded change: who did what, when, and why. ${total} entries.`}>
        <button
          onClick={() =>
            downloadCsv(
              'handimade-audit-log.csv',
              rows.map((r) => ({ time: r.createdAt, entity: r.entityType, id: r.entityId, action: r.action, from: r.fromStatus, to: r.toStatus, by: r.actorName, role: r.actorType, reason: r.reason }))
            )
          }
          className={BUTTON}
          disabled={!rows.length}
        >
          <Download size={14} /> Export page
        </button>
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search action, person, reason or id" className={`${INPUT} w-full pl-8`} />
        </div>
        <select value={entityType} onChange={(e) => (setEntityType(e.target.value), setPage(1))} className={INPUT}>
          <option value="">All records</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={actorType} onChange={(e) => (setActorType(e.target.value), setPage(1))} className={INPUT}>
          <option value="">Anyone</option>
          <option value="admin">Admin</option>
          <option value="seller">Seller</option>
          <option value="delivery">Delivery</option>
          <option value="system">System</option>
        </select>
        <input type="date" value={from} onChange={(e) => (setFrom(e.target.value), setPage(1))} className={INPUT} title="From" />
        <input type="date" value={to} onChange={(e) => (setTo(e.target.value), setPage(1))} className={INPUT} title="To" />
      </div>

      {error ? <ErrorNotice message={error} onRetry={load} /> : null}

      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-xs min-w-[720px]">
          <thead>
            <tr className="text-left text-[11px] uppercase text-neutral-400 border-b border-neutral-100 dark:border-zinc-800">
              <th className="p-3">When</th>
              <th>By</th>
              <th>Action</th>
              <th>Record</th>
              <th>Change</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-zinc-800">
            {rows.map((r) => (
              <React.Fragment key={r.id}>
                <tr className="hover:bg-neutral-50 dark:hover:bg-zinc-800/40 cursor-pointer" onClick={() => setOpen(open === r.id ? null : r.id)}>
                  <td className="p-3 whitespace-nowrap text-neutral-500" title={formatDateTime(r.createdAt)}>
                    {formatDateTime(r.createdAt)}
                  </td>
                  <td>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md mr-1.5 ${ACTOR_TONE[r.actorType] || ''}`}>{r.actorType}</span>
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">{r.actorName}</span>
                  </td>
                  <td className="font-semibold text-gold-700 dark:text-gold-400">{actionText(r)}</td>
                  <td className="text-neutral-500">
                    {r.entityType} <span className="font-mono text-[10px]">…{r.entityId.slice(-6)}</span>
                  </td>
                  <td className="text-neutral-600 dark:text-neutral-300">{r.fromStatus || r.toStatus ? `${label(r.fromStatus || '—')} → ${label(r.toStatus || '—')}` : '—'}</td>
                  <td className="text-neutral-500 max-w-[220px] truncate">{r.reason || '—'}</td>
                </tr>
                {open === r.id ? (
                  <tr>
                    <td colSpan={6} className="p-3 bg-neutral-50 dark:bg-zinc-950">
                      <p className="text-[11px] text-neutral-500 mb-1">
                        Record id <span className="font-mono">{r.entityId}</span>
                      </p>
                      {r.reason ? <p className="text-xs mb-1">{r.reason}</p> : null}
                      {r.meta ? <pre className="text-[11px] whitespace-pre-wrap break-all text-neutral-600 dark:text-neutral-400">{JSON.stringify(r.meta, null, 2)}</pre> : null}
                    </td>
                  </tr>
                ) : null}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {loading && !rows.length ? (
          <div className="p-4 space-y-4" role="status" aria-busy="true">
            <span className="sr-only">Loading audit log…</span>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 flex-1 max-w-[14rem]" />
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24 hidden md:block" />
              </div>
            ))}
          </div>
        ) : null}
        {!rows.length && !loading ? <Empty text="No audit entries match." /> : null}
      </div>

      {pages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <button className={BUTTON} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span className="text-xs text-neutral-500">
            Page {page} of {pages}
          </span>
          <button className={BUTTON} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
};

/* ─────────────── Seller ↔ reviewer: counter offers and negotiations ─────────────── */

const WHO: Record<string, { text: string; tone: string }> = {
  seller: { text: 'Seller', tone: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30' },
  reviewer: { text: 'Reviewer', tone: 'bg-sky-500/10 text-sky-800 dark:text-sky-300 border-sky-500/30' },
  ai: { text: 'AI valuation', tone: 'bg-violet-500/10 text-violet-800 dark:text-violet-300 border-violet-500/30' },
  system: { text: 'System', tone: 'bg-neutral-500/10 text-neutral-600 border-neutral-500/30' },
};
const STEP_TEXT: Record<string, string> = {
  listed: 'Listed the artwork',
  offer: 'Made an offer',
  counter: 'Sent a counter offer',
  accepted: 'Accepted',
  approved: 'Approved',
  rejected: 'Rejected',
  valuation: 'Price valuation',
};
const RESULT: Record<CounterOfferRow['result'], { text: string; tone: string }> = {
  open: { text: 'Waiting for reviewer', tone: 'bg-sky-500/10 text-sky-700' },
  accepted: { text: 'Accepted', tone: 'bg-emerald-500/10 text-emerald-700' },
  rejected: { text: 'Rejected', tone: 'bg-rose-500/10 text-rose-700' },
  countered: { text: 'Reviewer countered', tone: 'bg-amber-500/10 text-amber-700' },
};
const OUTCOME: Record<NegotiationOutcome, { text: string; tone: string }> = {
  agreed: { text: 'Price agreed', tone: 'bg-emerald-500/10 text-emerald-700' },
  rejected: { text: 'Rejected', tone: 'bg-rose-500/10 text-rose-700' },
  waiting_seller: { text: 'Waiting for seller', tone: 'bg-amber-500/10 text-amber-700' },
  waiting_reviewer: { text: 'Waiting for reviewer', tone: 'bg-sky-500/10 text-sky-700' },
  in_review: { text: 'In review', tone: 'bg-violet-500/10 text-violet-700' },
};

const Thread: React.FC<{ row: NegotiationRow }> = ({ row }) => (
  <ol className="space-y-2.5">
    {row.steps.map((s, i) => (
      <li key={i} className={`flex ${s.by === 'seller' ? 'justify-start' : s.by === 'reviewer' ? 'justify-end' : 'justify-center'}`}>
        <div className={`max-w-[85%] rounded-2xl border px-3.5 py-2 ${WHO[s.by]?.tone || WHO.system.tone}`}>
          <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">
            {WHO[s.by]?.text || s.by}
            {s.by === 'seller' && row.seller ? ` · ${row.seller.name}` : ''}
            {s.by === 'reviewer' && row.reviewer ? ` · ${row.reviewer.name}` : ''}
          </p>
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            {STEP_TEXT[s.action] || label(s.action)}
            {s.amount ? ` · ${inr(s.amount)}` : ''}
          </p>
          {s.note ? <p className="text-xs mt-0.5 whitespace-pre-line text-neutral-700 dark:text-neutral-300">{s.note}</p> : null}
          <p className="text-[10px] text-neutral-500 mt-1">{formatDateTime(s.at)}</p>
        </div>
      </li>
    ))}
  </ol>
);

export const CounterOffersPage: React.FC<Nav> = () => {
  // URL: /offers?result=accepted&q=…
  const route = useRoute();
  const query = route.get('q');
  const [search, setSearch] = useState(query);
  const filter = (['open', 'accepted', 'rejected', 'countered'].includes(route.get('result')) ? route.get('result') : '') as CounterOfferRow['result'] | '';
  const setFilter = (v: CounterOfferRow['result'] | '') => route.setQuery({ result: v });
  const [rows, setRows] = useState<CounterOfferRow[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== query) route.setQuery({ q: search.trim() });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchCounterOffersApi(query).then((res) => {
      if (res.success) {
        setRows(res.data || []);
        setSummary(res.summary || {});
      } else setError(res.message || 'Counter offers could not be loaded');
      setLoading(false);
    });
  }, [query]);
  useEffect(load, [load]);

  const shown = useMemo(() => (filter ? rows.filter((r) => r.result === filter) : rows), [rows, filter]);

  return (
    <div className="space-y-6">
      <Header title="Artwork Offers" subtitle="Every counter offer sellers sent back to reviewers, with the reviewer's offer before it and what happened next.">
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {([
          ['', 'All counter offers', summary.total],
          ['open', 'Waiting for reviewer', summary.open],
          ['countered', 'Reviewer countered', summary.countered],
          ['accepted', 'Accepted', summary.accepted],
          ['rejected', 'Rejected', summary.rejected],
        ] as const).map(([id, text, n]) => (
          <button
            key={id || 'all'}
            onClick={() => setFilter(id as any)}
            className={`text-left p-3 rounded-2xl border ${filter === id ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-gold-500'}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{text}</p>
            <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{n ?? '—'}</p>
          </button>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search artwork or artist" className={`${INPUT} w-full pl-8`} />
      </div>

      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {loading && !rows.length ? <SkeletonList count={5} /> : null}

      <div className="space-y-3">
        {shown.map((r) => (
          <div key={r.id} className={`${CARD} p-4 flex flex-col md:flex-row gap-4`}>
            <Thumb src={r.imageUrl} size="w-20 h-20" />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">{r.title}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${RESULT[r.result].tone}`}>{RESULT[r.result].text}</span>
                <span className="text-[11px] text-neutral-400">Round {r.round}</span>
              </div>
              <p className="text-xs text-neutral-500">
                {r.artistName} · Seller <b className="text-neutral-700 dark:text-neutral-300">{r.seller?.name || '—'}</b>
                {r.seller?.phone ? ` (${r.seller.phone})` : ''} · Reviewer <b className="text-neutral-700 dark:text-neutral-300">{r.reviewer?.name || '—'}</b>
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="px-2 py-1 rounded-lg bg-sky-500/10 text-sky-800 dark:text-sky-300">Reviewer offer {inr(r.previousOfferInr)}</span>
                <ArrowRight size={13} className="text-neutral-400" />
                <span className="px-2 py-1 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold">Seller counter {inr(r.counterInr)}</span>
                {r.reply ? (
                  <>
                    <ArrowRight size={13} className="text-neutral-400" />
                    <span className="px-2 py-1 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300">
                      {WHO[r.reply.by]?.text || r.reply.by}: {STEP_TEXT[r.reply.action] || label(r.reply.action)}
                      {r.reply.amount ? ` ${inr(r.reply.amount)}` : ''}
                    </span>
                  </>
                ) : null}
              </div>
              {r.note ? <p className="text-xs text-neutral-600 dark:text-neutral-400 italic">“{r.note}”</p> : null}
              <p className="text-[11px] text-neutral-400">{formatDateTime(r.at)}</p>
            </div>
          </div>
        ))}
        {!shown.length && !loading ? <Empty text="No counter offers yet." /> : null}
      </div>
    </div>
  );
};

export const NegotiationsPage: React.FC<Nav> = () => {
  // URL: /negotiation-center/<artworkId>?outcome=agreed&q=…&page=2
  const route = useRoute();
  const query = route.get('q');
  const [search, setSearch] = useState(query);
  const outcome = (Object.keys(OUTCOME).includes(route.get('outcome')) ? route.get('outcome') : '') as NegotiationOutcome | '';
  const setOutcome = (v: NegotiationOutcome | '') => route.setQuery({ outcome: v });
  const page = Math.max(Math.floor(route.getNumber('page', 1)), 1);
  const setPage = (v: number | ((p: number) => number)) => {
    const n = typeof v === 'function' ? v(page) : v;
    route.setQuery({ page: n > 1 ? n : null });
  };
  const [rows, setRows] = useState<NegotiationRow[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const activeId = route.param || null;
  const setActiveId = (id: string) => route.setParam(id, { keepQuery: true, replace: true });

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== query) route.setQuery({ q: search.trim(), page: null });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchNegotiationsApi({ search: query, outcome, page }).then((res) => {
      if (res.success) {
        setRows(res.data || []);
        setSummary(res.summary || {});
        setPages(res.pagination?.totalPages || 1);
      } else setError(res.message || 'Negotiations could not be loaded');
      setLoading(false);
    });
  }, [query, outcome, page]);
  useEffect(load, [load]);

  const active = rows.find((r) => r.id === activeId) || rows[0] || null;

  return (
    <div className="space-y-6">
      <Header title="Negotiations" subtitle="Every price conversation between sellers and reviewers, step by step.">
        <button onClick={load} className={BUTTON} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </Header>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {([
          ['', 'All', summary.total],
          ['in_review', 'In review', summary.inReview],
          ['waiting_seller', 'Waiting for seller', summary.waitingSeller],
          ['waiting_reviewer', 'Waiting for reviewer', summary.waitingReviewer],
          ['agreed', 'Price agreed', summary.agreed],
          ['rejected', 'Rejected', summary.rejected],
        ] as const).map(([id, text, n]) => (
          <button
            key={id || 'all'}
            onClick={() => (setOutcome(id as any), setPage(1))}
            className={`text-left p-3 rounded-2xl border ${outcome === id ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-gold-500'}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">{text}</p>
            <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{n ?? '—'}</p>
          </button>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search artwork or artist" className={`${INPUT} w-full pl-8`} />
      </div>

      {error ? <ErrorNotice message={error} onRetry={load} /> : null}

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-2">
          {loading && !rows.length ? <SkeletonList count={5} /> : null}
          {rows.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveId(r.id)}
              className={`w-full ${CARD} p-3 flex gap-3 text-left ${active?.id === r.id ? 'border-gold-500' : 'hover:border-gold-500'}`}
            >
              <Thumb src={r.imageUrl} size="w-14 h-14" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate text-neutral-900 dark:text-white">{r.title}</p>
                <p className="text-[11px] text-neutral-500 truncate">
                  {r.seller?.name || '—'} ↔ {r.reviewer?.name || 'no reviewer'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${OUTCOME[r.outcome].tone}`}>{OUTCOME[r.outcome].text}</span>
                  <span className="text-[10px] text-neutral-400">
                    {r.steps.length} steps · {r.counterCount} counter
                  </span>
                </div>
              </div>
            </button>
          ))}
          {!rows.length && !loading ? <Empty text="No negotiations yet." /> : null}
          {pages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <button className={BUTTON} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span className="text-xs text-neutral-500">
                {page} / {pages}
              </span>
              <button className={BUTTON} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-3">
          {active ? (
            <div className={`${CARD} p-5 space-y-4`}>
              <div className="flex gap-4">
                <Thumb src={active.imageUrl} size="w-20 h-20" />
                <div className="min-w-0">
                  <p className="text-base font-bold font-serif text-neutral-900 dark:text-white">{active.title}</p>
                  <p className="text-xs text-neutral-500">{active.artistName}</p>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${OUTCOME[active.outcome].tone}`}>{OUTCOME[active.outcome].text}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  ['Seller asked', inr(active.askingInr)],
                  ['Last reviewer offer', inr(active.lastOfferInr)],
                  ['Counter offers', active.counterCount],
                  ['Agreed price', inr(active.agreedInr)],
                ].map(([k, v]) => (
                  <div key={String(k)} className="rounded-xl bg-neutral-50 dark:bg-zinc-950 p-2.5">
                    <p className="text-[10px] uppercase font-bold text-neutral-400">{k}</p>
                    <p className="font-bold text-neutral-900 dark:text-white">{v}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-neutral-500">
                <span>
                  <MessageSquare size={12} className="inline mr-1" />
                  Seller: <b className="text-neutral-800 dark:text-neutral-200">{active.seller?.name || '—'}</b> {active.seller?.phone ? `· ${active.seller.phone}` : ''}
                  {active.seller?.city ? ` · ${active.seller.city}` : ''}
                </span>
                <span>
                  <Gavel size={12} className="inline mr-1" />
                  Reviewer: <b className="text-neutral-800 dark:text-neutral-200">{active.reviewer?.name || '—'}</b>
                </span>
              </div>
              <div className="pt-3 border-t border-neutral-100 dark:border-zinc-800">
                {active.steps.length ? <Thread row={active} /> : <Empty text="No steps recorded." />}
                {!active.recorded ? <p className="mt-3 text-[11px] text-neutral-400">Older review: only the last offer and counter count were kept.</p> : null}
              </div>
            </div>
          ) : !loading ? (
            <Empty text="Pick a negotiation to see the conversation." />
          ) : null}
        </div>
      </div>
    </div>
  );
};

