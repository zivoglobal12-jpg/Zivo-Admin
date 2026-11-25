import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Banknote,
  Download,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatsCard } from '../components/common/StatsCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, TextInput, Textarea, Toggle } from '../components/forms/FormComponents';
import { ErrorNotice, Panel, formatDateTime, formatUsd } from './BuyerCommercePages';
import type { NavigationTab } from '../types';
import {
  BuyerDashboardData,
  CommerceOrderRow,
  CouponInput,
  CouponRow,
  NewsletterSubscriberRow,
  StoreAnnouncement,
  StoreSettingsData,
  createCouponApi,
  deleteCouponApi,
  fetchBuyerDashboardApi,
  fetchCommerceOrdersApi,
  fetchCouponsApi,
  fetchNewsletterSubscribersApi,
  fetchStoreSettingsApi,
  refundCommerceOrderApi,
  saveStoreSettingsApi,
  refreshLiveRateApi,
  updateCommerceOrderStatusApi,
  updateCouponApi,
} from '../services/api';
import { useUrlList } from '../services/router';
import { Skeleton } from '../components/common/Skeleton';

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';

const PageHeader: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({
  title,
  description,
  children,
}) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-xs text-neutral-500 max-w-2xl">{description}</p>
    </div>
    {children ? <div className="flex items-center gap-2 flex-wrap">{children}</div> : null}
  </div>
);

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode }> = ({
  title,
  onClose,
  children,
  footer,
}) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
    <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">{title}</h2>
        <button onClick={onClose} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
          <X size={18} />
        </button>
      </div>
      {children}
      <div className="flex items-center justify-end gap-2 pt-1">{footer}</div>
    </div>
  </div>
);

const FormError: React.FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
      <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 leading-relaxed">{message}</p>
    </div>
  ) : null;

