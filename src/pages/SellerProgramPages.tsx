import React, { useEffect, useState } from 'react';
import { ArrowLeft, Banknote, CalendarRange, Check, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, TextInput, Textarea, Toggle } from '../components/forms/FormComponents';
import { CloudinaryImageField } from '../components/forms/CloudinaryImageField';
import { ErrorNotice, Panel, formatDateTime } from './BuyerCommercePages';
import { LiveProductsPanel } from '../components/products/LiveProductsPanel';
import { useRoute } from '../services/router';
import {
  AdminExhibition,
  AdminExhibitionEntry,
  decideExhibitionEntryApi,
  deleteExhibitionApi,
  fetchAdminExhibitionsApi,
  fetchExhibitionEntriesApi,
  saveExhibitionApi,
} from '../services/api';
import { SkeletonList } from '../components/common/Skeleton';

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';

/** Seller-side money is in the artwork's listing units, which the seller app shows in rupees. */
function formatInr(value: number) {
  return `₹${Math.round(value || 0).toLocaleString('en-IN')}`;
}

function formatDay(value: string | null) {
  return value ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
}

function toDateInput(value: string | null) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

const Header: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({ title, description, children }) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-xs text-neutral-500 max-w-2xl">{description}</p>
    </div>
    {children ? <div className="flex items-center gap-2">{children}</div> : null}
  </div>
);

/* ============================================================= Exhibitions */

interface ExhibitionDraft {
  id: string | null;
  title: string;
  theme: string;
  description: string;
  venue: string;
  curatorName: string;
  coverImageUrl: string;
  startsAt: string;
  endsAt: string;
  submissionDeadline: string;
  minPrice: string;
  maxEntriesPerSeller: string;
  isPublished: boolean;
}

const EMPTY_EXHIBITION: ExhibitionDraft = {
  id: null,
  title: '',
  theme: '',
  description: '',
  venue: 'Online showroom',
  curatorName: '',
  coverImageUrl: '',
  startsAt: '',
  endsAt: '',
  submissionDeadline: '',
  minPrice: '',
  maxEntriesPerSeller: '5',
  isPublished: false,
};

