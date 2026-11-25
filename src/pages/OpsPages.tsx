import React, { useCallback, useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  ImageOff,
  Plus,
  RefreshCw,
  ShieldCheck,
  Truck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { TextInput, Textarea } from '../components/forms/FormComponents';
import { ErrorNotice, KeyValue, Panel, formatDateTime } from './BuyerCommercePages';
import { useRoute } from '../services/router';
import {
  AdminWithdrawal,
  AuditEntry,
  Checklist,
  DeliveryPerson,
  DeliverySummary,
  DeliveryTask,
  EligibleArtwork,
  EligibleSeller,
  HistoryEntry,
  PhysicalReview,
  PickupAddress,
  VerificationSummary,
  WithdrawalAction,
  WithdrawalSummary,
  actOnWithdrawalApi,
  approveVerificationApi,
  assignDeliveryTaskApi,
  cancelDeliveryTaskApi,
  createDeliveryTaskApi,
  fetchDeliveryPeopleApi,
  fetchDeliverySummaryApi,
  fetchDeliveryTaskApi,
  fetchDeliveryTasksApi,
  fetchEligibleArtworksApi,
  fetchEligibleSellersApi,
  fetchVerificationApi,
  fetchVerificationSummaryApi,
  fetchVerificationsApi,
  fetchWithdrawalApi,
  fetchWithdrawalSummaryApi,
  fetchWithdrawalsApi,
  rejectVerificationApi,
  revealWithdrawalBankApi,
  saveDeliveryPersonApi,
  saveInspectionApi,
} from '../services/opsApi';
import { Skeleton, SkeletonDetail } from '../components/common/Skeleton';

/* ───────────────────────────────────────────────────────────── shared bits ── */

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const DANGER_BUTTON =
  'px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-600 text-xs font-bold hover:bg-rose-500/10 flex items-center gap-1.5 disabled:opacity-50';
const SUCCESS_BUTTON =
  'px-3.5 py-2 rounded-xl border border-emerald-500/40 text-emerald-600 text-xs font-bold hover:bg-emerald-500/10 flex items-center gap-1.5 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';
const FIELD =
  'w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500';
const PAGE_SIZE = 20;

function formatInr(value: number | null | undefined) {
  return `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function label(status: string) {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const Header: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({ title, description, children }) => (
  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
    <div>
      <h1 className="text-2xl font-serif font-bold text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-sm text-neutral-500 mt-1 max-w-2xl">{description}</p>
    </div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);

const StatCard: React.FC<{ title: string; value: React.ReactNode; hint?: string; active?: boolean; onClick?: () => void }> = ({
  title,
  value,
  hint,
  active,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!onClick}
    className={`text-left p-4 rounded-2xl border transition-colors ${
      active ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
    } ${onClick ? 'hover:border-gold-500' : 'cursor-default'}`}
  >
    <p className={LABEL}>{title}</p>
    <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">{value}</p>
    {hint ? <p className="text-[11px] text-neutral-500">{hint}</p> : null}
  </button>
);

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ title, onClose, children, wide }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true">
    <div
      className={`w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4`}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">{title}</h2>
        <button onClick={onClose} className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white" aria-label="Close">
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

/** Slide-over used for record details. */
const Drawer: React.FC<{ title: string; subtitle?: string; onClose: () => void; children: React.ReactNode }> = ({ title, subtitle, onClose, children }) => (
  <div className="fixed inset-0 z-[55] flex justify-end bg-neutral-900/25 dark:bg-black/40" onClick={onClose}>
    <div
      className="w-full max-w-xl h-full overflow-y-auto bg-neutral-50 dark:bg-zinc-950 border-l border-neutral-200 dark:border-zinc-800 p-5 space-y-5"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-xl text-neutral-900 dark:text-white">{title}</h2>
          {subtitle ? <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p> : null}
        </div>
        <button onClick={onClose} className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white" aria-label="Close">
          <X size={20} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const Timeline: React.FC<{ items: HistoryEntry[] }> = ({ items }) =>
  items.length ? (
    <ol className="relative border-l border-neutral-200 dark:border-zinc-800 ml-2 space-y-3">
      {items.map((h, i) => (
        <li key={i} className="ml-4">
          <span className="absolute -left-[5px] mt-1.5 w-2.5 h-2.5 rounded-full bg-gold-500" />
          <p className="text-xs font-bold text-neutral-900 dark:text-white">
            {label(h.to)}
            {h.actorName ? <span className="font-normal text-neutral-500"> · {h.actorName}</span> : null}
          </p>
          {h.note ? <p className="text-[11px] text-neutral-600 dark:text-neutral-400">{h.note}</p> : null}
          <p className="text-[10px] text-neutral-400">{formatDateTime(h.at)}</p>
        </li>
      ))}
    </ol>
  ) : (
    <p className="text-xs text-neutral-500">No history yet.</p>
  );

const AuditList: React.FC<{ items?: AuditEntry[] }> = ({ items }) =>
  items && items.length ? (
    <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
      {items.map((a) => (
        <div key={a._id} className="py-2 text-[11px] flex justify-between gap-3">
          <div>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">{label(a.action)}</span>
            {a.fromStatus || a.toStatus ? (
              <span className="text-neutral-500">
                {' '}
                {a.fromStatus ? label(a.fromStatus) : '—'} → {a.toStatus ? label(a.toStatus) : '—'}
              </span>
            ) : null}
            {a.reason ? <p className="text-neutral-500">{a.reason}</p> : null}
          </div>
          <div className="text-right text-neutral-400 shrink-0">
            <p>
              {a.actorType}
              {a.actorName ? ` · ${a.actorName}` : ''}
            </p>
            <p>{formatDateTime(a.createdAt)}</p>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-xs text-neutral-500">No audit entries.</p>
  );

/** Placeholder for the side drawers while a record loads. */
const SkeletonDrawer: React.FC = () => (
  <div className="space-y-5" role="status" aria-busy="true">
    <span className="sr-only">Loading…</span>
    <Skeleton className="h-40 w-full" rounded="rounded-2xl" />
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="flex justify-between gap-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-36" />
      </div>
    ))}
    <Skeleton className="h-10 w-full" rounded="rounded-xl" />
  </div>
);

function useServerList<T, S>(
  fetchList: (q: { status?: string; search?: string; page?: number; limit?: number }) => Promise<{ success: boolean; data?: T[]; message?: string; pagination?: { total: number } }>,
  fetchSummary: () => Promise<{ success: boolean; data?: S }>,
  initialStatus: string,
  extra: Record<string, string> = {}
) {
  // URL: ?status=paid (status=all for every status), ?q=…, ?page=2
  const route = useRoute();
  const rawStatus = route.query.status;
  const status = rawStatus === undefined ? initialStatus : rawStatus === 'all' ? '' : rawStatus;
  const search = route.get('q');
  const page = Math.max(Math.floor(route.getNumber('page', 1)), 1);
  const setSearch = (v: string) => {
    if (v !== search) route.setQuery({ q: v, page: null });
  };
  const setPage = (v: number | ((p: number) => number)) => {
    const n = typeof v === 'function' ? v(page) : v;
    route.setQuery({ page: n > 1 ? n : null });
  };
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<S | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const extraKey = JSON.stringify(extra);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    Promise.all([fetchList({ status, search, page, limit: PAGE_SIZE, ...JSON.parse(extraKey) }), fetchSummary()]).then(([list, sum]) => {
      if (cancelled) return;
      if (list.success) {
        setRows(list.data || []);
        setTotal(list.pagination?.total || 0);
      } else setError(list.message || 'Could not load the list');
      if (sum.success && sum.data) setSummary(sum.data);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // fetchers are stable module functions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search, page, reloadKey, extraKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const changeStatus = (s: string) => route.setQuery({ status: s === initialStatus ? null : s || 'all', page: null });
  return { status, search, page, setStatus: changeStatus, setSearch, setPage, rows, total, summary, isLoading, error, reload };
}

/* ─────────────────────────────────────────────────────────────── Delivery ── */

const TASK_FILTERS = [
  ['', 'All'],
  ['pending_assignment', 'Unassigned'],
  ['assigned', 'Assigned'],
  ['accepted', 'Accepted'],
  ['arrived', 'Arrived'],
  ['picked_up', 'Picked up'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
] as const;

const EMPTY_ADDRESS: PickupAddress = { line1: '', line2: '', city: '', state: '', pincode: '' };

/**
 * @route /delivery-management
 * HandiMade collecting accepted artworks from sellers. Create a pickup, assign a
 * delivery person, follow it to the review location.
 */
export const DeliveryManagementPage: React.FC<{ openVerification?: () => void }> = ({ openVerification }) => {
  const [personFilter, setPersonFilter] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const list = useServerList<DeliveryTask, DeliverySummary>(fetchDeliveryTasksApi, fetchDeliverySummaryApi, '', {
    ...(personFilter ? { deliveryPersonId: personFilter } : {}),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  });
  const [people, setPeople] = useState<DeliveryPerson[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showPeople, setShowPeople] = useState(false);

  const loadPeople = useCallback(() => {
    fetchDeliveryPeopleApi().then((res) => res.success && setPeople(res.data || []));
  }, []);
  useEffect(loadPeople, [loadPeople]);

  const s = list.summary;
  const columns: Column<DeliveryTask>[] = [
    {
      key: 'task',
      header: 'Task',
      accessor: (t) => (
        <div>
          <p className="text-xs font-mono font-bold text-neutral-900 dark:text-white">{t.taskNumber}</p>
          <p className="text-[11px] text-neutral-500">{formatDateTime(t.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'product',
      header: 'Product',
      accessor: (t) => (
        <div className="flex items-center gap-2.5 min-w-[180px]">
          <SafeImage src={t.artwork.imageUrl} alt={t.artwork.title} className="w-10 h-10 rounded-lg object-cover" />
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">{t.artwork.title}</p>
            <p className="text-[11px] text-neutral-500">{formatInr(t.artwork.priceInr)}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'seller',
      header: 'Seller',
      accessor: (t) => (
        <div>
          <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{t.seller.name}</p>
          <p className="text-[11px] text-neutral-500">{t.seller.phone}</p>
        </div>
      ),
    },
    {
      key: 'person',
      header: 'Delivery person',
      accessor: (t) => (t.deliveryPerson ? <span className="text-xs">{t.deliveryPerson.name}</span> : <span className="text-[11px] text-amber-600 font-semibold">Unassigned</span>),
    },
    {
      key: 'address',
      header: 'Pickup address',
      accessor: (t) => (
        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 max-w-[200px]">
          {t.pickupAddress.line1}, {t.pickupAddress.city} {t.pickupAddress.pincode}
        </p>
      ),
    },
    { key: 'status', header: 'Status', accessor: (t) => <StatusBadge status={t.status} /> },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Delivery"
        description="Collect artworks whose offer the seller accepted. Pickup confirmation holds the seller's credit; it is released only after physical verification."
      >
        <button onClick={() => setShowPeople(true)} className={SECONDARY_BUTTON}>
          <UserPlus size={15} /> Delivery people
        </button>
        <button onClick={list.reload} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button onClick={() => setCreating(true)} className={PRIMARY_BUTTON}>
          <Plus size={15} /> Assign product for pickup
        </button>
      </Header>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard title="Unassigned" value={s?.pendingAssignment ?? '—'} active={list.status === 'pending_assignment'} onClick={() => list.setStatus('pending_assignment')} />
        <StatCard title="Assigned" value={s?.assigned ?? '—'} active={list.status === 'assigned'} onClick={() => list.setStatus('assigned')} />
        <StatCard title="Accepted / at seller" value={s?.inProgress ?? '—'} active={list.status === 'accepted'} onClick={() => list.setStatus('accepted')} />
        <StatCard title="Picked up" value={s?.pickedUp ?? '—'} hint="On the way to review" active={list.status === 'picked_up'} onClick={() => list.setStatus('picked_up')} />
        <StatCard title="Delivered" value={s?.delivered ?? '—'} hint={`${s?.deliveredToday ?? 0} today`} active={list.status === 'delivered'} onClick={() => list.setStatus('delivered')} />
        <StatCard title="Delivery people" value={s?.activeDeliveryPeople ?? '—'} hint="Active" onClick={() => setShowPeople(true)} />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label className={LABEL}>Status</label>
          <select className={FIELD} value={list.status} onChange={(e) => list.setStatus(e.target.value)}>
            {TASK_FILTERS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className={LABEL}>Delivery person</label>
          <select
            className={FIELD}
            value={personFilter}
            onChange={(e) => {
              setPersonFilter(e.target.value);
              list.setPage(1);
            }}
          >
            <option value="">Anyone</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className={LABEL}>Created from</label>
          <input type="date" className={FIELD} value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className={LABEL}>to</label>
          <input type="date" className={FIELD} value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {list.error ? (
        <ErrorNotice message={list.error} onRetry={list.reload} />
      ) : (
        <Panel title={list.status ? `${label(list.status)} pickups` : 'All pickups'}>
          <DataTable
            data={list.rows}
            columns={columns}
            isLoading={list.isLoading}
            serverSide
            totalCount={list.total}
            pageSize={PAGE_SIZE}
            onSearchChange={list.setSearch}
            initialSearch={list.search}
            initialPage={list.page}
            onPageChange={list.setPage}
            searchPlaceholder="Search task, artwork, seller, city or pincode"
            onRowClick={(t) => setSelectedId(t.id)}
            emptyState={
              <EmptyState icon={Truck} title="No pickups" description="Use “Assign product for pickup” to collect an artwork whose offer the seller accepted." />
            }
            actions={(t) => (
              <button onClick={(e) => (e.stopPropagation(), setSelectedId(t.id))} className={SECONDARY_BUTTON}>
                <Eye size={14} /> Open
              </button>
            )}
          />
        </Panel>
      )}

      {selectedId ? (
        <DeliveryTaskDrawer
          id={selectedId}
          people={people}
          onClose={() => setSelectedId(null)}
          onChanged={() => {
            list.reload();
            loadPeople();
          }}
          openVerification={openVerification}
        />
      ) : null}
      {creating ? (
        <CreatePickupModal
          people={people}
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            list.reload();
            loadPeople();
          }}
        />
      ) : null}
      {showPeople ? <DeliveryPeopleModal people={people} onClose={() => setShowPeople(false)} onChanged={loadPeople} /> : null}
    </div>
  );
};

const CreatePickupModal: React.FC<{ people: DeliveryPerson[]; onClose: () => void; onCreated: () => void }> = ({ people, onClose, onCreated }) => {
  const [sellers, setSellers] = useState<EligibleSeller[] | null>(null);
  const [sellerId, setSellerId] = useState('');
  const [artworks, setArtworks] = useState<EligibleArtwork[]>([]);
  const [artworkId, setArtworkId] = useState('');
  const [address, setAddress] = useState<PickupAddress>(EMPTY_ADDRESS);
  const [personId, setPersonId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEligibleSellersApi().then((res) => setSellers(res.success ? res.data || [] : []));
  }, []);

  useEffect(() => {
    setArtworkId('');
    setArtworks([]);
    if (!sellerId) return;
    fetchEligibleArtworksApi(sellerId).then((res) => {
      if (!res.success || !res.data) return setError(res.message || 'Could not load artworks');
      setArtworks(res.data.artworks);
      setAddress({ ...EMPTY_ADDRESS, ...res.data.suggestedAddress });
    });
  }, [sellerId]);

  const submit = async () => {
    setError(null);
    if (!sellerId || !artworkId) return setError('Choose a seller and one of their artworks');
    if (!address.line1.trim() || !address.city.trim()) return setError('Enter the pickup street and city');
    if (!/^\d{6}$/.test(address.pincode)) return setError('Pincode must be 6 digits');
    setBusy(true);
    const res = await createDeliveryTaskApi({
      sellerId,
      artworkId,
      pickupAddress: address,
      deliveryPersonId: personId || undefined,
      instructions,
      adminNotes,
      scheduledFor: scheduledFor || undefined,
    });
    setBusy(false);
    if (!res.success) return setError(res.message || 'The pickup could not be created');
    toast.success(res.message || 'Pickup created');
    onCreated();
  };

  const setField = (key: keyof PickupAddress) => (value: string) => setAddress((a) => ({ ...a, [key]: value }));
  const chosen = artworks.find((a) => a.id === artworkId);

  return (
    <Modal title="Assign product for pickup" onClose={onClose} wide>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={LABEL}>Seller *</label>
          {sellers === null ? (
            <Skeleton className="h-[42px] w-full" rounded="rounded-xl" />
          ) : (
            <select className={FIELD} value={sellerId} onChange={(e) => setSellerId(e.target.value)}>
              <option value="">{sellers.length ? 'Choose a seller' : 'No seller has an accepted artwork'}</option>
              {sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.phone}
                  {s.city ? ` · ${s.city}` : ''}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="space-y-1.5">
          <label className={LABEL}>Product *</label>
          <select className={FIELD} value={artworkId} onChange={(e) => setArtworkId(e.target.value)} disabled={!sellerId}>
            <option value="">{sellerId ? (artworks.length ? 'Choose an artwork' : 'No eligible artworks') : 'Choose a seller first'}</option>
            {artworks.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} · {formatInr(a.priceInr)}
                {a.resubmission ? ' · resubmission' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chosen ? (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-zinc-950 border border-neutral-200 dark:border-zinc-800">
          <SafeImage src={chosen.imageUrl} alt={chosen.title} className="w-14 h-14 rounded-lg object-cover" />
          <div className="text-xs">
            <p className="font-bold text-neutral-900 dark:text-white">{chosen.title}</p>
            <p className="text-neutral-500">
              {chosen.artistName} · accepted price {formatInr(chosen.priceInr)}
            </p>
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <label className={LABEL}>Pickup address *</label>
        <TextInput value={address.line1} onChange={setField('line1')} placeholder="House / street" />
        <TextInput value={address.line2 || ''} onChange={setField('line2')} placeholder="Landmark (optional)" />
        <div className="grid grid-cols-3 gap-2">
          <TextInput value={address.city} onChange={setField('city')} placeholder="City" />
          <TextInput value={address.state || ''} onChange={setField('state')} placeholder="State" />
          <TextInput value={address.pincode} onChange={(v) => setField('pincode')(v.replace(/\D/g, '').slice(0, 6))} placeholder="Pincode" inputMode="numeric" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={LABEL}>Delivery person</label>
          <select className={FIELD} value={personId} onChange={(e) => setPersonId(e.target.value)}>
            <option value="">Assign later</option>
            {people
              .filter((p) => p.isActive)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.activeTasks} active
                </option>
              ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className={LABEL}>Scheduled date</label>
          <input type="date" className={FIELD} value={scheduledFor} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setScheduledFor(e.target.value)} />
        </div>
      </div>
      <div className="space-y-1.5">
        <label className={LABEL}>Pickup instructions (seen by the courier)</label>
        <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2} />
      </div>
      <div className="space-y-1.5">
        <label className={LABEL}>Admin notes (internal)</label>
        <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={2} />
      </div>
      {error ? <p className="text-[11px] font-semibold text-rose-600">{error}</p> : null}
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className={SECONDARY_BUTTON}>
          Cancel
        </button>
        <button onClick={submit} disabled={busy} className={PRIMARY_BUTTON}>
          {busy ? 'Creating…' : 'Create pickup'}
        </button>
      </div>
    </Modal>
  );
};

const DeliveryTaskDrawer: React.FC<{
  id: string;
  people: DeliveryPerson[];
  onClose: () => void;
  onChanged: () => void;
  openVerification?: () => void;
}> = ({ id, people, onClose, onChanged, openVerification }) => {
  const [task, setTask] = useState<DeliveryTask | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [personId, setPersonId] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchDeliveryTaskApi(id).then((res) => (res.success && res.data ? setTask(res.data) : setError(res.message || 'Task not found')));
  }, [id]);
  useEffect(load, [load]);

  const canAssign = task && ['pending_assignment', 'assigned', 'accepted', 'arrived'].includes(task.status);
  const canCancel = task && ['pending_assignment', 'assigned', 'accepted', 'arrived'].includes(task.status);

  const assign = async () => {
    if (!personId) return;
    setBusy(true);
    const res = await assignDeliveryTaskApi(id, personId);
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not assign');
    toast.success(res.message || 'Assigned');
    setPersonId('');
    load();
    onChanged();
  };

  const cancel = async () => {
    if (cancelReason.trim().length < 3) return toast.error('Give a reason for cancelling');
    setBusy(true);
    const res = await cancelDeliveryTaskApi(id, cancelReason.trim());
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not cancel');
    toast.success('Pickup cancelled');
    setCancelling(false);
    load();
    onChanged();
  };

  return (
    <Drawer title={task?.taskNumber || 'Pickup'} subtitle={task ? `Created ${formatDateTime(task.createdAt)} by ${task.createdBy || 'admin'}` : ''} onClose={onClose}>
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {!task ? (
        !error && <SkeletonDrawer />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <StatusBadge status={task.status} size="md" />
            {task.status === 'delivered' && openVerification ? (
              <button onClick={openVerification} className={SECONDARY_BUTTON}>
                <ClipboardCheck size={14} /> Open product verification
              </button>
            ) : null}
          </div>
          <Panel title="Artwork">
            <div className="flex gap-3">
              <SafeImage src={task.artwork.imageUrl} alt={task.artwork.title} className="w-20 h-20 rounded-xl object-cover" />
              <div className="space-y-1">
                <p className="font-bold text-neutral-900 dark:text-white">{task.artwork.title}</p>
                <p className="text-xs text-neutral-500">{task.artwork.artistName}</p>
                <p className="text-xs">Accepted price {formatInr(task.artwork.priceInr)}</p>
                {task.credit ? (
                  <p className="text-xs text-amber-600 font-semibold">
                    Seller credit held: {formatInr(task.credit)} ({task.commissionPercent}% commission)
                  </p>
                ) : null}
              </div>
            </div>
          </Panel>
          <Panel title="Seller & pickup">
            <div className="space-y-2">
              <KeyValue label="Seller" value={task.seller.name} />
              <KeyValue label="Phone" value={task.seller.phone} />
              <KeyValue
                label="Address"
                value={`${task.pickupAddress.line1}${task.pickupAddress.line2 ? `, ${task.pickupAddress.line2}` : ''}, ${task.pickupAddress.city}${
                  task.pickupAddress.state ? `, ${task.pickupAddress.state}` : ''
                } ${task.pickupAddress.pincode}`}
              />
              <KeyValue label="Scheduled" value={task.scheduledFor ? formatDateTime(task.scheduledFor) : 'Not scheduled'} />
              <KeyValue label="Instructions" value={task.instructions || '—'} />
              <KeyValue label="Admin notes" value={task.adminNotes || '—'} />
              {task.cancelReason ? <KeyValue label="Cancelled because" value={task.cancelReason} /> : null}
            </div>
          </Panel>
          <Panel title="Delivery person">
            <p className="text-sm mb-3">
              {task.deliveryPerson ? (
                <>
                  <b>{task.deliveryPerson.name}</b> · {task.deliveryPerson.phone}
                </>
              ) : (
                <span className="text-amber-600 font-semibold">Not assigned</span>
              )}
            </p>
            {canAssign ? (
              <div className="flex gap-2">
                <select className={FIELD} value={personId} onChange={(e) => setPersonId(e.target.value)}>
                  <option value="">{task.deliveryPerson ? 'Reassign to…' : 'Assign to…'}</option>
                  {people
                    .filter((p) => p.isActive && p.id !== task.deliveryPersonId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.activeTasks} active
                      </option>
                    ))}
                </select>
                <button onClick={assign} disabled={!personId || busy} className={PRIMARY_BUTTON}>
                  {task.deliveryPerson ? 'Reassign' : 'Assign'}
                </button>
              </div>
            ) : null}
          </Panel>
          {task.pickupProof.length ? (
            <Panel title="Pickup proof">
              <div className="grid grid-cols-3 gap-2">
                {task.pickupProof.map((p, i) => (
                  <a key={i} href={p.url} target="_blank" rel="noreferrer">
                    <SafeImage src={p.url} alt={`Pickup proof ${i + 1}`} className="w-full aspect-square rounded-lg object-cover" />
                  </a>
                ))}
              </div>
            </Panel>
          ) : null}
          <Panel title="Status history">
            <Timeline items={task.history} />
          </Panel>
          <Panel title="Audit log">
            <AuditList items={task.audit} />
          </Panel>
          {canCancel ? (
            cancelling ? (
              <div className="space-y-2 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/5">
                <label className={LABEL}>Reason for cancelling *</label>
                <Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={2} />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setCancelling(false)} className={SECONDARY_BUTTON}>
                    Keep pickup
                  </button>
                  <button onClick={cancel} disabled={busy} className={DANGER_BUTTON}>
                    Cancel pickup
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setCancelling(true)} className={DANGER_BUTTON}>
                <XCircle size={14} /> Cancel pickup
              </button>
            )
          ) : null}
        </>
      )}
    </Drawer>
  );
};

const DeliveryPeopleModal: React.FC<{ people: DeliveryPerson[]; onClose: () => void; onChanged: () => void }> = ({ people, onClose, onChanged }) => {
  const [form, setForm] = useState({ name: '', phone: '', vehicle: '', zone: '' });
  const [busy, setBusy] = useState(false);

  const add = async () => {
    if (!form.name.trim() || !/^\+?\d{10,13}$/.test(form.phone.trim())) return toast.error('Enter a name and a valid phone number');
    setBusy(true);
    const res = await saveDeliveryPersonApi(form);
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not add');
    toast.success('Delivery person added');
    setForm({ name: '', phone: '', vehicle: '', zone: '' });
    onChanged();
  };

  const toggle = async (p: DeliveryPerson) => {
    const res = await saveDeliveryPersonApi({ isActive: !p.isActive }, p.id);
    if (!res.success) return toast.error(res.message || 'Could not update');
    onChanged();
  };

  return (
    <Modal title="Delivery people" onClose={onClose} wide>
      <p className="text-xs text-neutral-500">
        Couriers are stand-ins until a delivery provider is connected. In development they sign in at <span className="font-mono">/courier</span>.
      </p>
      <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
        {people.length ? (
          people.map((p) => (
            <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-neutral-900 dark:text-white">
                  {p.name} {p.isActive ? null : <span className="text-[11px] text-neutral-400 font-normal">(inactive)</span>}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {p.phone}
                  {p.vehicle ? ` · ${p.vehicle}` : ''}
                  {p.zone ? ` · ${p.zone}` : ''} · {p.activeTasks} active task{p.activeTasks === 1 ? '' : 's'}
                </p>
              </div>
              <button onClick={() => toggle(p)} className={p.isActive ? DANGER_BUTTON : SUCCESS_BUTTON}>
                {p.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          ))
        ) : (
          <p className="text-sm text-neutral-500 py-3">No delivery people yet.</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <TextInput value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} placeholder="Name" />
        <TextInput value={form.phone} onChange={(v) => setForm((f) => ({ ...f, phone: v }))} placeholder="Phone" inputMode="tel" />
        <TextInput value={form.vehicle} onChange={(v) => setForm((f) => ({ ...f, vehicle: v }))} placeholder="Vehicle (optional)" />
        <TextInput value={form.zone} onChange={(v) => setForm((f) => ({ ...f, zone: v }))} placeholder="Zone (optional)" />
      </div>
      <div className="flex justify-end">
        <button onClick={add} disabled={busy} className={PRIMARY_BUTTON}>
          <Plus size={14} /> Add delivery person
        </button>
      </div>
    </Modal>
  );
};

/* ───────────────────────────────────────────────── Product verification ── */

const CHECKLIST: [keyof Checklist, string][] = [
  ['matchesListing', 'Matches the listing photos'],
  ['conditionAsDeclared', 'Condition as declared'],
  ['dimensionsMatch', 'Dimensions match'],
  ['certificatePresent', 'Certificate / provenance present'],
  ['packagingIntact', 'Arrived without transit damage'],
];
const GRADES = ['', 'excellent', 'good', 'fair', 'poor', 'damaged'];
const NEXT_STEPS: [string, string][] = [
  ['return_to_seller', 'Return to seller'],
  ['resubmission_allowed', 'Allow resubmission'],
  ['under_dispute', 'Hold — under dispute'],
];

/**
 * @route /product-verification
 * Physical inspection after delivery. Approving releases the seller's held
 * credit; rejecting reverses it.
 */
export const ProductVerificationPage: React.FC = () => {
  const list = useServerList<PhysicalReview, VerificationSummary>(fetchVerificationsApi, fetchVerificationSummaryApi, 'open');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const s = list.summary;

  const columns: Column<PhysicalReview>[] = [
    {
      key: 'artwork',
      header: 'Artwork',
      accessor: (r) => (
        <div className="flex items-center gap-2.5 min-w-[200px]">
          <SafeImage src={r.artwork?.imageUrl || ''} alt={r.artwork?.title || ''} className="w-10 h-10 rounded-lg object-cover" />
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">{r.artwork?.title}</p>
            <p className="text-[11px] text-neutral-500">
              {r.task?.taskNumber}
              {r.attempt > 1 ? ` · attempt ${r.attempt}` : ''}
            </p>
          </div>
        </div>
      ),
    },
    { key: 'seller', header: 'Seller', accessor: (r) => <span className="text-xs">{r.seller?.name}</span> },
    { key: 'declared', header: 'Declared price', accessor: (r) => <span className="text-xs">{formatInr(r.artwork?.declaredPriceInr)}</span> },
    { key: 'credit', header: 'Seller credit', accessor: (r) => <span className="text-xs font-bold">{formatInr(r.amount)}</span> },
    { key: 'received', header: 'Received', accessor: (r) => <span className="text-[11px] text-neutral-500">{formatDateTime(r.task?.deliveredAt || r.createdAt)}</span> },
    { key: 'status', header: 'Status', accessor: (r) => <StatusBadge status={r.status === 'awaiting_review' ? 'pending' : r.status === 'under_inspection' ? 'in_review' : r.status} /> },
  ];

  if (selectedId) {
    return (
      <VerificationDetail
        id={selectedId}
        back={() => {
          setSelectedId(null);
          list.reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Header
        title="Product Verification"
        description="Artworks delivered to the review location. Inspect each piece against its listing before the seller's held credit becomes withdrawable."
      >
        <button onClick={list.reload} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
      </Header>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard title="In transit" value={s?.inTransit ?? '—'} hint="Picked up, not yet delivered" />
        <StatCard title="Awaiting review" value={s?.awaitingReview ?? '—'} active={list.status === 'awaiting_review'} onClick={() => list.setStatus('awaiting_review')} />
        <StatCard title="Under inspection" value={s?.underInspection ?? '—'} active={list.status === 'under_inspection'} onClick={() => list.setStatus('under_inspection')} />
        <StatCard title="Approved" value={s?.approved ?? '—'} active={list.status === 'approved'} onClick={() => list.setStatus('approved')} />
        <StatCard title="Rejected" value={s?.rejected ?? '—'} active={list.status === 'rejected'} onClick={() => list.setStatus('rejected')} />
        <StatCard title="Credit held" value={s ? formatInr(s.lockedAmount) : '—'} hint="Awaiting a decision" active={list.status === 'open'} onClick={() => list.setStatus('open')} />
      </div>
      {list.error ? (
        <ErrorNotice message={list.error} onRetry={list.reload} />
      ) : (
        <Panel
          title={list.status === 'open' ? 'Open reviews' : list.status ? `${label(list.status)}` : 'All reviews'}
          aside={
            <button onClick={() => list.setStatus('')} className="text-[11px] font-bold text-gold-600">
              Show all
            </button>
          }
        >
          <DataTable
            data={list.rows}
            columns={columns}
            isLoading={list.isLoading}
            serverSide
            totalCount={list.total}
            pageSize={PAGE_SIZE}
            onSearchChange={list.setSearch}
            initialSearch={list.search}
            initialPage={list.page}
            onPageChange={list.setPage}
            searchPlaceholder="Search artwork, artist or seller"
            onRowClick={(r) => setSelectedId(r.id)}
            emptyState={<EmptyState icon={ClipboardCheck} title="Nothing to inspect" description="Artworks appear here when a courier delivers them to the review location." />}
          />
        </Panel>
      )}
    </div>
  );
};

const VerificationDetail: React.FC<{ id: string; back: () => void }> = ({ id, back }) => {
  const [review, setReview] = useState<PhysicalReview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [grade, setGrade] = useState('');
  const [notes, setNotes] = useState('');
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [nextStep, setNextStep] = useState('return_to_seller');
  const [busy, setBusy] = useState(false);
  const [activeImage, setActiveImage] = useState('');

  const load = useCallback(() => {
    fetchVerificationApi(id).then((res) => {
      if (!res.success || !res.data) return setError(res.message || 'Review not found');
      setReview(res.data);
      setChecklist(res.data.checklist);
      setGrade(res.data.conditionGrade || '');
      setNotes(res.data.inspectionNotes || '');
      setActiveImage(res.data.artwork?.imageUrl || '');
    });
  }, [id]);
  useEffect(load, [load]);

  const open = review && ['awaiting_review', 'under_inspection'].includes(review.status);
  const inspection = { checklist: checklist || undefined, conditionGrade: grade, inspectionNotes: notes };

  const save = async () => {
    setBusy(true);
    const res = await saveInspectionApi(id, inspection);
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not save');
    toast.success('Inspection saved');
    load();
  };

  const decide = async () => {
    if (decision === 'reject' && reason.trim().length < 5) return toast.error('Give the seller a clear reason');
    setBusy(true);
    const res =
      decision === 'approve'
        ? await approveVerificationApi(id, { ...inspection, note: note.trim() })
        : await rejectVerificationApi(id, { ...inspection, reason: reason.trim(), nextStep });
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not record the decision');
    toast.success(res.message || 'Saved');
    setDecision(null);
    load();
  };

  if (error) return <ErrorNotice message={error} onRetry={load} />;
  if (!review || !checklist) return <SkeletonDetail />;
  const a = review.artwork;
  const images = [a?.imageUrl, ...(a?.additionalImages || [])].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <Header title={a?.title || 'Artwork'} description={`${a?.artistName || ''} · ${review.task?.taskNumber || ''}${review.attempt > 1 ? ` · attempt ${review.attempt}` : ''}`}>
        <button onClick={back} className={SECONDARY_BUTTON}>
          ← Back to list
        </button>
        {open ? (
          <>
            <button onClick={() => setDecision('reject')} className={DANGER_BUTTON}>
              <XCircle size={14} /> Reject
            </button>
            <button onClick={() => setDecision('approve')} className={PRIMARY_BUTTON}>
              <CheckCircle2 size={14} /> Approve
            </button>
          </>
        ) : null}
      </Header>
      <div className="flex items-center gap-3">
        <StatusBadge status={review.status} size="md" />
        <span className="text-sm">
          Seller credit <b>{formatInr(review.amount)}</b>{' '}
          <span className="text-neutral-500">
            ({review.status === 'approved' ? 'released' : review.status === 'rejected' ? 'reversed' : 'held'} · {review.commissionPercent}% commission)
          </span>
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            {activeImage ? (
              <SafeImage src={activeImage} alt={a?.title || ''} className="w-full max-h-[420px] object-contain" />
            ) : (
              <div className="h-60 flex items-center justify-center text-neutral-400">
                <ImageOff />
              </div>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {images.map((src) => (
              <button key={src} onClick={() => setActiveImage(src)} className={`rounded-lg overflow-hidden border-2 ${activeImage === src ? 'border-gold-500' : 'border-transparent'}`}>
                <SafeImage src={src} alt="" className="w-16 h-16 object-cover" />
              </button>
            ))}
          </div>
          <Panel title="Pickup proof (courier photos)">
            {review.task?.pickupProof.length ? (
              <div className="grid grid-cols-3 gap-2">
                {review.task.pickupProof.map((p, i) => (
                  <button key={i} onClick={() => setActiveImage(p.url)}>
                    <SafeImage src={p.url} alt={`Pickup proof ${i + 1}`} className="w-full aspect-square rounded-lg object-cover" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">No photos.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Listing">
            <div className="space-y-2">
              <KeyValue label="Category / medium" value={`${a?.category || '—'} · ${a?.medium || '—'}`} />
              <KeyValue label="Dimensions" value={a?.dimensions || '—'} />
              <KeyValue label="Year" value={a?.year || '—'} />
              <KeyValue label="Declared condition" value={a?.condition || '—'} />
              <KeyValue label="Certificate" value={a?.certificateUrl ? <a className="text-gold-600 underline" href={a.certificateUrl} target="_blank" rel="noreferrer">{a.certificateNumber || 'View'}</a> : a?.certificateNumber || '—'} />
              <KeyValue label="Declared (accepted) price" value={formatInr(a?.declaredPriceInr)} />
            </div>
          </Panel>
          <Panel title="Seller">
            <div className="space-y-2">
              <KeyValue label="Name" value={review.seller?.name || '—'} />
              <KeyValue label="Phone" value={review.seller?.phone || '—'} />
              <KeyValue label="Location" value={[review.seller?.city, review.seller?.state].filter(Boolean).join(', ') || '—'} />
              <KeyValue label="Received" value={formatDateTime(review.task?.deliveredAt)} />
            </div>
          </Panel>
          <Panel title="Condition checklist">
            <div className="space-y-2">
              {CHECKLIST.map(([key, text]) => (
                <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!open}
                    checked={checklist[key]}
                    onChange={(e) => setChecklist((c) => (c ? { ...c, [key]: e.target.checked } : c))}
                    className="accent-amber-600 w-4 h-4"
                  />
                  {text}
                </label>
              ))}
              <div className="pt-2 space-y-1.5">
                <label className={LABEL}>Condition grade</label>
                <select className={FIELD} value={grade} disabled={!open} onChange={(e) => setGrade(e.target.value)}>
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g ? label(g) : 'Not graded'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Inspection notes</label>
                <Textarea value={notes} disabled={!open} onChange={(e) => setNotes(e.target.value)} rows={3} />
              </div>
              {open ? (
                <div className="flex justify-end">
                  <button onClick={save} disabled={busy} className={SECONDARY_BUTTON}>
                    Save inspection
                  </button>
                </div>
              ) : null}
            </div>
          </Panel>
          {review.status !== 'awaiting_review' && review.status !== 'under_inspection' ? (
            <Panel title="Decision">
              <div className="space-y-2">
                <KeyValue label="By" value={review.reviewerEmail || '—'} />
                <KeyValue label="At" value={formatDateTime(review.decidedAt)} />
                {review.decisionNote ? <KeyValue label="Note" value={review.decisionNote} /> : null}
                {review.rejectionReason ? <KeyValue label="Reason" value={review.rejectionReason} /> : null}
                {review.nextStep ? <KeyValue label="Next step" value={label(review.nextStep)} /> : null}
              </div>
            </Panel>
          ) : null}
          {review.previousAttempts?.length ? (
            <Panel title="Previous attempts">
              {review.previousAttempts.map((p) => (
                <div key={p._id} className="text-xs py-1.5">
                  Attempt {p.attempt}: <StatusBadge status={p.status} /> {p.rejectionReason ? `— ${p.rejectionReason}` : ''}
                </div>
              ))}
            </Panel>
          ) : null}
          <Panel title="Pickup history">
            <Timeline items={review.taskHistory || []} />
          </Panel>
          <Panel title="Audit log">
            <AuditList items={review.audit} />
          </Panel>
        </div>
      </div>

      {decision ? (
        <Modal title={decision === 'approve' ? 'Approve artwork' : 'Reject artwork'} onClose={() => setDecision(null)}>
          {decision === 'approve' ? (
            <>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                {formatInr(review.amount)} moves from held to the seller's available balance. HandiMade takes ownership of the artwork.
              </p>
              <div className="space-y-1.5">
                <label className={LABEL}>Note (optional)</label>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                The held {formatInr(review.amount)} is reversed and the artwork is taken off the storefront. The seller sees your reason.
              </p>
              <div className="space-y-1.5">
                <label className={LABEL}>Reason *</label>
                <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>What happens next</label>
                <select className={FIELD} value={nextStep} onChange={(e) => setNextStep(e.target.value)}>
                  {NEXT_STEPS.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={() => setDecision(null)} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button onClick={decide} disabled={busy} className={decision === 'approve' ? PRIMARY_BUTTON : DANGER_BUTTON}>
              {busy ? 'Saving…' : decision === 'approve' ? 'Approve and release credit' : 'Reject and reverse credit'}
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};

/* ───────────────────────────────────────────────── Withdrawal requests ── */

const WITHDRAWAL_CARDS: [keyof WithdrawalSummary, string, string][] = [
  ['pending', 'pending', 'Pending'],
  ['underReview', 'under_review', 'Under review'],
  ['approved', 'approved', 'Approved'],
  ['processing', 'processing', 'Processing'],
  ['paid', 'paid', 'Paid'],
  ['rejected', 'rejected', 'Rejected'],
  ['failed', 'failed', 'Failed'],
];

/** Which buttons a request in each state offers. */
const ACTIONS_FOR: Record<string, WithdrawalAction[]> = {
  pending: ['review', 'approve', 'reject'],
  under_review: ['approve', 'reject'],
  approved: ['processing', 'paid', 'reject', 'failed'],
  processing: ['paid', 'failed'],
};
const ACTION_LABEL: Record<WithdrawalAction, string> = {
  review: 'Mark under review',
  approve: 'Approve',
  processing: 'Mark processing',
  paid: 'Mark as paid',
  reject: 'Reject',
  failed: 'Mark as failed',
};

/**
 * @route /withdrawal-requests
 * Seller withdrawals. Money is moved outside HandiMade (bank transfer); this page
 * records each step. "Paid" needs the bank reference of a completed transfer.
 */
export const WithdrawalRequestsPage: React.FC = () => {
  const list = useServerList<AdminWithdrawal, WithdrawalSummary>(fetchWithdrawalsApi, fetchWithdrawalSummaryApi, '');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const s = list.summary;

  const columns: Column<AdminWithdrawal>[] = [
    {
      key: 'request',
      header: 'Request',
      accessor: (r) => (
        <div>
          <p className="text-xs font-mono font-bold text-neutral-900 dark:text-white">{r.requestNumber}</p>
          <p className="text-[11px] text-neutral-500">{formatDateTime(r.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'seller',
      header: 'Seller',
      accessor: (r) => (
        <div>
          <p className="text-xs font-semibold">{r.seller?.name || '—'}</p>
          <p className="text-[11px] text-neutral-500">{r.seller?.phone}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      accessor: (r) => (
        <div>
          <p className="text-sm font-bold">{formatInr(r.amount)}</p>
          {r.fee ? <p className="text-[11px] text-neutral-500">pay {formatInr(r.payable)} after fee</p> : null}
        </div>
      ),
    },
    {
      key: 'bank',
      header: 'Bank',
      accessor: (r) => (
        <div className="text-[11px] font-mono text-neutral-600 dark:text-neutral-300">
          <p>{r.bank.accountHolder}</p>
          <p>
            {r.bank.accountMasked} · {r.bank.ifsc}
          </p>
        </div>
      ),
    },
    { key: 'status', header: 'Status', accessor: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Withdrawal Requests"
        description="Seller payouts from approved credit. The amount is reserved in the seller's wallet until you mark it paid (with the bank reference), reject it or mark it failed."
      >
        <button onClick={list.reload} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
      </Header>
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {WITHDRAWAL_CARDS.map(([key, status, title]) => (
          <StatCard
            key={key}
            title={title}
            value={s ? formatInr(s[key].amount) : '—'}
            hint={s ? `${s[key].count} request${s[key].count === 1 ? '' : 's'}` : ''}
            active={list.status === status}
            onClick={() => list.setStatus(status)}
          />
        ))}
      </div>
      {list.error ? (
        <ErrorNotice message={list.error} onRetry={list.reload} />
      ) : (
        <Panel
          title={list.status === 'open' ? 'Needs action' : list.status ? label(list.status) : 'All requests'}
          aside={
            <div className="flex gap-3">
              <button onClick={() => list.setStatus('open')} className="text-[11px] font-bold text-gold-600">
                Needs action
              </button>
              <button onClick={() => list.setStatus('')} className="text-[11px] font-bold text-gold-600">
                Show all
              </button>
            </div>
          }
        >
          <DataTable
            data={list.rows}
            columns={columns}
            isLoading={list.isLoading}
            serverSide
            totalCount={list.total}
            pageSize={PAGE_SIZE}
            onSearchChange={list.setSearch}
            initialSearch={list.search}
            initialPage={list.page}
            onPageChange={list.setPage}
            searchPlaceholder="Search request number or seller"
            onRowClick={(r) => setSelectedId(r.id)}
            emptyState={<EmptyState icon={Banknote} title="No withdrawal requests" description="Sellers' requests appear here as soon as they are submitted." />}
          />
        </Panel>
      )}
      {selectedId ? <WithdrawalDrawer id={selectedId} onClose={() => setSelectedId(null)} onChanged={list.reload} /> : null}
    </div>
  );
};

const WithdrawalDrawer: React.FC<{ id: string; onClose: () => void; onChanged: () => void }> = ({ id, onClose, onChanged }) => {
  const [r, setR] = useState<AdminWithdrawal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<WithdrawalAction | null>(null);
  const [remarks, setRemarks] = useState('');
  const [reference, setReference] = useState('');
  const [confirmNoTransfer, setConfirmNoTransfer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bank, setBank] = useState<{ accountHolder: string; accountNumber: string; ifsc: string; bankName: string } | null>(null);

  const load = useCallback(() => {
    fetchWithdrawalApi(id).then((res) => (res.success && res.data ? setR(res.data) : setError(res.message || 'Not found')));
  }, [id]);
  useEffect(load, [load]);

  const reveal = async () => {
    const res = await revealWithdrawalBankApi(id);
    if (!res.success || !res.data) return toast.error(res.message || 'Could not reveal');
    setBank(res.data);
  };

  const submit = async () => {
    if (!action) return;
    if (action === 'reject' && remarks.trim().length < 5) return toast.error('Give the seller a reason');
    if (action === 'paid' && reference.trim().length < 6) return toast.error('Enter the bank / UTR reference');
    if (action === 'failed' && (remarks.trim().length < 5 || !confirmNoTransfer)) {
      return toast.error('Describe the failure and confirm no money reached the seller');
    }
    setBusy(true);
    const res = await actOnWithdrawalApi(id, action, {
      remarks: remarks.trim() || undefined,
      reason: remarks.trim() || undefined,
      paymentReference: reference.trim() || undefined,
      confirmNoTransfer: action === 'failed' ? confirmNoTransfer : undefined,
    });
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not update');
    toast.success(res.message || 'Updated');
    setAction(null);
    setBank(null);
    load();
    onChanged();
  };

  const startAction = (a: WithdrawalAction) => {
    setRemarks('');
    setReference('');
    setConfirmNoTransfer(false);
    setAction(a);
  };

  return (
    <Drawer title={r?.requestNumber || 'Withdrawal'} subtitle={r ? `Requested ${formatDateTime(r.createdAt)}` : ''} onClose={onClose}>
      {error ? <ErrorNotice message={error} onRetry={load} /> : null}
      {!r ? (
        !error && <SkeletonDrawer />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <StatusBadge status={r.status} size="md" />
            {r.paymentReference ? <span className="text-xs font-mono text-emerald-600">Ref {r.paymentReference}</span> : null}
          </div>
          <Panel title="Amount">
            <div className="space-y-2">
              <KeyValue label="Requested" value={<b>{formatInr(r.amount)}</b>} />
              <KeyValue label="Fee" value={formatInr(r.fee)} />
              <KeyValue label="To transfer" value={<b className="text-emerald-600">{formatInr(r.payable)}</b>} />
              <KeyValue label="Expected by" value={formatDateTime(r.expectedBy)} />
            </div>
          </Panel>
          <Panel title="Seller">
            <div className="space-y-2">
              <KeyValue label="Name" value={r.seller?.name || '—'} />
              <KeyValue label="Phone / email" value={`${r.seller?.phone || ''} · ${r.seller?.email || ''}`} />
              {r.sellerBalances ? (
                <KeyValue
                  label="Wallet now"
                  value={`available ${formatInr(r.sellerBalances.available)} · reserved ${formatInr(r.sellerBalances.reserved)} · held ${formatInr(r.sellerBalances.locked)}`}
                />
              ) : null}
              {r.sellerRemarks ? <KeyValue label="Seller remarks" value={r.sellerRemarks} /> : null}
            </div>
          </Panel>
          <Panel title="Bank account">
            <div className="space-y-2">
              <KeyValue label="Holder" value={r.bank.accountHolder} />
              <KeyValue label="Account" value={<span className="font-mono">{bank ? bank.accountNumber : r.bank.accountMasked}</span>} />
              <KeyValue label="IFSC" value={<span className="font-mono">{r.bank.ifsc}</span>} />
              <KeyValue label="Bank" value={r.bank.bankName || '—'} />
              {['approved', 'processing'].includes(r.status) && !bank ? (
                <button onClick={reveal} className={SECONDARY_BUTTON}>
                  <ShieldCheck size={14} /> Reveal full account number (logged)
                </button>
              ) : null}
            </div>
          </Panel>
          {(ACTIONS_FOR[r.status] || []).length ? (
            <div className="flex flex-wrap gap-2">
              {ACTIONS_FOR[r.status].map((a) => (
                <button
                  key={a}
                  onClick={() => startAction(a)}
                  className={a === 'paid' || a === 'approve' ? SUCCESS_BUTTON : a === 'reject' || a === 'failed' ? DANGER_BUTTON : SECONDARY_BUTTON}
                >
                  {ACTION_LABEL[a]}
                </button>
              ))}
            </div>
          ) : null}
          {r.adminRemarks ? (
            <Panel title="Admin remarks">
              <p className="text-sm">{r.adminRemarks}</p>
            </Panel>
          ) : null}
          <Panel title="Status history">
            <Timeline items={r.history} />
          </Panel>
          <Panel title="Ledger entries">
            {r.ledger?.length ? (
              r.ledger.map((t) => (
                <div key={t.txnId} className="py-1.5 text-[11px] flex justify-between gap-2">
                  <span>
                    <span className="font-mono">{t.txnId}</span> · {label(t.type)}
                  </span>
                  <span className="font-bold">{formatInr(t.amount)}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-neutral-500">None.</p>
            )}
          </Panel>
          <Panel title="Audit log">
            <AuditList items={r.audit} />
          </Panel>
        </>
      )}

      {action && r ? (
        <Modal title={`${ACTION_LABEL[action]} · ${formatInr(r.amount)}`} onClose={() => setAction(null)}>
          {action === 'paid' ? (
            <>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                Only mark paid after the bank confirms the transfer of {formatInr(r.payable)} to {r.bank.accountMasked}. This cannot be undone.
              </p>
              <div className="space-y-1.5">
                <label className={LABEL}>Bank / UTR reference *</label>
                <TextInput value={reference} onChange={setReference} placeholder="e.g. UTR from your bank statement" />
              </div>
            </>
          ) : null}
          {action === 'failed' ? (
            <label className="flex items-start gap-2 text-xs cursor-pointer p-3 rounded-xl bg-rose-500/5 border border-rose-500/30">
              <input type="checkbox" checked={confirmNoTransfer} onChange={(e) => setConfirmNoTransfer(e.target.checked)} className="mt-0.5 accent-rose-600" />
              I confirmed with the bank that no money reached the seller. The amount will return to their available balance.
            </label>
          ) : null}
          {action === 'reject' ? <p className="text-xs text-neutral-600 dark:text-neutral-400">The reserved amount returns to the seller's available balance.</p> : null}
          <div className="space-y-1.5">
            <label className={LABEL}>{action === 'reject' ? 'Reason for the seller *' : action === 'failed' ? 'What failed *' : 'Remarks (optional)'}</label>
            <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={2} />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setAction(null)} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button onClick={submit} disabled={busy} className={action === 'reject' || action === 'failed' ? DANGER_BUTTON : PRIMARY_BUTTON}>
              {busy ? 'Saving…' : ACTION_LABEL[action]}
            </button>
          </div>
        </Modal>
      ) : null}
    </Drawer>
  );
};
