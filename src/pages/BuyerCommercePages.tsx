import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  CreditCard,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ReceiptText,
  Search,
  Truck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, Select, TextInput, Textarea } from '../components/forms/FormComponents';
import {
  BuyerRow,
  CommerceOrderRow,
  AdminPaymentRow,
  HeldArtworkRow,
  fetchBuyersApi,
  fetchBuyerByIdApi,
  setBuyerBlockedApi,
  fetchCommerceOrdersApi,
  fetchCommerceOrderApi,
  updateCommerceOrderStatusApi,
  refundCommerceOrderApi,
  fetchCommerceOrderInvoiceApi,
  fetchPaymentsLedgerApi,
  fetchHeldArtworksApi,
} from '../services/api';

const PAGE_SIZE = 20;

const ORDER_STATUSES = [
  'pending_payment',
  'payment_failed',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'delivered',
  'completed',
  'cancelled',
  'return_requested',
  'returned',
  'refunded',
];

const PAYMENT_STATUSES = ['created', 'captured', 'failed', 'refunded', 'partially_refunded'];

interface CommerceNav {
  openBuyer: (id: string) => void;
  openOrder: (id: string) => void;
}

export function formatUsd(value?: number | null): string {
  if (value === undefined || value === null || !Number.isFinite(value)) return '—';
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** The gateway charges in a local currency; the panel quotes in USD, so show both. */
function formatSettlement(amounts: CommerceOrderRow['amounts']): string {
  if (!amounts || !amounts.chargeMinor) return '—';
  const minorPerUnit = amounts.currency === 'USD' ? 100 : Math.round((amounts.fxRate || 1) * 100);
  const charged = amounts.chargeMinor / minorPerUnit;
  return `${charged.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${amounts.currency}`;
}

function addressLine(address?: Record<string, any> | null): string {
  if (!address || !address.line1) return '—';
  const parts = [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter((part) => String(part || '').trim());
  return parts.join(', ');
}

export const ErrorNotice: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
    <AlertTriangle size={18} className="text-rose-500 shrink-0" />
    <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex-1 leading-relaxed">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-1.5"
      >
        <RefreshCw size={13} /> Retry
      </button>
    )}
  </div>
);

export const Panel: React.FC<{ title: string; children: React.ReactNode; aside?: React.ReactNode }> = ({ title, children, aside }) => (
  <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-5 space-y-4">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

export const KeyValue: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5 border-b border-neutral-100 dark:border-zinc-800 last:border-0">
    <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{label}</span>
    <span className="text-xs font-bold text-neutral-900 dark:text-white text-right">{value}</span>
  </div>
);

/**
 * @route /buyers
 */
