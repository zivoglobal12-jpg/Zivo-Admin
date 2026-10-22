import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Archive, CheckCircle2, Inbox, Mail, Phone, RefreshCw, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { Textarea } from '../components/forms/FormComponents';
import { SiteContactRow, fetchSiteContactsApi, updateSiteContactApi } from '../services/api';
import { useUrlList } from '../services/router';

const PAGE_SIZE = 20;
const STATUSES = ['new', 'handled', 'archived'];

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

const Notice: React.FC<{ tone: 'error' | 'info'; children: React.ReactNode }> = ({ tone, children }) => (
  <div
    className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${
      tone === 'error'
        ? 'border-rose-500/30 bg-rose-500/5 text-rose-600 dark:text-rose-400'
        : 'border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900 text-neutral-600 dark:text-neutral-300'
    }`}
  >
    <AlertTriangle size={15} className="mt-0.5 shrink-0" />
    <span className="leading-relaxed">{children}</span>
  </div>
);

const Field: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">{label}</p>
    <p className="text-sm text-neutral-900 dark:text-white mt-0.5 break-words">{value}</p>
  </div>
);

export const BuyerEnquiriesPage: React.FC = () => {
  const [contacts, setContacts] = useState<SiteContactRow[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // URL: ?page=2&q=…&status=…
  const { page, setPage, search, setSearch, status, setStatus } = useUrlList();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchSiteContactsApi({ page, limit: PAGE_SIZE, search, status }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setContacts(res.data || []);
        setTotal(res.pagination?.total || 0);
        setCounts(res.counts || {});
      } else {
        setContacts([]);
        setTotal(0);
        setError(res.message || 'Failed to load buyer enquiries');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  const selected = useMemo(
    () => contacts.find((row) => row.id === selectedId) || contacts[0] || null,
    [contacts, selectedId]
  );

  useEffect(() => {
    setNote(selected?.adminNote || '');
    setActionError(null);
  }, [selected?.id]);

  const moveTo = async (nextStatus: string) => {
    if (!selected) return;
    setBusy(true);
    setActionError(null);
    const res = await updateSiteContactApi(selected.id, { status: nextStatus, note });
    setBusy(false);
    if (!res.success) {
      setActionError(res.message || `The enquiry could not be marked ${nextStatus}`);
      return;
    }
    toast.success(res.message || `Enquiry marked ${nextStatus}`);
    setReloadKey((key) => key + 1);
  };

  const columns: Column<SiteContactRow>[] = [
    {
      key: 'name',
      header: 'From',
      accessor: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-neutral-900 dark:text-white truncate">{row.name}</p>
          <p className="text-[11px] text-neutral-400 truncate">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'topic',
      header: 'Topic',
      accessor: (row) => <span className="text-xs text-neutral-600 dark:text-neutral-300">{row.topic || 'General'}</span>,
    },
    {
      key: 'message',
      header: 'Message',
      accessor: (row) => (
        <p className="text-xs text-neutral-500 line-clamp-2 max-w-md">{row.message}</p>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: STATUSES,
      filterFn: (row, val) => row.status === val,
      accessor: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      header: 'Received',
      sortable: true,
      sortValue: (row) => row.createdAt || '',
      accessor: (row) => <span className="text-xs text-neutral-500">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      accessor: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(row.id);
          }}
          className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-zinc-800 text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500"
        >
          Open
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Enquiries</h1>
          <p className="text-xs text-neutral-500">
            Every message sent from the storefront contact form
            {Object.keys(counts).length > 0
              ? ` — ${STATUSES.map((key) => `${counts[key] || 0} ${key}`).join(', ')}`
              : ''}
            .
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
        <Notice tone="error">
          {error}{' '}
          <button onClick={() => setReloadKey((key) => key + 1)} className="underline font-semibold">
            Retry
          </button>
        </Notice>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          <div className="xl:col-span-2">
            <DataTable
              data={contacts}
              columns={columns}
              title="Contact Form Messages"
              description={`${total} enquiry${total === 1 ? '' : 'ies'}`}
              searchPlaceholder="Search name, email, topic or message..."
              serverSide
              totalCount={total}
              pageSize={PAGE_SIZE}
              isLoading={isLoading}
              onSearchChange={setSearch}
              onFilterChange={(filters) => setStatus(filters.status || '')}
              onPageChange={setPage}
              onRowClick={(row) => setSelectedId(row.id)}
              emptyState={
                <EmptyState
                  icon={Inbox}
                  title="No enquiries yet"
                  description="Messages sent from the storefront contact page land here as soon as they are submitted."
                />
              }
            />
          </div>

          <div className="xl:sticky xl:top-4 space-y-4">
            {!selected ? (
              <div className="rounded-2xl border border-dashed border-neutral-200 dark:border-zinc-800 p-6 text-center text-xs text-neutral-400">
                Select an enquiry to read the full message and record how it was handled.
              </div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">{selected.name}</h2>
                    <p className="text-[11px] text-neutral-400">{selected.topic || 'General'}</p>
                  </div>
                  <StatusBadge status={selected.status} />
                </div>

                <div className="space-y-2 text-xs">
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300 hover:text-gold-600"
                  >
                    <Mail size={14} /> {selected.email}
                  </a>
                  {selected.phone ? (
                    <a
                      href={`tel:${selected.phone}`}
                      className="flex items-center gap-2 text-neutral-700 dark:text-neutral-300 hover:text-gold-600"
                    >
                      <Phone size={14} /> {selected.phone}
                    </a>
                  ) : null}
                </div>

                <div className="rounded-xl bg-neutral-50 dark:bg-zinc-800/60 border border-neutral-100 dark:border-zinc-800 p-4">
                  <p className="text-sm text-neutral-800 dark:text-neutral-100 whitespace-pre-wrap leading-relaxed">
                    {selected.message}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Received" value={formatDateTime(selected.createdAt)} />
                  <Field label="Handled" value={selected.handledAt ? formatDateTime(selected.handledAt) : 'Not yet'} />
                </div>
                {selected.handledBy ? <Field label="Handled by" value={selected.handledBy} /> : null}

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-1">
                    Internal note
                  </label>
                  <Textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="What was done about this enquiry?"
                  />
                </div>

                {actionError ? <Notice tone="error">{actionError}</Notice> : null}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => moveTo('handled')}
                    disabled={busy || selected.status === 'handled'}
                    className="px-3 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-semibold flex items-center gap-2 disabled:opacity-40"
                  >
                    <CheckCircle2 size={15} /> Mark handled
                  </button>
                  <button
                    onClick={() => moveTo('new')}
                    disabled={busy || selected.status === 'new'}
                    className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-2 disabled:opacity-40"
                  >
                    <RotateCcw size={15} /> Reopen
                  </button>
                  <button
                    onClick={() => moveTo('archived')}
                    disabled={busy || selected.status === 'archived'}
                    className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-2 disabled:opacity-40"
                  >
                    <Archive size={15} /> Archive
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
