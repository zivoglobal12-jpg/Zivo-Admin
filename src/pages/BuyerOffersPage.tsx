import React, { useEffect, useState } from 'react';
import { ImagePlus, Pencil, Plus, RefreshCw, Tag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { SafeImage } from '../components/common/SafeImage';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, TextInput } from '../components/forms/FormComponents';
import {
  PromotionRow,
  createPromotionApi,
  deletePromotionApi,
  fetchPromotionsApi,
  updatePromotionApi,
} from '../services/api';

const PAGE_SIZE = 20;

type PromotionVM = PromotionRow & { id: string };

interface Draft {
  _id?: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  isActive: boolean;
}

const EMPTY_DRAFT: Draft = { title: '', description: '', link: '', imageUrl: '', isActive: true };

export const BuyerOffersPage: React.FC<{ setCurrentTab?: any }> = () => {
  const [promotions, setPromotions] = useState<PromotionVM[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isActive, setIsActive] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PromotionVM | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchPromotionsApi({ page, limit: PAGE_SIZE, isActive }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setPromotions((res.data || []).map((row) => ({ ...row, id: row._id })));
        setTotal(res.pagination?.total || 0);
      } else {
        setPromotions([]);
        setTotal(0);
        setError(res.message || 'Failed to load promotions');
      }
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, isActive, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const saveDraft = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setFormError('A promotion title is required.');
      return;
    }
    setIsSaving(true);
    setFormError(null);
    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      link: draft.link.trim(),
      imageUrl: draft.imageUrl,
      isActive: draft.isActive,
    };
    const res = draft._id ? await updatePromotionApi(draft._id, payload) : await createPromotionApi(payload);
    setIsSaving(false);
    if (!res.success) {
      const message =
        res.message || (draft._id ? 'The promotion could not be updated' : 'The promotion could not be published');
      setFormError(
        message.includes('Cloudinary') || message.includes('upload')
          ? `${message} — image uploads need CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the backend, or paste a public image URL instead.`
          : message
      );
      return;
    }
    toast.success(draft._id ? 'Promotion updated' : 'Promotion published to the buyer app');
    setDraft(null);
    refresh();
  };

  const toggleActive = async (promotion: PromotionVM) => {
    const res = await updatePromotionApi(promotion._id, { isActive: !promotion.isActive });
    if (res.success) {
      toast.success(promotion.isActive ? 'Promotion hidden from the buyer app' : 'Promotion is live on the buyer app');
      refresh();
    } else {
      toast.error(res.message || 'The promotion state could not be changed');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const res = await deletePromotionApi(deleteTarget._id);
    setIsDeleting(false);
    if (res.success) {
      toast.success('Promotion deleted');
      setDeleteTarget(null);
      refresh();
    } else {
      toast.error(res.message || 'The promotion could not be deleted');
    }
  };

  const columns: Column<PromotionVM>[] = [
    {
      key: 'title',
      header: 'Promotion',
      sortable: true,
      sortValue: (p) => p.title,
      accessor: (p) => (
        <div className="flex items-center gap-3 min-w-0">
          {p.imageUrl ? (
            <SafeImage src={p.imageUrl} alt={p.title} fallbackType="artwork" className="w-11 h-11 rounded-lg object-cover" />
          ) : (
            <div className="w-11 h-11 rounded-lg bg-neutral-100 dark:bg-zinc-800 flex items-center justify-center text-neutral-400">
              <Tag size={16} />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-neutral-900 dark:text-white truncate">{p.title}</p>
            <p className="text-[11px] text-neutral-400 line-clamp-1">{p.description || 'No description'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'link',
      header: 'Links to',
      accessor: (p) =>
        p.link ? (
          <span className="text-[11px] font-mono text-neutral-500 truncate">{p.link}</span>
        ) : (
          <span className="text-[11px] text-neutral-400">no target</span>
        ),
    },
    {
      key: 'isActive',
      header: 'State',
      filterValues: ['true', 'false'],
      filterFn: (p, val) => String(p.isActive) === val,
      accessor: (p) => <StatusBadge status={p.isActive ? 'active' : 'inactive'} />,
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      sortValue: (p) => p.createdAt,
      accessor: (p) => <span className="text-xs text-neutral-500">{new Date(p.createdAt).toLocaleDateString('en-GB')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Promotions</h1>
          <p className="text-xs text-neutral-500">
            Home page banners shown to every buyer in the HandiMade app. Only promotions marked live appear in the slider.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refresh}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            onClick={() => {
              setFormError(null);
              setDraft({ ...EMPTY_DRAFT });
            }}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
          >
            <Plus size={16} /> New promotion
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex-1">{error}</p>
          <button
            onClick={refresh}
            className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            Retry
          </button>
        </div>
      ) : (
        <DataTable
          data={promotions}
          columns={columns}
          title="Promotional banners"
          description={`${total} promotion${total === 1 ? '' : 's'} recorded`}
          serverSide
          totalCount={total}
          pageSize={PAGE_SIZE}
          isLoading={isLoading}
          onFilterChange={(filters) => setIsActive(filters.isActive || '')}
          onPageChange={setPage}
          emptyState={
            <EmptyState
              icon={Tag}
              title="No promotions yet"
              description="Publish a banner and it appears in the buyer app home page slider immediately."
            />
          }
          actions={(p) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => toggleActive(p)}
                title={p.isActive ? 'Hide from the buyer app' : 'Show on the buyer app'}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                  p.isActive
                    ? 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
                    : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {p.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                onClick={() => {
                  setFormError(null);
                  setDraft({
                    _id: p._id,
                    title: p.title,
                    description: p.description || '',
                    link: p.link || '',
                    imageUrl: p.imageUrl || '',
                    isActive: p.isActive,
                  });
                }}
                title="Edit promotion"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => setDeleteTarget(p)}
                title="Delete promotion"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      {draft ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">
                {draft._id ? 'Edit promotion' : 'New promotion'}
              </h2>
              <button onClick={() => setDraft(null)} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Banner title *</label>
              <TextInput value={draft.title} onChange={(val) => setDraft({ ...draft, title: val })} placeholder="Monsoon acquisitions, up to 20% off" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Subtitle</label>
              <TextInput
                value={draft.description}
                onChange={(val) => setDraft({ ...draft, description: val })}
                placeholder="One line the buyer sees under the title"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Tap target in the buyer app</label>
              <TextInput value={draft.link} onChange={(val) => setDraft({ ...draft, link: val })} placeholder="/catalog?sort=new" />
              <p className="text-[11px] text-neutral-400">A path inside the buyer app. Leave blank for a banner that does not navigate.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-neutral-400">Banner image</label>
              <TextInput
                value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl}
                onChange={(val) => setDraft({ ...draft, imageUrl: val })}
                placeholder={draft.imageUrl.startsWith('data:') ? 'A file is selected — save to upload it' : 'https://… (public URL)'}
              />
              <label className="flex items-center gap-2 text-[11px] font-semibold text-neutral-500 cursor-pointer">
                <ImagePlus size={14} />
                Upload from disk
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => setDraft((current) => (current ? { ...current, imageUrl: reader.result as string } : current));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {draft.imageUrl ? (
                <img
                  src={draft.imageUrl}
                  alt="Banner preview"
                  className="h-20 w-full object-cover rounded-xl border border-neutral-200 dark:border-zinc-700"
                />
              ) : null}
              <p className="text-[11px] text-neutral-400">
                Files uploaded from disk go to Cloudinary; the backend must have its keys configured or the save will fail with
                the reason shown below.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                className="rounded border-neutral-300"
              />
              Show this banner in the buyer app now
            </label>

            {formError ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 leading-relaxed">{formError}</p>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setDraft(null)}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-600 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                onClick={saveDraft}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium disabled:opacity-50"
              >
                {isSaving ? 'Saving…' : draft._id ? 'Save changes' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        variant="danger"
        title="Delete this promotion"
        message={`"${deleteTarget?.title || ''}" will be removed from the buyer app and this cannot be undone. Deactivate it instead if you only want it off the home page for now.`}
        confirmLabel="Delete promotion"
      />
    </div>
  );
};