function toDateInput(value: string | null): string {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

function formatInr(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

/* ================================================================ Dashboard */

const STATUS_ORDER = [
  'pending_payment',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'delivered',
  'completed',
  'return_requested',
  'returned',
  'refunded',
  'cancelled',
  'payment_failed',
];

/**
 * @route /buyer-dashboard
 * The storefront at a glance: money taken, what needs a human today, and the trend.
 */
export const BuyerDashboardPage: React.FC<{ setCurrentTab: (tab: NavigationTab) => void; openOrder: (id: string) => void }> = ({
  setCurrentTab,
  openOrder,
}) => {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<BuyerDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchBuyerDashboardApi(days).then((res) => {
      if (cancelled) return;
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'The buyer dashboard could not be loaded');
    });
    return () => {
      cancelled = true;
    };
  }, [days, reloadKey]);

  const attention: Array<{ label: string; value: number; tab: NavigationTab; icon: React.ElementType; tone: string }> = data
    ? [
        { label: 'To dispatch', value: data.attention.toDispatch, tab: 'buyer-orders', icon: Truck, tone: 'text-amber-500' },
        { label: 'Return requests', value: data.attention.returnRequests, tab: 'buyer-returns', icon: RotateCcw, tone: 'text-rose-500' },
        { label: 'Open offers', value: data.attention.openOffers, tab: 'buyer-offer-queue', icon: MessageSquare, tone: 'text-gold-500' },
        { label: 'New enquiries', value: data.attention.newEnquiries, tab: 'buyer-enquiries', icon: Mail, tone: 'text-sky-500' },
        { label: 'Awaiting payment', value: data.attention.awaitingPayment, tab: 'buyer-orders', icon: Banknote, tone: 'text-neutral-500' },
        { label: 'Live coupons', value: data.attention.liveCoupons, tab: 'buyer-coupons', icon: BadgePercent, tone: 'text-emerald-500' },
      ]
    : [];

  const maxStatus = data ? Math.max(1, ...Object.values(data.statusCounts)) : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buyer Dashboard"
        description="Sales, orders and the work waiting on the team across the HandiMade storefront. Revenue counts paid orders that have not been refunded."
      >
        <div className="flex rounded-xl border border-neutral-200 dark:border-zinc-800 overflow-hidden">
          {[7, 30, 90].map((value) => (
            <button
              key={value}
              onClick={() => setDays(value)}
              className={`px-3 py-2 text-xs font-bold ${
                days === value ? 'bg-gold-500 text-white' : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-zinc-800'
              }`}
            >
              {value}d
            </button>
          ))}
        </div>
        <button onClick={() => setReloadKey((k) => k + 1)} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
      </PageHeader>

      {error ? <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} /> : null}

      {!data && !error ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" rounded="rounded-2xl" />
          ))}
        </div>
      ) : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title={`Revenue · ${data.days}d`}
              value={formatUsd(data.totals.revenueWindowUsd)}
              subtitle={`${data.totals.paidOrdersWindow} paid order${data.totals.paidOrdersWindow === 1 ? '' : 's'}`}
              icon={TrendingUp}
            />
            <StatsCard title="Revenue · all time" value={formatUsd(data.totals.revenueUsd)} subtitle={`${data.totals.paidOrders} paid orders`} icon={Banknote} />
            <StatsCard title="Average order" value={formatUsd(data.totals.averageOrderUsd)} subtitle={`${formatUsd(data.totals.discountUsd)} given in discounts`} icon={ShoppingBag} />
            <StatsCard
              title="Buyers"
              value={data.totals.buyers.toLocaleString()}
              subtitle={`+${data.totals.newBuyers} in ${data.days}d · ${data.totals.newsletter} on newsletter`}
              icon={Users}
              onClick={() => setCurrentTab('buyers')}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {attention.map((item) => (
              <button
                key={item.label}
                onClick={() => setCurrentTab(item.tab)}
                className="text-left p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 hover:border-gold-500/50 transition-colors"
              >
                <item.icon size={18} className={item.tone} />
                <p className="mt-3 text-2xl font-bold text-neutral-900 dark:text-white">{item.value}</p>
                <p className="text-[11px] font-semibold text-neutral-500 flex items-center gap-1">
                  {item.label} <ArrowRight size={11} />
                </p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2">
              <Panel title={`Revenue and orders · last ${data.days} days`}>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="buyerRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#88888822" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d: string) => d.slice(5)} minTickGap={18} />
                      <YAxis yAxisId="usd" tick={{ fontSize: 10 }} tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`} width={44} />
                      <YAxis yAxisId="orders" orientation="right" tick={{ fontSize: 10 }} allowDecimals={false} width={28} />
                      <Tooltip
                        formatter={(value, name) => (name === 'Revenue' ? formatUsd(Number(value)) : String(value))}
                        labelFormatter={(label) => new Date(String(label)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      />
                      <Area yAxisId="usd" type="monotone" dataKey="revenueUsd" name="Revenue" stroke="#4F46E5" strokeWidth={2.5} fill="url(#buyerRevenue)" />
                      <Area yAxisId="orders" type="monotone" dataKey="orders" name="Orders" stroke="#64748b" strokeWidth={1.5} fill="transparent" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </div>

            <Panel title="Orders by status">
              <div className="space-y-2">
                {STATUS_ORDER.filter((s) => data.statusCounts[s]).map((status) => (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <StatusBadge status={status} />
                      <span className="font-bold text-neutral-900 dark:text-white">{data.statusCounts[status]}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${(data.statusCounts[status] / maxStatus) * 100}%` }} />
                    </div>
                  </div>
                ))}
                {Object.keys(data.statusCounts).length === 0 ? <p className="text-xs text-neutral-400">No orders yet.</p> : null}
              </div>
            </Panel>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Panel title="Recent orders" aside={<button onClick={() => setCurrentTab('buyer-orders')} className="text-[11px] font-bold text-gold-600">All orders</button>}>
              <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
                {data.recentOrders.map((order) => (
                  <button key={order.id} onClick={() => openOrder(order.id)} className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-neutral-50 dark:hover:bg-zinc-800/50 rounded-lg px-1">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-neutral-900 dark:text-white">{order.orderNumber}</p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {order.buyer?.name || 'Unknown buyer'} · {formatDateTime(order.createdAt)}
                        {order.promoCode ? ` · ${order.promoCode}` : ''}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                    <span className="text-xs font-bold text-neutral-900 dark:text-white w-24 text-right">{formatUsd(order.totalUsd)}</span>
                  </button>
                ))}
                {data.recentOrders.length === 0 ? <p className="text-xs text-neutral-400 py-3">No orders yet.</p> : null}
              </div>
            </Panel>

            <Panel title="Top-selling artworks">
              <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
                {data.topArtworks.map((artwork) => (
                  <div key={artwork.artworkId} className="flex items-center gap-3 py-2.5">
                    <SafeImage src={artwork.imageUrl || ''} alt={artwork.title} fallbackType="artwork" className="w-10 h-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">{artwork.title}</p>
                      <p className="text-[11px] text-neutral-500 truncate">{artwork.artistName}</p>
                    </div>
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">{formatUsd(artwork.revenueUsd)}</span>
                  </div>
                ))}
                {data.topArtworks.length === 0 ? <p className="text-xs text-neutral-400 py-3">No paid sales yet.</p> : null}
              </div>
            </Panel>
          </div>
        </>
      ) : null}
    </div>
  );
};

/* ================================================================== Coupons */

interface CouponDraft {
  id?: string;
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: string;
  minSubtotalUsd: string;
  maxDiscountUsd: string;
  startsAt: string;
  expiresAt: string;
  usageLimit: string;
  perBuyerLimit: string;
  isActive: boolean;
  isPublic: boolean;
}

const EMPTY_COUPON: CouponDraft = {
  code: '',
  label: '',
  type: 'percent',
  value: '10',
  minSubtotalUsd: '',
  maxDiscountUsd: '',
  startsAt: '',
  expiresAt: '',
  usageLimit: '',
  perBuyerLimit: '1',
  isActive: true,
  isPublic: true,
};

function describeDiscount(coupon: Pick<CouponRow, 'type' | 'value' | 'maxDiscountUsd'>): string {
  if (coupon.type === 'flat') return `${formatUsd(coupon.value)} off`;
  return `${coupon.value}% off${coupon.maxDiscountUsd ? ` (max ${formatUsd(coupon.maxDiscountUsd)})` : ''}`;
}

/**
 * @route /buyer-coupons
 * Codes buyers type in the cart. Usage is counted from orders, so a failed
 * checkout never burns a use.
 */