export const BuyersPage: React.FC<CommerceNav> = ({ openBuyer }) => {
  const [buyers, setBuyers] = useState<BuyerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [blockTarget, setBlockTarget] = useState<BuyerRow | null>(null);
  const [isBlocking, setIsBlocking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchBuyersApi({ page, limit: PAGE_SIZE, search, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setBuyers(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else {
        setBuyers([]);
        setTotal(0);
        setError(res.message || 'Failed to load buyers');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  const confirmBlock = async () => {
    if (!blockTarget) return;
    setIsBlocking(true);
    const res = await setBuyerBlockedApi(blockTarget.id, !blockTarget.isBlocked);
    setIsBlocking(false);
    if (res.success) {
      toast.success(res.message || 'Buyer updated');
      setBlockTarget(null);
      setReloadKey((key) => key + 1);
    } else {
      toast.error(res.message || 'Failed to update buyer');
    }
  };

  const columns: Column<BuyerRow>[] = [
    {
      key: 'name',
      header: 'Buyer',
      sortable: true,
      sortValue: (b) => b.name || '',
      accessor: (b) => (
        <div className="flex items-center gap-3">
          <SafeImage src={b.avatar} alt={b.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover" />
          <div className="min-w-0">
            <p className="font-bold text-neutral-900 dark:text-white truncate">{b.name}</p>
            <p className="text-[11px] text-neutral-400 truncate">{b.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      accessor: (b) => <span className="font-mono text-xs text-neutral-600 dark:text-neutral-300">{b.phone || '—'}</span>,
    },
    {
      key: 'orderCount',
      header: 'Paid Orders',
      sortable: true,
      sortValue: (b) => b.orderCount,
      accessor: (b) => <span className="font-bold text-neutral-900 dark:text-white">{b.orderCount}</span>,
    },
    {
      key: 'totalSpentUsd',
      header: 'Lifetime Value',
      sortable: true,
      sortValue: (b) => b.totalSpentUsd,
      accessor: (b) => (
        <span className="font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(b.totalSpentUsd)}</span>
      ),
    },
    {
      key: 'lastOrderAt',
      header: 'Last Order',
      sortable: true,
      sortValue: (b) => b.lastOrderAt || '',
      accessor: (b) => <span className="text-xs text-neutral-500">{formatDateTime(b.lastOrderAt)}</span>,
    },
    {
      key: 'savedCount',
      header: 'Saved / Cart',
      accessor: (b) => (
        <span className="text-xs text-neutral-600 dark:text-neutral-300">
          {b.savedCount} saved · {b.cartCount} in cart
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Account',
      filterValues: ['active', 'blocked'],
      filterFn: (b, val) => (val === 'blocked' ? b.isBlocked : !b.isBlocked),
      accessor: (b) => <StatusBadge status={b.isBlocked ? 'blocked' : 'active'} />,
    },
    {
      key: 'createdAt',
      header: 'Joined',
      sortable: true,
      sortValue: (b) => b.createdAt,
      accessor: (b) => <span className="text-xs text-neutral-500">{formatDateTime(b.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Accounts</h1>
          <p className="text-xs text-neutral-500">
            Every registered Kalivo buyer with real order counts and lifetime value, read live from the commerce database.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setReloadKey((key) => key + 1)}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : (
        <DataTable
          data={buyers}
          columns={columns}
          title="Registered Buyers"
          description={`${total} buyer account${total === 1 ? '' : 's'} in total`}
          searchPlaceholder="Search by name, email or phone..."
          serverSide
          totalCount={total}
          pageSize={PAGE_SIZE}
          isLoading={isLoading}
          onSearchChange={setSearch}
          onFilterChange={(filters) => setStatus(filters.status || '')}
          onPageChange={setPage}
          onRowClick={(b) => openBuyer(b.id)}
          emptyState={
            <EmptyState
              icon={Users}
              title="No buyers match this view"
              description="Adjust the search or account filter. Buyers appear here as soon as they register on the Kalivo app."
            />
          }
          actions={(b) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => openBuyer(b.id)}
                title="Open buyer profile"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              >
                <Eye size={15} />
              </button>
              <button
                onClick={() => setBlockTarget(b)}
                title={b.isBlocked ? 'Unblock buyer' : 'Block buyer'}
                className={`p-1.5 rounded-lg transition-colors ${
                  b.isBlocked
                    ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                    : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500'
                }`}
              >
                {b.isBlocked ? <CheckCircle2 size={15} /> : <Ban size={15} />}
              </button>
            </div>
          )}
        />
      )}

      <ConfirmationModal
        isOpen={!!blockTarget}
        onClose={() => setBlockTarget(null)}
        onConfirm={confirmBlock}
        loading={isBlocking}
        variant={blockTarget?.isBlocked ? 'info' : 'danger'}
        title={blockTarget?.isBlocked ? ' Unblock this buyer' : 'Block this buyer'}
        message={
          blockTarget?.isBlocked
            ? `${blockTarget.name} will be able to sign in and buy again.`
            : `${blockTarget?.name} will be signed out and blocked from logging in until you unblock them. Existing orders are not touched.`
        }
        confirmLabel={blockTarget?.isBlocked ? 'Unblock buyer' : 'Block buyer'}
      />
    </div>
  );
};

interface BuyerDetailRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  isBlocked: boolean;
  newsletterOptIn: boolean;
  createdAt: string;
  addresses: Array<Record<string, any>>;
  savedArtworks: string[];
  orders: CommerceOrderRow[];
  payments: Array<Record<string, any>>;
}

/**
 * @route /buyer-details
 */
export const BuyerDetailsPage: React.FC<Pick<CommerceNav, 'openOrder'> & { buyerId: string | null; back: () => void }> = ({
  buyerId,
  openOrder,
  back,
}) => {
  const [buyer, setBuyer] = useState<BuyerDetailRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [isBlocking, setIsBlocking] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!buyerId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchBuyerByIdApi(buyerId).then((res) => {
      if (cancelled) return;
      if (res.success) setBuyer(res.data as BuyerDetailRow);
      else setError(res.message || 'Failed to load this buyer');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [buyerId, reloadKey]);

  const toggleBlocked = async () => {
    if (!buyer) return;
    setIsBlocking(true);
    const res = await setBuyerBlockedApi(buyer.id, !buyer.isBlocked);
    setIsBlocking(false);
    setConfirming(false);
    if (res.success) {
      toast.success(res.message || 'Buyer updated');
      setReloadKey((key) => key + 1);
    } else {
      toast.error(res.message || 'Failed to update buyer');
    }
  };

  if (!buyerId) {
    return (
      <EmptyState
        icon={Users}
        title="No buyer selected"
        description="Open a buyer from the Buyer Accounts list to see their profile, addresses, orders and payments."
      />
    );
  }

  if (isLoading) {
    return <p className="text-xs font-semibold text-neutral-500">Loading buyer profile…</p>;
  }

  if (error || !buyer) {
    return (
      <div className="space-y-4">
        <button onClick={back} className="text-xs font-bold text-neutral-500 hover:text-gold-500 flex items-center gap-1.5">
          <ArrowLeft size={14} /> Back to buyers
        </button>
        <ErrorNotice message={error || 'This buyer could not be loaded.'} onRetry={() => setReloadKey((key) => key + 1)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={back} className="text-xs font-bold text-neutral-500 hover:text-gold-500 flex items-center gap-1.5">
        <ArrowLeft size={14} /> Back to buyers
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <SafeImage src={buyer.avatar} alt={buyer.name} fallbackType="avatar" className="w-14 h-14 rounded-2xl object-cover" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white truncate">{buyer.name}</h1>
              <StatusBadge status={buyer.isBlocked ? 'blocked' : 'active'} />
            </div>
            <p className="text-xs text-neutral-500 flex items-center gap-3 flex-wrap mt-1">
              <span className="flex items-center gap-1">
                <Mail size={12} /> {buyer.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone size={12} /> {buyer.phone || 'no phone on file'}
              </span>
              <span>Joined {formatDateTime(buyer.createdAt)}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setConfirming(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
              buyer.isBlocked
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 hover:bg-emerald-500/20'
                : 'border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
            }`}
          >
            {buyer.isBlocked ? <CheckCircle2 size={15} /> : <Ban size={15} />}
            {buyer.isBlocked ? 'Unblock buyer' : 'Block buyer'}
          </button>
        </div>
      </div>

      {buyer.isBlocked && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 flex items-start gap-3">
          <Ban size={18} className="text-rose-500 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
            This account is blocked. The buyer cannot sign in, but their existing orders and payments stay exactly as they are.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Saved artwork & newsletter">
          <KeyValue label="Saved artworks" value={buyer.savedArtworks?.length || 0} />
          <KeyValue label="Saved addresses" value={buyer.addresses?.length || 0} />
          <KeyValue label="Newsletter" value={buyer.newsletterOptIn ? 'Subscribed' : 'Not subscribed'} />
          <KeyValue label="Paid orders" value={buyer.orders?.filter((o) => !['pending_payment', 'payment_failed', 'cancelled'].includes(o.status)).length || 0} />
          <KeyValue
            label="Lifetime value"
            value={formatUsd(
              (buyer.orders || [])
                .filter((o) => !['pending_payment', 'payment_failed', 'cancelled'].includes(o.status))
                .reduce((sum, o) => sum + (o.amounts?.totalUsd || 0), 0)
            )}
          />
        </Panel>

        <Panel title="Addresses on file">
          {buyer.addresses?.length ? (
            <div className="space-y-3">
              {buyer.addresses.map((address, index) => (
                <div key={address._id || index} className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-neutral-900 dark:text-white">
                      <MapPin size={13} className="text-gold-500" /> {address.recipient || 'Unnamed recipient'}
                    </span>
                    <span className="text-[10px] font-semibold uppercase text-neutral-400">{address.label || 'Address'}</span>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">{addressLine(address)}</p>
                  <p className="text-[11px] text-neutral-400 mt-1 font-mono">{address.phone || '—'}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-500">This buyer has not saved an address yet.</p>
          )}
        </Panel>
      </div>

      <Panel title={`Orders (${buyer.orders?.length || 0} most recent)`}>
        {buyer.orders?.length ? (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-neutral-400">
                  <th className="px-2 py-2">Order</th>
                  <th className="px-2 py-2">Items</th>
                  <th className="px-2 py-2">Total</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Placed</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {buyer.orders.map((order) => (
                  <tr key={order.id} className="border-t border-neutral-100 dark:border-zinc-800 text-xs">
                    <td className="px-2 py-2 font-mono font-bold text-neutral-900 dark:text-white">{order.orderNumber}</td>
                    <td className="px-2 py-2 text-neutral-500">{order.items?.length || 0}</td>
                    <td className="px-2 py-2 font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(order.amounts?.totalUsd)}</td>
                    <td className="px-2 py-2">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-2 py-2 text-neutral-500">{formatDateTime(order.createdAt)}</td>
                    <td className="px-2 py-2 text-right">
                      <button
                        onClick={() => openOrder(order.id)}
                        className="text-[11px] font-bold text-neutral-600 dark:text-neutral-300 hover:text-gold-500"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-neutral-500">This buyer has not placed an order yet.</p>
        )}
      </Panel>

      <Panel title={`Payments (${buyer.payments?.length || 0} most recent)`}>
        {buyer.payments?.length ? (
          <div className="space-y-2">
            {buyer.payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-zinc-800 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white font-mono">{payment.orderNumber}</p>
                  <p className="text-[11px] text-neutral-400 font-mono truncate">{payment.gatewayPaymentId || payment.gatewayOrderId || 'no gateway reference'}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono font-bold text-neutral-900 dark:text-white">
                    {formatUsd(payment.amountUsd)}
                  </span>
                  <StatusBadge status={payment.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-neutral-500">
            No payment records for this buyer. A payment row is created when a buyer opens checkout for an order.
          </p>
        )}
      </Panel>

      <ConfirmationModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={toggleBlocked}
        loading={isBlocking}
        variant={buyer.isBlocked ? 'info' : 'danger'}
        title={buyer.isBlocked ? 'Unblock this buyer' : 'Block this buyer'}
        message={
          buyer.isBlocked
            ? `${buyer.name} will be able to sign in and buy again.`
            : `${buyer.name} will be signed out and blocked from logging in until you unblock them. Existing orders are not touched.`
        }
        confirmLabel={buyer.isBlocked ? 'Unblock buyer' : 'Block buyer'}
      />
    </div>
  );
};

/**
 * @route /buyer-orders
 */
export const BuyerOrdersPage: React.FC<CommerceNav> = ({ openBuyer, openOrder }) => {
  const [orders, setOrders] = useState<CommerceOrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchCommerceOrdersApi({ page, limit: PAGE_SIZE, search, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setOrders(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else {
        setOrders([]);
        setTotal(0);
        setError(res.message || 'Failed to load buyer orders');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  const columns: Column<CommerceOrderRow>[] = [
    {
      key: 'orderNumber',
      header: 'Order',
      sortable: true,
      sortValue: (o) => o.orderNumber,
      accessor: (o) => (
        <div>
          <p className="font-mono font-bold text-neutral-900 dark:text-white">{o.orderNumber}</p>
          <p className="text-[11px] text-neutral-400">{formatDateTime(o.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'buyer',
      header: 'Buyer',
      accessor: (o) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (o.buyer?.id) openBuyer(o.buyer.id);
          }}
          className="text-left min-w-0 hover:text-gold-500"
        >
          <p className="font-semibold text-neutral-900 dark:text-white truncate">{o.buyer?.name || 'Unknown buyer'}</p>
          <p className="text-[11px] text-neutral-400 truncate">{o.buyer?.email || '—'}</p>
        </button>
      ),
    },
    {
      key: 'items',
      header: 'Artworks',
      accessor: (o) => (
        <span className="text-xs text-neutral-600 dark:text-neutral-300">
          {o.items?.length || 0} · {o.items?.[0]?.title || '—'}
          {o.items?.length > 1 ? '…' : ''}
        </span>
      ),
    },
    {
      key: 'totalUsd',
      header: 'Total',
      sortable: true,
      sortValue: (o) => o.amounts?.totalUsd || 0,
      accessor: (o) => (
        <div className="leading-tight">
          <p className="font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(o.amounts?.totalUsd)}</p>
          <p className="text-[10px] text-neutral-400 font-mono">{formatSettlement(o.amounts)}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ORDER_STATUSES,
      filterFn: (o, val) => o.status === val,
      accessor: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'payment',
      header: 'Gateway',
      accessor: (o) => (
        <span className="text-[11px] font-mono text-neutral-500 truncate">
          {o.payment?.gatewayPaymentId || (o.payment?.gatewayOrderId ? 'order opened' : 'unpaid')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Orders</h1>
          <p className="text-xs text-neutral-500">
            Every order placed on the Kalivo app, with the exact status transitions the fulfilment desk can perform.
          </p>
        </div>
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : (
        <DataTable
          data={orders}
          columns={columns}
          title="Order Ledger"
          description={`${total} order${total === 1 ? '' : 's'} match this view`}
          searchPlaceholder="Search order number or buyer name..."
          serverSide
          totalCount={total}
          pageSize={PAGE_SIZE}
          isLoading={isLoading}
          onSearchChange={setSearch}
          onFilterChange={(filters) => setStatus(filters.status || '')}
          onPageChange={setPage}
          onRowClick={(o) => openOrder(o.id)}
          emptyState={
            <EmptyState
              icon={Search}
              title="No orders match this view"
              description="Clear the search box or status filter. Orders appear here the moment a buyer checks out."
            />
          }
          actions={(o) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => openOrder(o.id)}
                title="Open order"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              >
                <Eye size={15} />
              </button>
            </div>
          )}
        />
      )}
    </div>
  );
};

/**
 * @route /buyer-order-details
 */
export const BuyerOrderDetailsPage: React.FC<Pick<CommerceNav, 'openBuyer'> & { orderId: string | null; back: () => void }> = ({
  orderId,
  openBuyer,
  back,
}) => {
  const [order, setOrder] = useState<CommerceOrderRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [nextStatus, setNextStatus] = useState('');
  const [note, setNote] = useState('');
  const [carrier, setCarrier] = useState('');
  const [awb, setAwb] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const [refundReason, setRefundReason] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundError, setRefundError] = useState<string | null>(null);
  const [confirmRefund, setConfirmRefund] = useState(false);
  const [savingRefund, setSavingRefund] = useState(false);
  const [invoiceBusy, setInvoiceBusy] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchCommerceOrderApi(orderId).then((res) => {
      if (cancelled) return;
      if (res.success) setOrder(res.data || null);
      else setError(res.message || 'Failed to load this order');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [orderId, reloadKey]);

  useEffect(() => {
    setNextStatus('');
    setNote('');
    setStatusError(null);
    setRefundError(null);
  }, [order?.id, order?.status]);

  const canRefund = useMemo(
    () => !!order?.payment?.gatewayPaymentId && !['refunded', 'returned'].includes(order?.status || ''),
    [order]
  );

  const submitStatus = async () => {
    if (!order || !nextStatus) return;
    if (nextStatus === 'shipped' && (!carrier.trim() || !awb.trim())) {
      setStatusError('A carrier and AWB number are required before an order can be marked shipped.');
      return;
    }
    setSavingStatus(true);
    setStatusError(null);
    const res = await updateCommerceOrderStatusApi(order.id, {
      status: nextStatus,
      note: note.trim(),
      carrier: carrier.trim() || undefined,
      awb: awb.trim() || undefined,
    });
    setSavingStatus(false);
    if (res.success) {
      toast.success(`Order moved to ${nextStatus.replace(/_/g, ' ')}`);
      setNote('');
      setCarrier('');
      setAwb('');
      setReloadKey((key) => key + 1);
    } else {
      setStatusError(res.message || 'The order could not be advanced');
    }
  };

  const submitRefund = async () => {
    if (!order) return;
    setSavingRefund(true);
    setRefundError(null);
    const amountUsd = refundAmount.trim() ? Number(refundAmount) : undefined;
    const res = await refundCommerceOrderApi(order.id, { reason: refundReason.trim(), amountUsd });
    setSavingRefund(false);
    setConfirmRefund(false);
    if (res.success) {
      toast.success(res.message || 'Refund issued');
      setRefundReason('');
      setRefundAmount('');
      setReloadKey((key) => key + 1);
    } else {
      setRefundError(res.message || 'The refund was rejected');
      toast.error(res.message || 'The refund was rejected');
    }
  };

  const openInvoice = async () => {
    if (!order) return;
    // Opened synchronously so the click keeps its user activation; a window
    // opened after the await would be swallowed by the popup blocker.
    const tab = window.open('', '_blank');
    setInvoiceBusy(true);
    const res = await fetchCommerceOrderInvoiceApi(order.id);
    setInvoiceBusy(false);
    if (!res.success || !res.html) {
      if (tab) tab.close();
      toast.error(res.message || 'The invoice could not be generated');
      return;
    }
    if (!tab) {
      toast.error('Your browser blocked the invoice tab. Allow popups for this site and try again.');
      return;
    }
    const url = URL.createObjectURL(new Blob([res.html], { type: 'text/html' }));
    tab.location.href = url;
    tab.focus();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  if (!orderId) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No order selected"
        description="Open an order from the Buyer Orders ledger to see its line items, payments, timeline and fulfilment actions."
      />
    );
  }

  if (isLoading && !order) {
    return <p className="text-xs font-semibold text-neutral-500">Loading order…</p>;
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <button onClick={back} className="text-xs font-bold text-neutral-500 hover:text-gold-500 flex items-center gap-1.5">
          <ArrowLeft size={14} /> Back to orders
        </button>
        <ErrorNotice message={error || 'This order could not be loaded.'} onRetry={() => setReloadKey((key) => key + 1)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={back} className="text-xs font-bold text-neutral-500 hover:text-gold-500 flex items-center gap-1.5">
        <ArrowLeft size={14} /> Back to orders
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white font-mono">{order.orderNumber}</h1>
            <StatusBadge status={order.status} size="md" />
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Placed {formatDateTime(order.createdAt)} · updated {formatDateTime(order.updatedAt)}
            {order.expiresAt && order.status === 'pending_payment' ? ` · payment window closes ${formatDateTime(order.expiresAt)}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openInvoice}
            disabled={invoiceBusy}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50"
          >
            <ReceiptText size={15} /> {invoiceBusy ? 'Generating…' : 'Tax invoice'}
          </button>
          <button
            onClick={() => setReloadKey((key) => key + 1)}
            className="p-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500"
            title="Reload this order"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Panel title={`Artworks (${order.items?.length || 0})`}>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div key={`${item.artworkId}-${index}`} className="flex items-center gap-3">
                  <SafeImage src={item.imageUrl} alt={item.title} fallbackType="artwork" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-neutral-900 dark:text-white font-serif truncate">{item.title}</p>
                    <p className="text-[11px] text-neutral-400 truncate">
                      {item.artistName}
                      {item.certificateNumber ? ` · Cert ${item.certificateNumber}` : ''}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-xs text-gold-600 dark:text-gold-400">{formatUsd(item.priceUsd)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 mt-1 border-t border-neutral-100 dark:border-zinc-800 space-y-1">
              <KeyValue label="Subtotal" value={formatUsd(order.amounts?.subtotalUsd)} />
              {order.amounts?.discountUsd ? <KeyValue label="Offer / discount" value={`− ${formatUsd(order.amounts.discountUsd)}`} /> : null}
              <KeyValue label="Shipping" value={formatUsd(order.amounts?.shippingUsd)} />
              <KeyValue label="Tax" value={formatUsd(order.amounts?.taxUsd)} />
              <KeyValue label="Total" value={formatUsd(order.amounts?.totalUsd)} />
              <KeyValue
                label="Charged to gateway"
                value={`${formatSettlement(order.amounts)} · ${formatUsd(order.amounts?.totalUsd)} @ ${order.amounts?.fxRate || 1}`}
              />
            </div>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Panel title="Ship to">
              <p className="text-xs font-bold text-neutral-900 dark:text-white">{order.shippingAddress?.recipient || '—'}</p>
              <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">{addressLine(order.shippingAddress)}</p>
              <p className="text-[11px] text-neutral-400 mt-1 font-mono">{order.shippingAddress?.phone || '—'}</p>
              {order.buyerNotes ? (
                <p className="text-[11px] text-neutral-500 mt-3 italic border-t border-neutral-100 dark:border-zinc-800 pt-3">
                  Buyer note: {order.buyerNotes}
                </p>
              ) : null}
            </Panel>

            <Panel
              title="Tracking"
              aside={
                order.tracking?.carrier ? (
                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-neutral-600 dark:text-neutral-300">
                    <Truck size={13} className="text-gold-500" /> {order.tracking.carrier}
                  </span>
                ) : null
              }
            >
              <KeyValue label="AWB" value={<span className="font-mono">{order.tracking?.awb || '—'}</span>} />
              <KeyValue label="Shipped" value={formatDateTime(order.tracking?.shippedAt)} />
              <KeyValue label="Delivered" value={formatDateTime(order.tracking?.deliveredAt)} />
              <KeyValue
                label="Gateway payment"
                value={<span className="font-mono text-[11px]">{order.payment?.gatewayPaymentId || '—'}</span>}
              />
            </Panel>
          </div>

          {order.returnReason || order.cancelReason ? (
            <Panel title="Buyer reason">
              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {order.returnReason || order.cancelReason}
              </p>
            </Panel>
          ) : null}

          <Panel title="Fulfilment timeline">
            {order.timeline?.length ? (
              <ol className="space-y-3">
                {order.timeline.map((entry, index) => (
                  <li key={`${entry.status}-${index}`} className="flex gap-3">
                    <span className="w-2 h-2 rounded-full bg-gold-500 mt-1.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={entry.status} />
                        <span className="text-[11px] text-neutral-400">{formatDateTime(entry.at)}</span>
                        {entry.by ? <span className="text-[11px] text-neutral-400">by {entry.by}</span> : null}
                      </div>
                      {entry.note ? <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">{entry.note}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-neutral-500">No timeline entries recorded.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Buyer">
            {order.buyer ? (
              <>
                <p className="text-sm font-bold text-neutral-900 dark:text-white">{order.buyer.name}</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">{order.buyer.email}</p>
                <p className="text-[11px] font-mono text-neutral-400 mt-0.5">{order.buyer.phone || '—'}</p>
                <button
                  onClick={() => order.buyer?.id && openBuyer(order.buyer.id)}
                  className="mt-3 w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-[11px] font-bold text-neutral-700 dark:text-neutral-300 hover:border-gold-500"
                >
                  Open buyer profile
                </button>
              </>
            ) : (
              <p className="text-xs text-neutral-500">The buyer account for this order no longer exists.</p>
            )}
          </Panel>

          <Panel title="Advance this order">
            {order.nextStatuses?.length ? (
              <div className="space-y-3">
                <Select
                  value={nextStatus}
                  onChange={setNextStatus}
                  placeholder="Choose the next status…"
                  options={order.nextStatuses.map((value) => ({
                    label: value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
                    value,
                  }))}
                />
                {nextStatus === 'shipped' ? (
                  <>
                    <TextInput value={carrier} onChange={setCarrier} placeholder="Carrier (e.g. Blue Dart)" />
                    <TextInput value={awb} onChange={setAwb} placeholder="AWB / tracking number" />
                  </>
                ) : null}
                {nextStatus === 'cancelled' ? (
                  <p className="text-[11px] text-neutral-500">
                    Cancelling releases the artworks back to the catalog. If the payment was already captured, the backend
                    will refuse this and you must refund instead.
                  </p>
                ) : null}
                <Textarea
                  value={note}
                  onChange={(e: any) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Optional note — shown to the buyer in their order timeline"
                />
                {statusError ? <ErrorNotice message={statusError} /> : null}
                <button
                  onClick={submitStatus}
                  disabled={!nextStatus || savingStatus}
                  className="w-full px-4 py-2.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Truck size={15} /> {savingStatus ? 'Updating…' : 'Update status'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                This order is <strong>{order.status.replace(/_/g, ' ')}</strong> and has no further fulfilment step. A refund is
                issued from the action below, not by changing the status.
              </p>
            )}
          </Panel>

          <Panel title="Refund">
            {canRefund ? (
              <div className="space-y-3">
                <Textarea
                  value={refundReason}
                  onChange={(e: any) => setRefundReason(e.target.value)}
                  rows={2}
                  placeholder="Reason for the refund (required, recorded in the payment ledger)"
                />
                <TextInput
                  value={refundAmount}
                  onChange={setRefundAmount}
                  placeholder={`Full amount — leave blank for ${formatUsd(order.amounts?.totalUsd)}`}
                  type="number"
                />
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Refunds go through Razorpay against payment {order.payment.gatewayPaymentId}. Leave the amount blank to refund
                  the entire captured charge.
                </p>
                {refundError ? <ErrorNotice message={refundError} /> : null}
                <button
                  onClick={() => {
                    if (!refundReason.trim()) {
                      setRefundError('A reason is required before a refund can be issued.');
                      return;
                    }
                    setRefundError(null);
                    setConfirmRefund(true);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/10 flex items-center justify-center gap-2"
                >
                  <Ban size={15} /> Issue refund
                </button>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                {['refunded', 'returned'].includes(order.status)
                  ? `This order is already ${order.status}.`
                  : 'No captured payment exists on this order, so there is nothing to refund yet.'}
              </p>
            )}
          </Panel>

          <Panel title={`Payments (${order.payments?.length || 0})`}>
            {order.payments?.length ? (
              <div className="space-y-2">
                {order.payments.map((payment) => (
                  <div key={payment.id} className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-neutral-900 dark:text-white">{formatUsd(payment.amountUsd)}</span>
                      <StatusBadge status={payment.status} />
                    </div>
                    <p className="text-[10px] text-neutral-400 font-mono break-all">{payment.gatewayPaymentId || payment.gatewayOrderId || '—'}</p>
                    {payment.failureReason ? (
                      <p className="text-[11px] text-rose-500 font-semibold">{payment.failureReason}</p>
                    ) : null}
                    <p className="text-[11px] text-neutral-500">
                      {payment.method || 'method not reported'} · captured {formatDateTime(payment.capturedAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                No payment record. Razorpay creates one when the buyer opens checkout for this order.
              </p>
            )}
          </Panel>
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmRefund}
        onClose={() => setConfirmRefund(false)}
        onConfirm={submitRefund}
        loading={savingRefund}
        variant="danger"
        title="Issue this refund"
        message={`Refund ${refundAmount.trim() ? formatUsd(Number(refundAmount)) : `the full ${formatSettlement(order.amounts)}`} on ${order.orderNumber} to ${order.buyer?.name || 'the buyer'}. The artworks are released back to the catalog and the buyer is notified.`}
        confirmLabel="Refund now"
      />
    </div>
  );
};

/**
 * @route /buyer-payments
 */
export const BuyerPaymentsPage: React.FC<Pick<CommerceNav, 'openOrder'>> = ({ openOrder }) => {
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchPaymentsLedgerApi({ page, limit: PAGE_SIZE, search, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setPayments(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else {
        setPayments([]);
        setTotal(0);
        setError(res.message || 'Failed to load the payment ledger');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  const columns: Column<AdminPaymentRow>[] = [
    {
      key: 'orderNumber',
      header: 'Order',
      sortable: true,
      sortValue: (p) => p.orderNumber || '',
      accessor: (p) => (
        <div className="min-w-0">
          {p.orderId ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openOrder(p.orderId as string);
              }}
              className="font-mono font-bold text-neutral-900 dark:text-white hover:text-gold-500"
            >
              {p.orderNumber || 'open order'}
            </button>
          ) : (
            <span className="font-mono font-bold text-neutral-400">{p.orderNumber || 'no order attached'}</span>
          )}
          <p className="text-[11px] text-neutral-400">{formatDateTime(p.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'buyer',
      header: 'Buyer',
      accessor: (p) => (
        <div className="min-w-0">
          <p className="font-semibold text-neutral-900 dark:text-white truncate">{p.buyer?.name || '—'}</p>
          <p className="text-[11px] text-neutral-400 truncate">{p.buyer?.email || ''}</p>
        </div>
      ),
    },
    {
      key: 'amountUsd',
      header: 'Quoted (USD)',
      sortable: true,
      sortValue: (p) => p.amountUsd || 0,
      accessor: (p) => (
        <div className="leading-tight">
          <p className="font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(p.amountUsd)}</p>
          <p className="text-[10px] text-neutral-400 font-mono">
            {p.amountMinor ? `${(p.amountMinor / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })} ${p.currency}` : '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: PAYMENT_STATUSES,
      filterFn: (p, val) => p.status === val,
      accessor: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'orderStatus',
      header: 'Order',
      accessor: (p) => <StatusBadge status={p.orderStatus || 'unknown'} />,
    },
    {
      key: 'method',
      header: 'Method',
      accessor: (p) => <span className="text-xs text-neutral-500 capitalize">{p.method || '—'}</span>,
    },
    {
      key: 'gateway',
      header: 'Gateway references',
      accessor: (p) => (
        <div className="text-[10px] font-mono text-neutral-400 leading-relaxed">
          <p className="truncate">{p.gatewayPaymentId || '—'}</p>
          {p.gatewayRefundId ? <p className="truncate text-rose-400">refund {p.gatewayRefundId}</p> : null}
        </div>
      ),
    },
    {
      key: 'capturedAt',
      header: 'Captured',
      sortable: true,
      sortValue: (p) => p.capturedAt || '',
      accessor: (p) => (
        <div className="text-xs text-neutral-500">
          {formatDateTime(p.capturedAt)}
          {p.failureReason ? <p className="text-[11px] text-rose-500 mt-0.5">{p.failureReason}</p> : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Payment Ledger</h1>
          <p className="text-xs text-neutral-500">
            Razorpay order, capture and refund records exactly as the gateway reported them, matched to the buyer order.
          </p>
        </div>
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : (
        <DataTable
          data={payments}
          columns={columns}
          title="Gateway Transactions"
          description={`${total} payment${total === 1 ? '' : 's'} recorded`}
          searchPlaceholder="Search order number or gateway reference..."
          serverSide
          totalCount={total}
          pageSize={PAGE_SIZE}
          isLoading={isLoading}
          onSearchChange={setSearch}
          onFilterChange={(filters) => setStatus(filters.status || '')}
          onPageChange={setPage}
          emptyState={
            <EmptyState
              icon={CreditCard}
              title="No payments captured yet"
              description="A payment row is created the moment a buyer opens checkout. If this stays empty while orders are failing to pay, the Razorpay keys are not configured on the backend."
            />
          }
        />
      )}
    </div>
  );
};

export const BuyerHoldsPage: React.FC<Pick<CommerceNav, 'openBuyer'>> = ({ openBuyer }) => {
  const [artworks, setArtworks] = useState<HeldArtworkRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchHeldArtworksApi({ page, limit: PAGE_SIZE, search, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setArtworks(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else {
        setArtworks([]);
        setTotal(0);
        setError(res.message || 'Failed to load held and sold artwork');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  const columns: Column<HeldArtworkRow>[] = [
    {
      key: 'title',
      header: 'Artwork',
      sortable: true,
      sortValue: (a) => a.title || '',
      accessor: (a) => (
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage
            src={a.imageUrl}
            alt={a.title}
            className="h-10 w-10 rounded-lg object-cover border border-neutral-200 dark:border-zinc-800 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-semibold text-neutral-900 dark:text-white truncate">{a.title}</p>
            <p className="text-[11px] text-neutral-400 truncate">{a.artistName || '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      accessor: (a) => <span className="text-xs text-neutral-500">{a.category || '—'}</span>,
    },
    {
      key: 'price',
      header: 'Asking (USD)',
      sortable: true,
      sortValue: (a) => a.price || 0,
      accessor: (a) => <span className="font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(a.price)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['reserved', 'sold'],
      filterFn: (a, val) => a.status === val,
      accessor: (a) => <StatusBadge status={a.status} />,
    },
    {
      key: 'holder',
      header: 'Held by',
      accessor: (a) => {
        const holder = a.holder;
        if (!holder) return <span className="text-xs text-neutral-400">no collector attached</span>;
        return (
          <div className="min-w-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openBuyer(holder.id);
              }}
              className="text-left font-semibold text-neutral-900 dark:text-white hover:text-gold-500"
            >
              {holder.name || '—'}
            </button>
            <p className="text-[11px] text-neutral-400 truncate">{holder.email || ''}</p>
          </div>
        );
      },
    },
    {
      key: 'reservedUntil',
      header: 'Hold window',
      sortable: true,
      sortValue: (a) => a.reservedUntil || '',
      accessor: (a) => {
        if (a.status !== 'reserved') {
          return <span className="text-xs text-neutral-500">Sold on {formatDateTime(a.updatedAt)}</span>;
        }
        const lapsed = a.reservedUntil ? new Date(a.reservedUntil).getTime() < Date.now() : false;
        return (
          <div className="text-xs text-neutral-500 leading-tight">
            <p>Until {formatDateTime(a.reservedUntil)}</p>
            {lapsed ? (
              <p className="text-[11px] text-rose-500 mt-0.5">Hold lapsed — relist it or accept the offer again</p>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Holds &amp; Sold Inventory</h1>
          <p className="text-xs text-neutral-500">
            Every piece taken off the marketplace by a buyer — reserved through an accepted offer or paid for in full.
          </p>
        </div>
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : (
        <DataTable
          data={artworks}
          columns={columns}
          title="Reserved & Sold Artworks"
          description={`${total} piece${total === 1 ? '' : 's'} off the open marketplace`}
          searchPlaceholder="Search artwork title or artist..."
          serverSide
          totalCount={total}
          pageSize={PAGE_SIZE}
          isLoading={isLoading}
          onSearchChange={setSearch}
          onFilterChange={(filters) => setStatus(filters.status || '')}
          onPageChange={setPage}
          emptyState={
            <EmptyState
              icon={Package}
              title="Nothing on hold or sold yet"
              description="Pieces appear here once an admin accepts a buyer offer or a buyer completes checkout."
            />
          }
        />
      )}
    </div>
  );
};