const EntriesReview: React.FC<{ exhibition: AdminExhibition; back: () => void }> = ({ exhibition, back }) => {
  const [entries, setEntries] = useState<AdminExhibitionEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchExhibitionEntriesApi(exhibition.id).then((res) => {
      if (cancelled) return;
      if (res.success) setEntries(res.data || []);
      else setError(res.message || 'Entries could not be loaded');
    });
    return () => {
      cancelled = true;
    };
  }, [exhibition.id, reloadKey]);

  const decide = async (entry: AdminExhibitionEntry, status: 'accepted' | 'rejected') => {
    const note = status === 'rejected' ? window.prompt('Note for the seller (optional)') || '' : '';
    setBusy(entry.id);
    const res = await decideExhibitionEntryApi(exhibition.id, entry.id, status, note);
    setBusy(null);
    if (!res.success) {
      toast.error(res.message || 'The entry could not be updated');
      return;
    }
    toast.success(status === 'accepted' ? 'Entry accepted' : 'Entry rejected');
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={back} className="p-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{exhibition.title}</h1>
          <p className="text-xs text-neutral-500">
            {formatDay(exhibition.startsAt)} – {formatDay(exhibition.endsAt)} · submissions close {formatDay(exhibition.submissionDeadline || exhibition.startsAt)}
          </p>
        </div>
      </div>
      {error ? <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} /> : null}
      {!entries && !error ? <SkeletonList count={3} /> : null}
      {entries && entries.length === 0 ? (
        <EmptyState icon={CalendarRange} title="No entries yet" description="Sellers see this exhibition in their app and can submit live artworks until the deadline." />
      ) : null}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(entries || []).map((entry) => (
          <div key={entry.id} className="rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 overflow-hidden">
            <SafeImage src={entry.artwork?.imageUrl || ''} alt={entry.artwork?.title || ''} fallbackType="artwork" className="w-full h-44 object-cover" />
            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-neutral-900 dark:text-white truncate">{entry.artwork?.title || 'Removed artwork'}</p>
                  <p className="text-[11px] text-neutral-500 truncate">
                    {entry.artwork?.artistName} · {formatInr(entry.artwork?.price || 0)}
                  </p>
                </div>
                <StatusBadge status={entry.status} />
              </div>
              <p className="text-[11px] text-neutral-500">
                {entry.seller?.name} · {entry.seller?.email}
                {entry.seller?.city ? ` · ${entry.seller.city}` : ''}
              </p>
              {entry.artwork && entry.artwork.status !== 'active' ? (
                <p className="text-[11px] font-semibold text-amber-600">Artwork is now {entry.artwork.status.replace(/_/g, ' ')}</p>
              ) : null}
              {entry.note ? <p className="text-[11px] text-neutral-500 italic">“{entry.note}”</p> : null}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => decide(entry, 'accepted')}
                  disabled={busy === entry.id || entry.status === 'accepted'}
                  className="flex-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-40 flex items-center justify-center gap-1"
                >
                  <Check size={13} /> Accept
                </button>
                <button
                  onClick={() => decide(entry, 'rejected')}
                  disabled={busy === entry.id || entry.status === 'rejected'}
                  className="flex-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 flex items-center justify-center gap-1"
                >
                  <X size={13} /> Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * @route /seller-exhibitions
 * Exhibitions the team runs. Published ones appear in the seller app's
 * Exhibition Manager, where sellers submit live artworks for review here.
 */
const ExhibitionsManager: React.FC = () => {
  const [rows, setRows] = useState<AdminExhibition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState<ExhibitionDraft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reviewing, setReviewing] = useState<AdminExhibition | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminExhibition | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchAdminExhibitionsApi().then((res) => {
      if (cancelled) return;
      if (res.success) setRows(res.data || []);
      else setError(res.message || 'Exhibitions could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) return setFormError('Enter a title.');
    if (!draft.startsAt || !draft.endsAt) return setFormError('Pick the start and end dates.');
    setSaving(true);
    setFormError(null);
    const res = await saveExhibitionApi(draft.id, {
      title: draft.title,
      theme: draft.theme,
      description: draft.description,
      venue: draft.venue,
      curatorName: draft.curatorName,
      coverImageUrl: draft.coverImageUrl,
      startsAt: new Date(`${draft.startsAt}T00:00:00`).toISOString(),
      endsAt: new Date(`${draft.endsAt}T23:59:59`).toISOString(),
      submissionDeadline: draft.submissionDeadline ? new Date(`${draft.submissionDeadline}T23:59:59`).toISOString() : null,
      minPrice: Number(draft.minPrice) || 0,
      maxEntriesPerSeller: Number(draft.maxEntriesPerSeller) || 5,
      isPublished: draft.isPublished,
    });
    setSaving(false);
    if (!res.success) return setFormError(res.message || 'The exhibition could not be saved');
    toast.success(draft.isPublished ? 'Exhibition is visible to sellers' : 'Exhibition saved as a draft');
    setDraft(null);
    refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteExhibitionApi(deleteTarget.id);
    if (!res.success) {
      toast.error(res.message || 'The exhibition could not be deleted');
      return;
    }
    toast.success('Exhibition deleted');
    setDeleteTarget(null);
    refresh();
  };

  if (reviewing) {
    return (
      <EntriesReview
        exhibition={reviewing}
        back={() => {
          setReviewing(null);
          refresh();
        }}
      />
    );
  }

  const columns: Column<AdminExhibition>[] = [
    {
      key: 'title',
      header: 'Exhibition',
      accessor: (x) => (
        <div className="flex items-center gap-3 min-w-0">
          <SafeImage src={x.coverImageUrl} alt={x.title} fallbackType="artwork" className="w-11 h-11 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="font-bold text-neutral-900 dark:text-white truncate">{x.title}</p>
            <p className="text-[11px] text-neutral-400 truncate">{[x.theme, x.venue].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Dates',
      accessor: (x) => (
        <span className="text-[11px] text-neutral-500">
          {formatDay(x.startsAt)} – {formatDay(x.endsAt)}
        </span>
      ),
    },
    {
      key: 'phase',
      header: 'State',
      accessor: (x) => (
        <div className="flex flex-col gap-1 items-start">
          <StatusBadge status={x.isPublished ? (x.phase === 'live' ? 'active' : x.phase === 'completed' ? 'completed' : 'scheduled') : 'draft'} />
          {x.acceptsEntries ? <span className="text-[10px] text-emerald-600 font-semibold">Taking entries</span> : null}
        </div>
      ),
    },
    {
      key: 'entries',
      header: 'Entries',
      accessor: (x) => (
        <span className="text-[11px] text-neutral-600 dark:text-neutral-300">
          <b className="text-amber-600">{x.entryCounts.pending}</b> to review · {x.entryCounts.accepted} accepted
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Exhibitions"
        description="Curated exhibitions for sellers. Once published, sellers see them in the app and submit their live artworks; review the entries here."
      >
        <button onClick={refresh} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button
          onClick={() => {
            setFormError(null);
            setDraft({ ...EMPTY_EXHIBITION });
          }}
          className={PRIMARY_BUTTON}
        >
          <Plus size={16} /> New exhibition
        </button>
      </Header>

      {error ? (
        <ErrorNotice message={error} onRetry={refresh} />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          title="All exhibitions"
          description={`${rows.filter((x) => x.isPublished).length} published of ${rows.length}`}
          isLoading={isLoading}
          onRowClick={(x) => setReviewing(x)}
          emptyState={<EmptyState icon={CalendarRange} title="No exhibitions yet" description="Create one and publish it; sellers can then submit artworks from the app." />}
          actions={(x) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setReviewing(x)} className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500">
                Entries
              </button>
              <button
                onClick={() => {
                  setFormError(null);
                  setDraft({
                    id: x.id,
                    title: x.title,
                    theme: x.theme,
                    description: x.description,
                    venue: x.venue,
                    curatorName: x.curatorName,
                    coverImageUrl: x.coverImageUrl,
                    startsAt: toDateInput(x.startsAt),
                    endsAt: toDateInput(x.endsAt),
                    submissionDeadline: toDateInput(x.submissionDeadline),
                    minPrice: x.minPrice ? String(x.minPrice) : '',
                    maxEntriesPerSeller: String(x.maxEntriesPerSeller),
                    isPublished: x.isPublished,
                  });
                }}
                title="Edit"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500"
              >
                <Pencil size={15} />
              </button>
              <button onClick={() => setDeleteTarget(x)} title="Delete" className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500">
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      {draft ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">{draft.id ? 'Edit exhibition' : 'New exhibition'}</h2>
              <button onClick={() => setDraft(null)} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className={LABEL}>Title *</label>
                <TextInput value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} placeholder="Monsoon Abstracts 2026" />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Theme</label>
                <TextInput value={draft.theme} onChange={(v) => setDraft({ ...draft, theme: v })} placeholder="Contemporary abstract" />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Venue</label>
                <TextInput value={draft.venue} onChange={(v) => setDraft({ ...draft, venue: v })} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Curator</label>
                <TextInput value={draft.curatorName} onChange={(v) => setDraft({ ...draft, curatorName: v })} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Starts *</label>
                <TextInput type="date" value={draft.startsAt} onChange={(v) => setDraft({ ...draft, startsAt: v })} clearable={false} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Ends *</label>
                <TextInput type="date" value={draft.endsAt} onChange={(v) => setDraft({ ...draft, endsAt: v })} clearable={false} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Submissions close</label>
                <TextInput type="date" value={draft.submissionDeadline} onChange={(v) => setDraft({ ...draft, submissionDeadline: v })} clearable={false} />
                <p className="text-[11px] text-neutral-400">Defaults to the start date.</p>
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Minimum price (₹)</label>
                <TextInput type="number" value={draft.minPrice} onChange={(v) => setDraft({ ...draft, minPrice: v })} placeholder="0 = any" />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Entries per seller</label>
                <TextInput type="number" value={draft.maxEntriesPerSeller} onChange={(v) => setDraft({ ...draft, maxEntriesPerSeller: v })} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className={LABEL}>Description</label>
                <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} />
              </div>
              <div className="sm:col-span-2">
                <CloudinaryImageField label="Cover image" value={draft.coverImageUrl} onChange={(url) => setDraft({ ...draft, coverImageUrl: url })} folder="exhibitions" />
              </div>
            </div>
            <Toggle
              checked={draft.isPublished}
              onChange={(v) => setDraft({ ...draft, isPublished: v })}
              label="Published"
              description="Visible to sellers in the app. Drafts are only seen here."
            />
            {formError ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{formError}</p>
              </div>
            ) : null}
            <div className="flex justify-end gap-2">
              <button onClick={() => setDraft(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={save} disabled={saving} className={PRIMARY_BUTTON}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        variant="danger"
        title={`Delete ${deleteTarget?.title || ''}`}
        message="Sellers' entries are removed with it. Unpublish instead if it has already run."
        confirmLabel="Delete exhibition"
      />
    </div>
  );
};

/**
 * @route /seller-exhibitions
 * First tab: every product live on the buyer website. Second: seller exhibitions.
 */
export const SellerExhibitionsPage: React.FC = () => {
  // URL: /seller-exhibitions?tab=exhibitions
  const route = useRoute();
  const tab: 'live' | 'exhibitions' = route.get('tab') === 'exhibitions' ? 'exhibitions' : 'live';
  const setTab = (v: 'live' | 'exhibitions') => route.setQuery({ tab: v === 'live' ? null : v });
  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-neutral-200 dark:border-zinc-800">
        {([
          ['live', 'Live on buyer website'],
          ['exhibitions', 'Seller exhibitions'],
        ] as const).map(([id, text]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px ${
              tab === id ? 'border-gold-500 text-gold-700 dark:text-gold-400' : 'border-transparent text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      {tab === 'live' ? (
        <>
          <div>
            <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Live on the buyer website</h1>
            <p className="text-xs text-neutral-500 mt-1">Every artwork published from Products, exactly as buyers see it.</p>
          </div>
          <LiveProductsPanel />
        </>
      ) : (
        <ExhibitionsManager />
      )}
    </div>
  );
};