export const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState<CouponDraft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CouponRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchCouponsApi().then((res) => {
      if (cancelled) return;
      if (res.success) setCoupons(res.data || []);
      else setError(res.message || 'Coupons could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const save = async () => {
    if (!draft) return;
    if (!draft.code.trim()) return setFormError('Enter a coupon code.');
    if (!(Number(draft.value) > 0)) return setFormError('Enter a discount value above 0.');
    setIsSaving(true);
    setFormError(null);
    const payload: CouponInput = {
      code: draft.code.trim().toUpperCase(),
      label: draft.label.trim(),
      type: draft.type,
      value: Number(draft.value),
      minSubtotalUsd: Number(draft.minSubtotalUsd) || 0,
      maxDiscountUsd: draft.type === 'percent' ? Number(draft.maxDiscountUsd) || 0 : 0,
      startsAt: draft.startsAt ? new Date(`${draft.startsAt}T00:00:00`).toISOString() : null,
      expiresAt: draft.expiresAt ? new Date(`${draft.expiresAt}T23:59:59`).toISOString() : null,
      usageLimit: Number(draft.usageLimit) || 0,
      perBuyerLimit: Number(draft.perBuyerLimit) || 0,
      isActive: draft.isActive,
      isPublic: draft.isPublic,
    };
    const res = draft.id ? await updateCouponApi(draft.id, payload) : await createCouponApi(payload);
    setIsSaving(false);
    if (!res.success) return setFormError(res.message || 'The coupon could not be saved');
    toast.success(draft.id ? 'Coupon updated' : `${payload.code} is ready to use`);
    setDraft(null);
    refresh();
  };

  const toggle = async (coupon: CouponRow) => {
    const res = await updateCouponApi(coupon.id, { isActive: !coupon.isActive });
    if (res.success) {
      toast.success(coupon.isActive ? `${coupon.code} switched off` : `${coupon.code} switched on`);
      refresh();
    } else toast.error(res.message || 'The coupon could not be changed');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const res = await deleteCouponApi(deleteTarget.id);
    setIsDeleting(false);
    if (res.success) {
      toast.success('Coupon deleted');
      setDeleteTarget(null);
      refresh();
    } else toast.error(res.message || 'The coupon could not be deleted');
  };

  const edit = (c: CouponRow) => {
    setFormError(null);
    setDraft({
      id: c.id,
      code: c.code,
      label: c.label,
      type: c.type,
      value: String(c.value),
      minSubtotalUsd: c.minSubtotalUsd ? String(c.minSubtotalUsd) : '',
      maxDiscountUsd: c.maxDiscountUsd ? String(c.maxDiscountUsd) : '',
      startsAt: toDateInput(c.startsAt),
      expiresAt: toDateInput(c.expiresAt),
      usageLimit: c.usageLimit ? String(c.usageLimit) : '',
      perBuyerLimit: c.perBuyerLimit ? String(c.perBuyerLimit) : '',
      isActive: c.isActive,
      isPublic: c.isPublic,
    });
  };

  const columns: Column<CouponRow>[] = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      sortValue: (c) => c.code,
      accessor: (c) => (
        <div className="min-w-0">
          <p className="font-mono font-bold text-neutral-900 dark:text-white tracking-wider">{c.code}</p>
          <p className="text-[11px] text-neutral-400 line-clamp-1">{c.label || '—'}</p>
        </div>
      ),
    },
    { key: 'discount', header: 'Discount', accessor: (c) => <span className="text-xs font-bold">{describeDiscount(c)}</span> },
    {
      key: 'rules',
      header: 'Rules',
      accessor: (c) => (
        <div className="text-[11px] text-neutral-500 leading-relaxed">
          <p>{c.minSubtotalUsd ? `Min order ${formatUsd(c.minSubtotalUsd)}` : 'Any order'}</p>
          <p>{c.perBuyerLimit ? `${c.perBuyerLimit}× per buyer` : 'Unlimited per buyer'}</p>
          <p>{c.isPublic ? 'Shown in offers' : 'Private code'}</p>
        </div>
      ),
    },
    {
      key: 'uses',
      header: 'Used',
      sortable: true,
      sortValue: (c) => c.uses,
      accessor: (c) => (
        <div className="text-[11px]">
          <p className="font-bold text-neutral-900 dark:text-white">
            {c.uses}
            {c.usageLimit ? ` / ${c.usageLimit}` : ''}
          </p>
          <p className="text-neutral-400">{formatUsd(c.discountGivenUsd)} saved</p>
        </div>
      ),
    },
    {
      key: 'validity',
      header: 'Valid',
      accessor: (c) => (
        <span className="text-[11px] text-neutral-500">
          {c.startsAt ? new Date(c.startsAt).toLocaleDateString('en-GB') : 'Now'} → {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-GB') : 'No expiry'}
        </span>
      ),
    },
    {
      key: 'state',
      header: 'State',
      filterValues: ['live', 'inactive', 'scheduled', 'expired', 'used_up'],
      filterFn: (c, value) => c.state === value,
      accessor: (c) => <StatusBadge status={c.state} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Discount codes buyers apply in the cart. Codes marked “shown in offers” appear in the storefront's offer bar and offers panel; private codes work only when typed."
      >
        <button onClick={refresh} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button
          onClick={() => {
            setFormError(null);
            setDraft({ ...EMPTY_COUPON });
          }}
          className={PRIMARY_BUTTON}
        >
          <Plus size={16} /> New coupon
        </button>
      </PageHeader>

      {error ? (
        <ErrorNotice message={error} onRetry={refresh} />
      ) : (
        <DataTable
          data={coupons}
          columns={columns}
          title="Coupon codes"
          description={`${coupons.filter((c) => c.state === 'live').length} live of ${coupons.length}`}
          searchPlaceholder="Search codes…"
          searchField={(c) => `${c.code} ${c.label}`}
          isLoading={isLoading}
          emptyState={<EmptyState icon={BadgePercent} title="No coupons yet" description="Create a code and buyers can apply it in their cart straight away." />}
          actions={(c) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => toggle(c)}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                  c.isActive
                    ? 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
                    : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {c.isActive ? 'Switch off' : 'Switch on'}
              </button>
              <button onClick={() => edit(c)} title="Edit coupon" className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500">
                <Pencil size={15} />
              </button>
              <button
                onClick={() => setDeleteTarget(c)}
                title={c.uses ? 'Used on orders — switch it off instead' : 'Delete coupon'}
                disabled={c.uses > 0}
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500 disabled:opacity-30 disabled:hover:text-neutral-700 dark:hover:text-white"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      {draft ? (
        <Modal
          title={draft.id ? `Edit ${draft.code}` : 'New coupon'}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button onClick={() => setDraft(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={save} disabled={isSaving} className={PRIMARY_BUTTON}>
                {isSaving ? 'Saving…' : draft.id ? 'Save changes' : 'Create coupon'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL}>Code *</label>
              <TextInput
                value={draft.code}
                onChange={(val) => setDraft({ ...draft, code: val.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })}
                placeholder="DIWALI20"
                disabled={Boolean(draft.id)}
              />
              {draft.id ? <p className="text-[11px] text-neutral-400">Codes cannot be renamed once created.</p> : null}
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Shown to buyers as</label>
              <TextInput value={draft.label} onChange={(val) => setDraft({ ...draft, label: val })} placeholder="20% off this festive season" />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Discount type</label>
              <div className="flex rounded-xl border border-neutral-200 dark:border-zinc-800 overflow-hidden">
                {(['percent', 'flat'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setDraft({ ...draft, type })}
                    className={`flex-1 px-3 py-2 text-xs font-bold ${draft.type === type ? 'bg-gold-500 text-white' : 'text-neutral-600 dark:text-neutral-300'}`}
                  >
                    {type === 'percent' ? '% off' : 'Flat $ off'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>{draft.type === 'percent' ? 'Percent off *' : 'Amount off (USD) *'}</label>
              <TextInput type="number" value={draft.value} onChange={(val) => setDraft({ ...draft, value: val })} placeholder={draft.type === 'percent' ? '10' : '100'} />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Minimum order (USD)</label>
              <TextInput type="number" value={draft.minSubtotalUsd} onChange={(val) => setDraft({ ...draft, minSubtotalUsd: val })} placeholder="0 = any order" />
            </div>
            {draft.type === 'percent' ? (
              <div className="space-y-1.5">
                <label className={LABEL}>Maximum discount (USD)</label>
                <TextInput type="number" value={draft.maxDiscountUsd} onChange={(val) => setDraft({ ...draft, maxDiscountUsd: val })} placeholder="0 = no cap" />
              </div>
            ) : (
              <div />
            )}
            <div className="space-y-1.5">
              <label className={LABEL}>Starts</label>
              <TextInput type="date" value={draft.startsAt} onChange={(val) => setDraft({ ...draft, startsAt: val })} clearable={false} />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Expires</label>
              <TextInput type="date" value={draft.expiresAt} onChange={(val) => setDraft({ ...draft, expiresAt: val })} clearable={false} />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Total uses</label>
              <TextInput type="number" value={draft.usageLimit} onChange={(val) => setDraft({ ...draft, usageLimit: val })} placeholder="0 = unlimited" />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Uses per buyer</label>
              <TextInput type="number" value={draft.perBuyerLimit} onChange={(val) => setDraft({ ...draft, perBuyerLimit: val })} placeholder="0 = unlimited" />
            </div>
          </div>
          <div className="space-y-3">
            <Toggle checked={draft.isActive} onChange={(checked) => setDraft({ ...draft, isActive: checked })} label="Active" description="Switched-off codes are refused at the cart." />
            <Toggle
              checked={draft.isPublic}
              onChange={(checked) => setDraft({ ...draft, isPublic: checked })}
              label="Show in the storefront offers"
              description="Lists the code in the top offer bar and the offers panel. Leave off for codes you send privately."
            />
          </div>
          <FormError message={formError} />
        </Modal>
      ) : null}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        variant="danger"
        title={`Delete ${deleteTarget?.code || ''}`}
        message="Buyers will no longer be able to apply this code. This cannot be undone."
        confirmLabel="Delete coupon"
      />
    </div>
  );
};

/* ======================================================= Returns & cancels */

type ReturnsView = 'requests' | 'awaiting_refund' | 'refunded' | 'cancelled';

const RETURN_VIEWS: Array<{ key: ReturnsView; label: string; status: string; hint: string }> = [
  {
    key: 'requests',
    label: 'Return requests',
    status: 'return_requested',
    hint: 'Buyers asking to send a piece back. Approve once the artwork is back with you, or reject with a reason.',
  },
  {
    key: 'awaiting_refund',
    label: 'Returned · refund due',
    status: 'returned',
    hint: 'Artworks received back. Issue the refund through Razorpay to close them out.',
  },
  { key: 'refunded', label: 'Refunded', status: 'refunded', hint: 'Orders whose money has gone back to the buyer.' },
  { key: 'cancelled', label: 'Cancelled', status: 'cancelled', hint: 'Orders cancelled before payment, by the buyer or the team.' },
];

type OrderVM = CommerceOrderRow & { id: string };

/**
 * @route /buyer-returns
 * One queue for everything flowing backwards: return requests, received
 * returns waiting on a refund, and the refund and cancellation history.
 */
export const ReturnsPage: React.FC<{ openOrder: (id: string) => void }> = ({ openOrder }) => {
  // URL: /buyer-returns?view=refunded&page=2
  const { route, page, setPage } = useUrlList();
  const view = (RETURN_VIEWS.some((v) => v.key === route.get('view')) ? route.get('view') : 'requests') as ReturnsView;
  const setView = (v: ReturnsView) => route.setQuery({ view: v === 'requests' ? null : v, page: null });
  const [orders, setOrders] = useState<OrderVM[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [approveTarget, setApproveTarget] = useState<OrderVM | null>(null);
  const [rejectTarget, setRejectTarget] = useState<OrderVM | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [refundTarget, setRefundTarget] = useState<OrderVM | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const current = RETURN_VIEWS.find((v) => v.key === view) ?? RETURN_VIEWS[0];

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchCommerceOrdersApi({ status: current.status, page, limit: 20 }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setOrders((res.data || []) as OrderVM[]);
        setTotal(res.pagination?.total || 0);
      } else setError(res.message || 'Orders could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [current.status, page, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const approve = async () => {
    if (!approveTarget) return;
    setBusy(true);
    const res = await updateCommerceOrderStatusApi(approveTarget.id, {
      status: 'returned',
      note: 'Return approved — artwork received back',
    });
    setBusy(false);
    if (!res.success) {
      toast.error(res.message || 'The return could not be approved');
      return;
    }
    toast.success(`${approveTarget.orderNumber} marked returned. Issue the refund next.`);
    setApproveTarget(null);
    refresh();
  };

  const reject = async () => {
    if (!rejectTarget) return;
    if (rejectNote.trim().length < 5) {
      setActionError('Tell the buyer why the return was not accepted.');
      return;
    }
    setBusy(true);
    setActionError(null);
    const res = await updateCommerceOrderStatusApi(rejectTarget.id, {
      status: 'delivered',
      note: `Return not accepted: ${rejectNote.trim()}`,
    });
    setBusy(false);
    if (!res.success) {
      setActionError(res.message || 'The return could not be rejected');
      return;
    }
    toast.success(`Return on ${rejectTarget.orderNumber} rejected; the buyer has been told why.`);
    setRejectTarget(null);
    refresh();
  };

  const refund = async () => {
    if (!refundTarget) return;
    const amount = Number(refundAmount);
    if (!(amount > 0) || amount > refundTarget.amounts.totalUsd) {
      setActionError(`Enter an amount between $0 and ${formatUsd(refundTarget.amounts.totalUsd)}.`);
      return;
    }
    setBusy(true);
    setActionError(null);
    const res = await refundCommerceOrderApi(refundTarget.id, {
      reason: refundReason.trim() || 'Return refunded',
      amountUsd: amount < refundTarget.amounts.totalUsd ? amount : undefined,
    });
    setBusy(false);
    if (!res.success) {
      setActionError(res.message || 'The refund could not be issued');
      return;
    }
    toast.success(`Refund issued on ${refundTarget.orderNumber}`);
    setRefundTarget(null);
    refresh();
  };

  const columns: Column<OrderVM>[] = [
    {
      key: 'order',
      header: 'Order',
      accessor: (o) => (
        <div>
          <p className="text-xs font-bold text-neutral-900 dark:text-white">{o.orderNumber}</p>
          <p className="text-[11px] text-neutral-500">
            {o.buyer?.name || '—'} · {o.buyer?.email || ''}
          </p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Artwork',
      accessor: (o) => (
        <div className="flex items-center gap-2 min-w-0">
          <SafeImage
            src={o.items[0]?.imageUrl || ''}
            alt={o.items[0]?.title || ''}
            fallbackType="artwork"
            className="w-9 h-9 rounded-lg object-cover"
          />
          <span className="text-[11px] text-neutral-600 dark:text-neutral-300 line-clamp-2">
            {o.items.map((i) => i.title).join(', ')}
          </span>
        </div>
      ),
    },
    {
      key: 'reason',
      header: view === 'cancelled' ? 'Cancel reason' : 'Buyer reason',
      accessor: (o) => (
        <span className="text-[11px] text-neutral-600 dark:text-neutral-300 line-clamp-3 max-w-xs">
          {(view === 'cancelled' ? o.cancelReason : o.returnReason) || '—'}
        </span>
      ),
    },
    { key: 'total', header: 'Paid', accessor: (o) => <span className="text-xs font-bold">{formatUsd(o.amounts.totalUsd)}</span> },
    {
      key: 'updated',
      header: 'Updated',
      accessor: (o) => <span className="text-[11px] text-neutral-500">{formatDateTime(o.updatedAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Returns & Cancellations" description={current.hint}>
        <button onClick={refresh} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
      </PageHeader>

      <div className="flex flex-wrap gap-2">
        {RETURN_VIEWS.map((v) => (
          <button
            key={v.key}
            onClick={() => {
              setView(v.key);
              setPage(1);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
              view === v.key
                ? 'bg-gold-500 text-white border-gold-500'
                : 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={refresh} />
      ) : (
        <DataTable
          data={orders}
          columns={columns}
          title={current.label}
          description={`${total} order${total === 1 ? '' : 's'}`}
          serverSide
          totalCount={total}
          pageSize={20}
          isLoading={isLoading}
          onPageChange={setPage}
          onRowClick={(o) => openOrder(o.id)}
          emptyState={
            <EmptyState
              icon={RotateCcw}
              title="Nothing here"
              description="Orders appear in this list as soon as they reach this stage."
            />
          }
          actions={(o) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              {view === 'requests' ? (
                <>
                  <button
                    onClick={() => setApproveTarget(o)}
                    className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setActionError(null);
                      setRejectNote('');
                      setRejectTarget(o);
                    }}
                    className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    Reject
                  </button>
                </>
              ) : null}
              {view === 'awaiting_refund' && o.payment.gatewayPaymentId ? (
                <button
                  onClick={() => {
                    setActionError(null);
                    setRefundAmount(String(o.amounts.totalUsd));
                    setRefundReason(`Return of ${o.orderNumber}`);
                    setRefundTarget(o);
                  }}
                  className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg gold-gradient-bg text-white"
                >
                  Refund
                </button>
              ) : null}
              <button
                onClick={() => openOrder(o.id)}
                className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500"
              >
                Open
              </button>
            </div>
          )}
        />
      )}

      <ConfirmationModal
        isOpen={!!approveTarget}
        onClose={() => setApproveTarget(null)}
        onConfirm={approve}
        loading={busy}
        variant="info"
        title={`Approve return on ${approveTarget?.orderNumber || ''}`}
        message="Confirm only once the artwork is back with you and inspected. The order moves to Returned · refund due, where you issue the refund."
        confirmLabel="Artwork received — approve"
      />

      {rejectTarget ? (
        <Modal
          title={`Reject return on ${rejectTarget.orderNumber}`}
          onClose={() => setRejectTarget(null)}
          footer={
            <>
              <button onClick={() => setRejectTarget(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={reject} disabled={busy} className={PRIMARY_BUTTON}>
                {busy ? 'Saving…' : 'Reject return'}
              </button>
            </>
          }
        >
          <p className="text-xs text-neutral-500">The order goes back to delivered. The buyer is notified with the reason below.</p>
          <p className="text-[11px] text-neutral-400">Buyer reason: {rejectTarget.returnReason || '—'}</p>
          <div className="space-y-1.5">
            <label className={LABEL}>Reason for the buyer *</label>
            <Textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              rows={3}
              placeholder="The 14-day return window had closed when the request was made."
            />
          </div>
          <FormError message={actionError} />
        </Modal>
      ) : null}

      {refundTarget ? (
        <Modal
          title={`Refund ${refundTarget.orderNumber}`}
          onClose={() => setRefundTarget(null)}
          footer={
            <>
              <button onClick={() => setRefundTarget(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={refund} disabled={busy} className={PRIMARY_BUTTON}>
                {busy ? 'Issuing…' : 'Issue refund'}
              </button>
            </>
          }
        >
          <p className="text-xs text-neutral-500">
            The refund goes back to the buyer's original payment method through Razorpay. It cannot be reversed.
          </p>
          <div className="space-y-1.5">
            <label className={LABEL}>Amount (USD) · paid {formatUsd(refundTarget.amounts.totalUsd)}</label>
            <TextInput type="number" value={refundAmount} onChange={setRefundAmount} />
          </div>
          <div className="space-y-1.5">
            <label className={LABEL}>Reason</label>
            <TextInput value={refundReason} onChange={setRefundReason} />
          </div>
          <FormError message={actionError} />
        </Modal>
      ) : null}
    </div>
  );
};

/* ========================================================== Store settings */

/**
 * @route /store-settings
 * Values the team changes without a redeploy: the INR conversion rate, the
 * Razorpay per-payment limit, and the storefront's offer-bar announcements.
 */
export const StoreSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<StoreSettingsData | null>(null);
  const [rate, setRate] = useState('');
  const [rateMode, setRateMode] = useState<'live' | 'manual'>('live');
  const [refreshing, setRefreshing] = useState(false);
  const [limit, setLimit] = useState('');
  const [commission, setCommission] = useState('');
  const [announcements, setAnnouncements] = useState<StoreAnnouncement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchStoreSettingsApi().then((res) => {
      if (cancelled) return;
      if (res.success && res.data) {
        setSettings(res.data);
        setRate(res.data.usdToInrRate ? String(res.data.usdToInrRate) : '');
        setRateMode(res.data.rateMode === 'manual' ? 'manual' : 'live');
        setLimit(res.data.paymentLimitInr ? String(res.data.paymentLimitInr) : '');
        setCommission(res.data.sellerCommissionPercent ? String(res.data.sellerCommissionPercent) : '');
        setAnnouncements(res.data.announcements);
      } else setError(res.message || 'Store settings could not be loaded');
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const save = async () => {
    setIsSaving(true);
    const res = await saveStoreSettingsApi({
      usdToInrRate: rate.trim() ? Number(rate) : null,
      rateMode,
      paymentLimitInr: Number(limit) || 0,
      sellerCommissionPercent: Number(commission) || 0,
      announcements: announcements.filter((a) => a.text.trim()),
    });
    setIsSaving(false);
    if (!res.success || !res.data) {
      toast.error(res.message || 'Settings could not be saved');
      return;
    }
    setSettings(res.data);
    setAnnouncements(res.data.announcements);
    toast.success('Store settings saved — the storefront picks them up within a minute');
  };

  const effectiveRate =
    rateMode === 'live'
      ? settings?.liveUsdToInrRate || settings?.effectiveRate || 0
      : Number(rate) || settings?.envUsdToInrRate || 0;

  const refreshRate = async () => {
    setRefreshing(true);
    const res = await refreshLiveRateApi();
    setRefreshing(false);
    if (!res.success || !res.data) return toast.error(res.message || 'The live rate could not be fetched');
    setSettings(res.data);
    toast.success(res.message || 'Live rate updated');
  };
  const updateAnnouncement = (index: number, patch: Partial<StoreAnnouncement>) =>
    setAnnouncements((list) => list.map((a, i) => (i === index ? { ...a, ...patch } : a)));

  return (
    <div className="space-y-6">
      <PageHeader title="Store Settings" description="Checkout pricing, payment limits and the storefront announcement bar.">
        <button onClick={save} disabled={isSaving || !settings} className={PRIMARY_BUTTON}>
          {isSaving ? 'Saving…' : 'Save settings'}
        </button>
      </PageHeader>

      {error ? <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} /> : null}

      {settings ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Panel title="Payments">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={settings.paymentsConfigured ? 'active' : 'failed'} />
              <span className="text-[11px] text-neutral-500">
                {settings.paymentsConfigured
                  ? `Razorpay ${settings.liveKeys ? 'LIVE' : 'test'} keys loaded · charging in ${settings.currency}`
                  : 'Razorpay keys are missing on the backend — checkout cannot take payments.'}
              </span>
            </div>
            <div className="space-y-2">
              <label className={LABEL}>USD → INR rate</label>
              <div className="flex gap-2">
                {(['live', 'manual'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRateMode(m)}
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs font-bold ${
                      rateMode === m ? 'border-gold-500 bg-gold-500/10 text-gold-700 dark:text-gold-400' : 'border-neutral-200 dark:border-zinc-800 text-neutral-500'
                    }`}
                  >
                    {m === 'live' ? 'Live market rate' : 'Fixed rate'}
                  </button>
                ))}
              </div>

              {rateMode === 'live' ? (
                <div className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-1">
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    {settings.liveUsdToInrRate ? `1 USD = ₹${settings.liveUsdToInrRate.toLocaleString('en-IN', { maximumFractionDigits: 4 })}` : 'Not fetched yet'}
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    {settings.liveRateSource ? `${settings.liveRateSource} · ` : ''}
                    {settings.liveRateUpdatedAt ? `updated ${new Date(settings.liveRateUpdatedAt).toLocaleString('en-GB')}` : 'refreshes automatically every hour'}
                  </p>
                  <button type="button" onClick={refreshRate} disabled={refreshing} className="text-[11px] font-bold text-gold-600 disabled:opacity-50">
                    {refreshing ? 'Fetching…' : 'Refresh now'}
                  </button>
                </div>
              ) : null}

              <TextInput
                type="number"
                value={rate}
                onChange={setRate}
                placeholder={settings.envUsdToInrRate ? `${settings.envUsdToInrRate} (from backend .env)` : 'e.g. 95.2'}
              />
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Sellers price in rupees; the buyer website shows exact dollars (to the cent) at this rate, and Razorpay charges the
                buyer in rupees at the same rate.
                {rateMode === 'live'
                  ? ' Live mode uses the daily market reference rate (refreshed every hour); the number above is only a fallback if the rate feed is unreachable.'
                  : ' Fixed mode always uses the number above.'}
                {effectiveRate
                  ? ` A ₹1,00,000 artwork shows as $${(100000 / effectiveRate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`
                  : ''}
              </p>
              {settings.effectiveRate ? (
                <p className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
                  In use now: 1 USD = ₹{settings.effectiveRate.toLocaleString('en-IN', { maximumFractionDigits: 4 })}
                  {settings.effectiveRateSource ? ` (${settings.effectiveRateSource})` : ''}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Largest online payment (INR)</label>
              <TextInput type="number" value={limit} onChange={setLimit} placeholder="0 = let Razorpay decide" />
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Set this to your Razorpay account per-transaction limit. Orders above it are stopped before payment with a
                contact-HandiMade message instead of a gateway error.
                {Number(limit) && effectiveRate ? ` That is about ${formatUsd(Number(limit) / effectiveRate)} at the current rate.` : ''}
              </p>
            </div>
          </Panel>

          <Panel title="Seller commission">
            <div className="space-y-1.5">
              <label className={LABEL}>HandiMade's commission on each sale (%)</label>
              <TextInput type="number" value={commission} onChange={setCommission} placeholder="0" />
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Taken from every sale before it reaches the seller's wallet. Sellers see the fee on each sale in their app.
                {Number(commission) ? ` On a ₹1,00,000 sale the seller receives ₹${(100000 * (1 - Number(commission) / 100)).toLocaleString('en-IN')}.` : ''}
              </p>
            </div>
          </Panel>

          <Panel
            title="Offer bar announcements"
            aside={
              <button
                onClick={() => setAnnouncements((list) => [...list, { text: '', link: '', isActive: true }])}
                disabled={announcements.length >= 10}
                className="text-[11px] font-bold text-gold-600 flex items-center gap-1 disabled:opacity-40"
              >
                <Plus size={13} /> Add line
              </button>
            }
          >
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Lines that rotate in the purple bar at the top of the storefront, after the public coupon codes. Keep each under
              about 70 characters so it fits a phone in one or two lines.
            </p>
            <div className="space-y-3">
              {announcements.map((a, index) => (
                <div key={a.id || `new-${index}`} className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
                  <TextInput
                    value={a.text}
                    onChange={(val) => updateAnnouncement(index, { text: val })}
                    placeholder="Complimentary insured shipping on every artwork"
                    maxLength={160}
                  />
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <TextInput
                        value={a.link}
                        onChange={(val) => updateAnnouncement(index, { link: val })}
                        placeholder="Link (optional), e.g. /discover"
                      />
                    </div>
                    <Toggle checked={a.isActive} onChange={(checked) => updateAnnouncement(index, { isActive: checked })} />
                    <button
                      onClick={() => setAnnouncements((list) => list.filter((_, i) => i !== index))}
                      className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-600 hover:text-rose-500"
                      title="Remove line"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
              {announcements.length === 0 ? (
                <p className="text-xs text-neutral-400">
                  No custom lines — the bar shows the public coupons and the standard shipping and originals lines.
                </p>
              ) : null}
            </div>
          </Panel>
        </div>
      ) : null}

      {settings?.updatedAt ? (
        <p className="text-[11px] text-neutral-400">
          Last saved {formatDateTime(settings.updatedAt)}
          {settings.updatedBy ? ` by ${settings.updatedBy}` : ''}
        </p>
      ) : null}
    </div>
  );
};

/* ============================================================== Newsletter */

/**
 * @route /buyer-newsletter
 * Everyone who signed up from the storefront footer, with a CSV export for the mailing tool.
 */
export const NewsletterPage: React.FC = () => {
  const [rows, setRows] = useState<NewsletterSubscriberRow[]>([]);
  const [total, setTotal] = useState(0);
  // URL: /buyer-newsletter?page=2
  const { page, setPage } = useUrlList();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchNewsletterSubscribersApi({ page, limit: 50 }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setRows(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else setError(res.message || 'Subscribers could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const exportCsv = async () => {
    setExporting(true);
    const all: NewsletterSubscriberRow[] = [];
    for (let p = 1; p <= 200; p++) {
      const res = await fetchNewsletterSubscribersApi({ page: p, limit: 100 });
      if (!res.success) {
        setExporting(false);
        toast.error(res.message || 'Export failed');
        return;
      }
      all.push(...(res.data || []));
      if (p >= (res.pagination?.totalPages || 1)) break;
    }
    const csv = [
      'email,source,subscribed_at',
      ...all.map((r) => `${r.email},${r.source},${new Date(r.createdAt).toISOString()}`),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `handimade-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    toast.success(`${all.length} subscribers exported`);
  };

  const columns: Column<NewsletterSubscriberRow>[] = [
    {
      key: 'email',
      header: 'Email',
      accessor: (r) => <span className="text-xs font-semibold text-neutral-900 dark:text-white">{r.email}</span>,
    },
    { key: 'source', header: 'Signed up from', accessor: (r) => <span className="text-[11px] text-neutral-500">{r.source}</span> },
    {
      key: 'createdAt',
      header: 'Date',
      accessor: (r) => <span className="text-[11px] text-neutral-500">{formatDateTime(r.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Newsletter" description="Buyers and visitors who joined the HandiMade mailing list from the storefront.">
        <button onClick={() => setReloadKey((k) => k + 1)} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button onClick={exportCsv} disabled={exporting || total === 0} className={PRIMARY_BUTTON}>
          <Download size={15} /> {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </PageHeader>
      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          title="Subscribers"
          description={`${total} subscriber${total === 1 ? '' : 's'}`}
          serverSide
          totalCount={total}
          pageSize={50}
          isLoading={isLoading}
          onPageChange={setPage}
          emptyState={<EmptyState icon={Mail} title="No subscribers yet" description="Sign-ups from the storefront footer appear here." />}
        />
      )}
    </div>
  );
};
