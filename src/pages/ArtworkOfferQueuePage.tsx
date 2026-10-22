import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  MessageSquare,
  RefreshCw,
  Tag,
  ThumbsUp,
  TrendingDown,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, Textarea } from '../components/forms/FormComponents';
import {
  ArtworkOfferRow,
  acceptArtworkOfferApi,
  counterArtworkOfferApi,
  fetchArtworkOffersApi,
  rejectArtworkOfferApi,
} from '../services/api';
import { useUrlList } from '../services/router';

const PAGE_SIZE = 20;

const OFFER_STATUSES = ['pending', 'countered', 'accepted', 'rejected', 'expired', 'withdrawn'];
const OPEN_STATUSES = ['pending', 'countered'];

function formatUsd(value?: number | null): string {
  if (value === undefined || value === null || !Number.isFinite(value)) return '—';
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDateTime(value?: string | null): string {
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

/** Offer windows are hours long, so a 30 second tick is enough to stay honest. */
const TimeLeft: React.FC<{ until?: string | null; prefix?: string }> = ({ until, prefix }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!until) return <span className="text-neutral-400">no deadline</span>;
  const target = new Date(until).getTime();
  if (Number.isNaN(target)) return <span className="text-neutral-400">—</span>;

  const remaining = target - now;
  if (remaining <= 0) return <span className="font-mono font-bold text-rose-500">Window closed</span>;

  const totalMinutes = Math.floor(remaining / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const label = days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;

  return (
    <span className={`font-mono font-bold ${remaining < 6 * 3_600_000 ? 'text-rose-500' : 'text-neutral-600 dark:text-neutral-300'}`}>
      {prefix ? `${prefix} ` : ''}
      {label}
    </span>
  );
};

const Notice: React.FC<{ tone: 'error' | 'info'; message: string; onRetry?: () => void }> = ({ tone, message, onRetry }) => (
  <div
    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
      tone === 'error' ? 'border-rose-500/30 bg-rose-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900/60'
    }`}
  >
    <AlertTriangle size={18} className={tone === 'error' ? 'text-rose-500 shrink-0' : 'text-gold-500 shrink-0'} />
    <p
      className={`text-xs font-semibold flex-1 leading-relaxed ${
        tone === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-neutral-600 dark:text-neutral-300'
      }`}
    >
      {message}
    </p>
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

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5 border-b border-neutral-100 dark:border-zinc-800 last:border-0">
    <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{label}</span>
    <span className="text-xs font-bold text-neutral-900 dark:text-white text-right">{value}</span>
  </div>
);

export const ArtworkOfferQueuePage: React.FC = () => {
  const [offers, setOffers] = useState<ArtworkOfferRow[]>([]);
  const [total, setTotal] = useState(0);
  // URL: /buyer-offer-queue?status=pending&page=2
  const { page, setPage, status, setStatus } = useUrlList();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [counterAmount, setCounterAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingAction, setPendingAction] = useState<'accept' | 'reject' | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchArtworkOffersApi({ page, limit: PAGE_SIZE, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setOffers(res.data || []);
        setTotal(res.pagination?.total || 0);
      } else {
        setOffers([]);
        setTotal(0);
        setError(res.message || 'Failed to load the offer queue');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, status, reloadKey]);

  const selected = offers.find((offer) => offer.id === selectedId) || null;

  useEffect(() => {
    setActionError(null);
    setNote('');
    setCounterAmount('');
  }, [selectedId, selected?.status]);

  const refresh = () => setReloadKey((key) => key + 1);

  const afterAction = (res: { success: boolean; message?: string }, successFallback: string) => {
    setIsSubmitting(false);
    setPendingAction(null);
    if (res.success) {
      toast.success(res.message || successFallback);
      refresh();
      return true;
    }
    setActionError(res.message || 'The action failed');
    toast.error(res.message || 'The action failed');
    return false;
  };

  const runAccept = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    setActionError(null);
    const res = await acceptArtworkOfferApi(selected.id, note.trim());
    if (afterAction(res, 'Offer accepted and the artwork is held for the buyer')) setNote('');
  };

  const runReject = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    setActionError(null);
    const res = await rejectArtworkOfferApi(selected.id, note.trim());
    if (afterAction(res, 'Offer rejected and the buyer notified')) setNote('');
  };

  const runCounter = async () => {
    if (!selected) return;
    const amount = Number(counterAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setActionError('Enter a counter price greater than zero.');
      return;
    }
    setIsSubmitting(true);
    setActionError(null);
    const res = await counterArtworkOfferApi(selected.id, amount, note.trim());
    if (afterAction(res, `Counter-offer sent at ${formatUsd(amount)}`)) {
      setNote('');
      setCounterAmount('');
    }
  };

  const columns: Column<ArtworkOfferRow>[] = [
    {
      key: 'artwork',
      header: 'Artwork',
      sortable: true,
      sortValue: (o) => o.artwork?.title || '',
      accessor: (o) => (
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage src={o.artwork?.imageUrl} alt={o.artwork?.title || 'Artwork'} fallbackType="artwork" className="w-9 h-9 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="font-bold text-neutral-900 dark:text-white font-serif truncate">{o.artwork?.title || 'Artwork removed'}</p>
            <p className="text-[11px] text-neutral-400 truncate">{o.artwork?.artistName || '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'buyer',
      header: 'Buyer',
      accessor: (o) => (
        <div className="min-w-0">
          <p className="font-semibold text-neutral-900 dark:text-white truncate">{o.buyer?.name || 'Unknown'}</p>
          <p className="text-[11px] text-neutral-400 truncate">{o.buyer?.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'amountUsd',
      header: 'Buyer offer',
      sortable: true,
      sortValue: (o) => o.amountUsd,
      accessor: (o) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{formatUsd(o.amountUsd)}</span>,
    },
    {
      key: 'askingPriceUsd',
      header: 'List price',
      sortable: true,
      sortValue: (o) => o.askingPriceUsd,
      accessor: (o) => (
        <div className="leading-tight">
          <p className="font-mono text-xs text-neutral-500">{formatUsd(o.askingPriceUsd)}</p>
          <p className="text-[10px] text-neutral-400">
            {o.askingPriceUsd ? `${Math.round((o.amountUsd / o.askingPriceUsd) * 100)}% of list` : '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'counterAmountUsd',
      header: 'Counter',
      accessor: (o) =>
        o.counterAmountUsd ? (
          <span className="font-mono font-bold text-gold-600 dark:text-gold-400">{formatUsd(o.counterAmountUsd)}</span>
        ) : (
          <span className="text-neutral-400 text-xs">—</span>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: OFFER_STATUSES,
      filterFn: (o, val) => o.status === val,
      accessor: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'expires',
      header: 'Window',
      accessor: (o) =>
        o.status === 'accepted' ? (
          <TimeLeft until={o.acceptedExpiresAt} prefix="hold" />
        ) : OPEN_STATUSES.includes(o.status) ? (
          <TimeLeft until={o.expiresAt} prefix="reply" />
        ) : (
          <span className="text-[11px] text-neutral-400">{formatDateTime(o.createdAt)}</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Offer Queue</h1>
          <p className="text-xs text-neutral-500">
            Price offers buyers have made on listed artworks. Accepting holds the piece for the buyer and sends them a payment
            link; countering sends your price back to them for approval.
          </p>
        </div>
        <button
          onClick={refresh}
          className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error ? (
        <Notice tone="error" message={error} onRetry={refresh} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-6 items-start">
          <DataTable
            data={offers}
            columns={columns}
            title="Negotiation queue"
            description={`${total} offer${total === 1 ? '' : 's'} in this view · open offers sort first`}
            serverSide
            totalCount={total}
            pageSize={PAGE_SIZE}
            isLoading={isLoading}
            onFilterChange={(filters) => setStatus(filters.status || '')}
            onPageChange={setPage}
            onRowClick={(o) => setSelectedId(o.id)}
            emptyState={
              <EmptyState
                icon={Tag}
                title="No offers in this view"
                description="Buyers propose a price from any artwork page. Clear the status filter to see closed offers too."
              />
            }
            actions={(o) => (
              <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setSelectedId(o.id)}
                  className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                    selectedId === o.id
                      ? 'border-gold-500 text-gold-600 dark:text-gold-400'
                      : 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
                  }`}
                >
                  {selectedId === o.id ? 'Selected' : 'Handle'}
                </button>
              </div>
            )}
          />

          {selected ? (
            <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-5 space-y-4 xl:sticky xl:top-6">
              <div className="flex items-start gap-3">
                <SafeImage
                  src={selected.artwork?.imageUrl}
                  alt={selected.artwork?.title || 'Artwork'}
                  fallbackType="artwork"
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-serif font-bold text-neutral-900 dark:text-white truncate">{selected.artwork?.title || 'Artwork removed'}</h2>
                    <StatusBadge status={selected.status} />
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-0.5">{selected.artwork?.artistName || '—'}</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Artwork {selected.artwork?.status || 'unknown'} · placed {formatDateTime(selected.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <DetailRow label="List price" value={formatUsd(selected.askingPriceUsd)} />
                <DetailRow label="Buyer offered" value={formatUsd(selected.amountUsd)} />
                {selected.counterAmountUsd ? <DetailRow label="Our counter" value={formatUsd(selected.counterAmountUsd)} /> : null}
                {selected.acceptedPriceUsd ? <DetailRow label="Agreed price" value={formatUsd(selected.acceptedPriceUsd)} /> : null}
                {selected.status === 'accepted' ? (
                  <DetailRow label="Buyer must pay" value={<TimeLeft until={selected.acceptedExpiresAt} />} />
                ) : OPEN_STATUSES.includes(selected.status) ? (
                  <DetailRow label="Reply before" value={<TimeLeft until={selected.expiresAt} />} />
                ) : null}
                {selected.orderId ? <DetailRow label="Order created" value={<span className="font-mono text-[11px]">{selected.orderId}</span>} /> : null}
              </div>

              {selected.buyer ? (
                <div className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400 flex items-center gap-1.5">
                    <User size={12} /> {selected.buyer.name}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">{selected.buyer.email}</p>
                  <p className="text-[11px] font-mono text-neutral-400 mt-0.5">{selected.buyer.phone || 'no phone'}</p>
                </div>
              ) : (
                <p className="text-xs text-neutral-500">The buyer account for this offer no longer exists.</p>
              )}

              {selected.history?.length ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-400 flex items-center gap-1.5">
                    <MessageSquare size={12} /> Negotiation thread
                  </p>
                  <ol className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {selected.history.map((entry, index) => (
                      <li key={`${entry.status}-${index}`} className="rounded-xl bg-neutral-50 dark:bg-zinc-800/60 px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-500">
                            {entry.from === 'admin' ? 'Curator desk' : 'Buyer'} · {entry.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {entry.amountUsd ? formatUsd(entry.amountUsd) : ''}
                          </span>
                        </div>
                        {entry.message ? <p className="text-[11px] text-neutral-600 dark:text-neutral-300 mt-1">{entry.message}</p> : null}
                        <p className="text-[10px] text-neutral-400 mt-1">{formatDateTime(entry.at)}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {OPEN_STATUSES.includes(selected.status) ? (
                <div className="space-y-3 pt-1 border-t border-neutral-100 dark:border-zinc-800">
                  {selected.artwork?.status !== 'active' ? (
                    <Notice
                      tone="error"
                      message="This artwork is no longer listed for sale, so the offer can only be rejected."
                    />
                  ) : null}

                  <Textarea
                    value={note}
                    onChange={(e: any) => setNote(e.target.value)}
                    rows={2}
                    placeholder="Note for the buyer — required to reject, optional for accept and counter"
                  />

                  {selected.status === 'countered' ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-gold-500/10 border border-gold-500/30 px-3 py-2">
                      <span className="text-[11px] font-semibold text-gold-700 dark:text-gold-400">
                        Counter of {formatUsd(selected.counterAmountUsd)} is waiting on the buyer.
                      </span>
                      <TimeLeft until={selected.expiresAt} />
                    </div>
                  ) : null}

                  <label className="flex items-center gap-2 rounded-xl border border-neutral-200 dark:border-zinc-800 px-3 py-2">
                    <TrendingDown size={15} className="text-gold-500 shrink-0" />
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={counterAmount}
                      onChange={(e) => setCounterAmount(e.target.value)}
                      placeholder={`Counter price in USD (list price ${formatUsd(selected.askingPriceUsd)})`}
                      className="flex-1 bg-transparent text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
                    />
                  </label>

                  {actionError ? <Notice tone="error" message={actionError} /> : null}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setPendingAction('accept')}
                      disabled={isSubmitting || selected.artwork?.status !== 'active'}
                      className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <ThumbsUp size={14} /> Accept
                    </button>
                    <button
                      onClick={runCounter}
                      disabled={isSubmitting || !counterAmount.trim() || selected.artwork?.status !== 'active'}
                      className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl border border-gold-500/40 text-gold-700 dark:text-gold-400 text-xs font-bold hover:bg-gold-500/10 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <TrendingDown size={14} /> Counter
                    </button>
                    <button
                      onClick={() => setPendingAction('reject')}
                      disabled={isSubmitting || !note.trim()}
                      className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/10 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      <Ban size={14} /> Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-1 border-t border-neutral-100 dark:border-zinc-800">
                  {selected.status === 'accepted' ? (
                    <div className="flex items-start gap-2.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Clock size={15} className="mt-0.5 shrink-0" />
                      <span>
                        Agreed at {formatUsd(selected.acceptedPriceUsd)}. The artwork is held for the buyer until the window
                        above closes; after that the hold releases automatically.
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-500 flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-neutral-400" />
                      This offer is {selected.status} and cannot be reopened.
                      {selected.adminNote ? ` Desk note: ${selected.adminNote}` : ''}
                    </p>
                  )}
                </div>
              )}
            </section>
          ) : (
            <EmptyState
              icon={Tag}
              title="Pick an offer to handle it"
              description="Select a row to read the buyer's message, accept their price, counter it, or reject the offer. Closed offers stay in this queue for the record."
            />
          )}
        </div>
      )}

      <ConfirmationModal
        isOpen={pendingAction === 'accept'}
        onClose={() => setPendingAction(null)}
        onConfirm={runAccept}
        loading={isSubmitting}
        variant="info"
        title="Accept this offer"
        message={`Hold "${selected?.artwork?.title || 'this artwork'}" for ${selected?.buyer?.name || 'the buyer'} at ${formatUsd(
          selected?.status === 'countered' ? selected?.counterAmountUsd : selected?.amountUsd
        )}. They get a payment link and a limited window to pay; the piece is taken off the market until then.`}
        confirmLabel="Accept and hold"
      />

      <ConfirmationModal
        isOpen={pendingAction === 'reject'}
        onClose={() => setPendingAction(null)}
        onConfirm={runReject}
        loading={isSubmitting}
        variant="danger"
        title="Reject this offer"
        message={
          note.trim()
            ? `Reject the offer on "${selected?.artwork?.title || 'this artwork'}" and send the buyer this reason: "${note.trim()}"`
            : 'A rejection must explain why — write a note before confirming.'
        }
        confirmLabel="Reject offer"
      />
    </div>
  );
};
