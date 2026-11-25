import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Film, ImagePlus, Loader2, Star, Trash2, Upload, Warehouse } from 'lucide-react';
import { toast } from 'sonner';
import { SafeImage } from '../common/SafeImage';
import {
  DetailingRules,
  DetailingVideo,
  ProductDetail,
  ProductDetailing,
  saveDetailingApi,
  uploadDetailingMedia,
} from '../../services/productsApi';

/**
 * Warehouse detailing: once the artwork is in the warehouse HandiMade shoots its
 * own photos and video and writes the listing. Buyers see only this.
 */

const INPUT =
  'w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:border-gold-500 disabled:opacity-60';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-500';
const BUTTON =
  'px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-1.5 disabled:opacity-50';
const PRIMARY =
  'px-4 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-1.5 disabled:opacity-50';

const FALLBACK_RULES: DetailingRules = {
  minGallery: 2,
  maxGallery: 12,
  minVideos: 1,
  maxVideos: 3,
  fields: [
    { key: 'title', label: 'Title', required: true, max: 160, min: 0 },
    { key: 'artistName', label: 'Artist name', required: true, max: 120, min: 0 },
    { key: 'category', label: 'Category', required: true, max: 80, min: 0 },
    { key: 'medium', label: 'Medium & technique', required: true, max: 160, min: 0 },
    { key: 'dimensions', label: 'Dimensions', required: true, max: 120, min: 0 },
    { key: 'year', label: 'Year', required: true, max: 20, min: 0 },
    { key: 'condition', label: 'Condition', required: true, max: 200, min: 0 },
    { key: 'description', label: 'Description', required: true, max: 5000, min: 40 },
    { key: 'certificateNumber', label: 'Certificate number', required: false, max: 80, min: 0 },
    { key: 'shipsFrom', label: 'Ships from', required: false, max: 120, min: 0 },
  ],
};

const PLACEHOLDER: Partial<Record<keyof ProductDetailing, string>> = {
  dimensions: 'e.g. 60 × 90 cm',
  condition: 'e.g. Excellent, no restoration',
  shipsFrom: 'e.g. HandiMade warehouse, Jaipur',
  description: 'What buyers read on the product page: the work, technique, story and condition.',
};

/** Start from saved detailing, or pre-fill the text from the seller (photos and video are always re-shot). */
function initialForm(p: ProductDetail): ProductDetailing {
  const d = p.detailing;
  const s = p.sellerOriginal;
  return {
    title: d?.title ?? s?.title ?? p.title ?? '',
    artistName: d?.artistName ?? s?.artistName ?? p.artistName ?? '',
    category: d?.category ?? s?.category ?? p.category ?? '',
    medium: d?.medium ?? s?.medium ?? p.medium ?? '',
    dimensions: d?.dimensions ?? s?.dimensions ?? p.dimensions ?? '',
    year: d?.year ?? s?.year ?? p.year ?? '',
    condition: d?.condition ?? s?.condition ?? p.condition ?? '',
    description: d?.description ?? s?.description ?? p.description ?? '',
    certificateNumber: d?.certificateNumber ?? s?.certificateNumber ?? '',
    certificateUrl: d?.certificateUrl ?? '',
    shipsFrom: d?.shipsFrom ?? '',
    heroImage: d?.heroImage ?? '',
    images: d?.images ?? [],
    videos: d?.videos ?? [],
  };
}

function missingOf(f: ProductDetailing, rules: DetailingRules) {
  const out: string[] = [];
  for (const field of rules.fields) {
    if (!field.required) continue;
    const v = String(f[field.key] || '').trim();
    if (!v) out.push(field.label);
    else if (field.min && v.length < field.min) out.push(`${field.label} (at least ${field.min} characters)`);
  }
  if (!f.heroImage) out.push('Hero photo');
  if (f.images.length < rules.minGallery) out.push(`At least ${rules.minGallery} gallery photos`);
  if (f.videos.length < rules.minVideos) out.push(`At least ${rules.minVideos} video`);
  return out;
}

export const WarehouseDetailingPanel: React.FC<{ product: ProductDetail; onSaved: () => void }> = ({ product: p, onSaved }) => {
  const rules = p.detailingRules || FALLBACK_RULES;
  const [form, setForm] = useState<ProductDetailing>(() => initialForm(p));
  const [uploading, setUploading] = useState<{ label: string; percent: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const heroInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const certInput = useRef<HTMLInputElement>(null);

  const editable = ['active', 'reserved'].includes(p.status) && !(p.storefront.published && p.status === 'reserved');
  const missing = useMemo(() => missingOf(form, rules), [form, rules]);
  const live = p.storefront.published;

  const set = <K extends keyof ProductDetailing>(key: K, value: ProductDetailing[K]) => setForm((f) => ({ ...f, [key]: value }));

  const upload = async (files: FileList | null, kind: 'hero' | 'gallery' | 'video' | 'cert') => {
    if (!files?.length) return;
    let list = Array.from(files);
    if (kind === 'gallery') list = list.slice(0, Math.max(rules.maxGallery - form.images.length, 0));
    if (kind === 'video') list = list.slice(0, Math.max(rules.maxVideos - form.videos.length, 0));
    if (!list.length) return toast.error(kind === 'video' ? `Up to ${rules.maxVideos} videos` : `Up to ${rules.maxGallery} gallery photos`);
    try {
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        const label = `${kind === 'video' ? 'Video' : 'Photo'} ${list.length > 1 ? `${i + 1}/${list.length}` : ''}`.trim();
        setUploading({ label, percent: 0 });
        const res = await uploadDetailingMedia(p.id, file, (percent) => setUploading({ label, percent }));
        if (kind === 'hero') set('heroImage', res.url);
        if (kind === 'cert') set('certificateUrl', res.url);
        if (kind === 'gallery') setForm((f) => ({ ...f, images: [...f.images, res.url] }));
        if (kind === 'video') setForm((f) => ({ ...f, videos: [...f.videos, { url: res.url, thumbnail: res.thumbnail, title: '' }] }));
      }
      toast.success('Uploaded. Save the detailing to keep it.');
    } catch (e: any) {
      toast.error(e?.message || 'Upload failed');
    } finally {
      setUploading(null);
    }
  };

  const makeHero = (url: string) =>
    setForm((f) => ({ ...f, heroImage: url, images: [...f.images.filter((u) => u !== url), ...(f.heroImage ? [f.heroImage] : [])] }));

  const save = async () => {
    if (live && missing.length) {
      setShowErrors(true);
      return toast.error(`This artwork is live. Fill: ${missing.join(', ')}`);
    }
    setSaving(true);
    const res = await saveDetailingApi(p.id, form);
    setSaving(false);
    if (!res.success) return toast.error(res.message || 'Could not save');
    toast.success(res.message || 'Saved');
    setShowErrors(true);
    onSaved();
  };

  const fieldError = (key: keyof ProductDetailing) => {
    if (!showErrors) return '';
    const field = rules.fields.find((f) => f.key === key);
    if (!field?.required) return '';
    const v = String(form[key] || '').trim();
    if (!v) return 'Required';
    if (field.min && v.length < field.min) return `At least ${field.min} characters (${v.length} now)`;
    return '';
  };

  return (
    <section className="rounded-2xl border-2 border-gold-500/40 bg-white dark:bg-zinc-900 p-4 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Warehouse size={18} className="text-gold-600" /> Warehouse Detailing
          </h2>
          <p className="text-xs text-neutral-500">
            HandiMade’s own photo &amp; video shoot and listing copy. Buyers see only this, never the seller’s upload.
          </p>
        </div>
        {missing.length ? (
          <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-amber-500/10 text-amber-700">{missing.length} required item(s) left</span>
        ) : (
          <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center gap-1">
            <CheckCircle2 size={13} /> Complete
          </span>
        )}
      </div>

      {!editable ? (
        <p className="text-xs text-neutral-500">
          {p.status === 'reserved' ? 'A buyer is checking out this artwork; edit the detailing after.' : 'Detailing opens once the artwork has finished review.'}
        </p>
      ) : null}

      {/* Media */}
      <div className="space-y-3">
        <div>
          <p className={LABEL}>
            Hero photo <span className="text-rose-500">*</span>
          </p>
          <p className="text-[11px] text-neutral-400 mb-1.5">The main image on the storefront card and product page.</p>
          {form.heroImage ? (
            <div className="relative inline-block">
              <SafeImage src={form.heroImage} alt="Hero" className="w-48 h-48 object-cover rounded-xl border border-neutral-200 dark:border-zinc-800" />
              {editable ? (
                <button onClick={() => set('heroImage', '')} className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-black/60 text-white" aria-label="Remove hero photo">
                  <Trash2 size={13} />
                </button>
              ) : null}
            </div>
          ) : (
            <button
              className={`w-48 h-48 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 text-xs ${
                showErrors ? 'border-rose-400 text-rose-500' : 'border-neutral-300 dark:border-zinc-700 text-neutral-500'
              } hover:border-gold-500`}
              onClick={() => heroInput.current?.click()}
              disabled={!editable || !!uploading}
            >
              <ImagePlus size={22} /> Add hero photo
            </button>
          )}
          <input ref={heroInput} type="file" accept="image/*" hidden onChange={(e) => (upload(e.target.files, 'hero'), (e.target.value = ''))} />
        </div>

        <div>
          <p className={LABEL}>
            Gallery photos <span className="text-rose-500">*</span>{' '}
            <span className="normal-case font-normal text-neutral-400">
              ({form.images.length}/{rules.maxGallery}, at least {rules.minGallery})
            </span>
          </p>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {form.images.map((src) => (
              <div key={src} className="relative group">
                <SafeImage src={src} alt="" className="w-24 h-24 object-cover rounded-lg border border-neutral-200 dark:border-zinc-800" />
                {editable ? (
                  <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => makeHero(src)} className="p-1 rounded-md bg-black/60 text-white" title="Make hero photo">
                      <Star size={12} />
                    </button>
                    <button onClick={() => set('images', form.images.filter((u) => u !== src))} className="p-1 rounded-md bg-black/60 text-white" title="Remove">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
            {editable && form.images.length < rules.maxGallery ? (
              <button
                className={`w-24 h-24 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 text-[11px] ${
                  showErrors && form.images.length < rules.minGallery ? 'border-rose-400 text-rose-500' : 'border-neutral-300 dark:border-zinc-700 text-neutral-500'
                } hover:border-gold-500`}
                onClick={() => galleryInput.current?.click()}
                disabled={!!uploading}
              >
                <ImagePlus size={18} /> Add photos
              </button>
            ) : null}
          </div>
          <input ref={galleryInput} type="file" accept="image/*" multiple hidden onChange={(e) => (upload(e.target.files, 'gallery'), (e.target.value = ''))} />
        </div>

        <div>
          <p className={LABEL}>
            Videos <span className="text-rose-500">*</span>{' '}
            <span className="normal-case font-normal text-neutral-400">
              ({form.videos.length}/{rules.maxVideos}, at least {rules.minVideos})
            </span>
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mt-1.5">
            {form.videos.map((v, i) => (
              <div key={v.url} className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-2 space-y-1.5">
                <video src={v.url} poster={v.thumbnail} controls preload="metadata" className="w-full rounded-lg max-h-56 bg-black" />
                <div className="flex gap-2">
                  <input
                    value={v.title || ''}
                    onChange={(e) =>
                      set(
                        'videos',
                        form.videos.map((x, j): DetailingVideo => (j === i ? { ...x, title: e.target.value.slice(0, 120) } : x))
                      )
                    }
                    disabled={!editable}
                    placeholder="Video caption (optional)"
                    className={INPUT}
                  />
                  {editable ? (
                    <button onClick={() => set('videos', form.videos.filter((_, j) => j !== i))} className={BUTTON} title="Remove video">
                      <Trash2 size={13} />
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
            {editable && form.videos.length < rules.maxVideos ? (
              <button
                className={`h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 text-xs ${
                  showErrors && form.videos.length < rules.minVideos ? 'border-rose-400 text-rose-500' : 'border-neutral-300 dark:border-zinc-700 text-neutral-500'
                } hover:border-gold-500`}
                onClick={() => videoInput.current?.click()}
                disabled={!!uploading}
              >
                <Film size={20} /> Add video (up to 100 MB)
              </button>
            ) : null}
          </div>
          <input ref={videoInput} type="file" accept="video/*" multiple hidden onChange={(e) => (upload(e.target.files, 'video'), (e.target.value = ''))} />
        </div>

        {uploading ? (
          <div className="rounded-xl bg-gold-500/5 border border-gold-500/30 p-3">
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-200 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Uploading {uploading.label}… {uploading.percent}%
            </p>
            <div className="mt-2 h-1.5 rounded-full bg-neutral-200 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-gold-500 transition-all" style={{ width: `${uploading.percent}%` }} />
            </div>
          </div>
        ) : null}
      </div>

      {/* Listing copy */}
      <div className="grid sm:grid-cols-2 gap-3">
        {rules.fields
          .filter((f) => f.key !== 'description')
          .map((f) => (
            <label key={f.key} className="block">
              <span className={LABEL}>
                {f.label} {f.required ? <span className="text-rose-500">*</span> : <span className="normal-case font-normal text-neutral-400">(optional)</span>}
              </span>
              <input
                value={String(form[f.key] || '')}
                onChange={(e) => set(f.key, e.target.value.slice(0, f.max) as any)}
                disabled={!editable}
                placeholder={PLACEHOLDER[f.key] || ''}
                className={`${INPUT} mt-1 ${fieldError(f.key) ? 'border-rose-400' : ''}`}
              />
              {fieldError(f.key) ? <span className="text-[11px] text-rose-500">{fieldError(f.key)}</span> : null}
            </label>
          ))}
      </div>
      <label className="block">
        <span className={LABEL}>
          Description <span className="text-rose-500">*</span>
        </span>
        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value.slice(0, 5000))}
          disabled={!editable}
          rows={6}
          placeholder={PLACEHOLDER.description}
          className={`${INPUT} mt-1 ${fieldError('description') ? 'border-rose-400' : ''}`}
        />
        <span className={`text-[11px] ${fieldError('description') ? 'text-rose-500' : 'text-neutral-400'}`}>
          {fieldError('description') || `${form.description.trim().length} characters`}
        </span>
      </label>

      <div>
        <p className={LABEL}>
          Certificate of authenticity <span className="normal-case font-normal text-neutral-400">(optional, shown to buyers)</span>
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          {form.certificateUrl ? (
            <>
              <a href={form.certificateUrl} target="_blank" rel="noreferrer" className="text-xs text-gold-600 underline">
                View uploaded certificate
              </a>
              {editable ? (
                <button onClick={() => set('certificateUrl', '')} className={BUTTON}>
                  <Trash2 size={13} /> Remove
                </button>
              ) : null}
            </>
          ) : editable ? (
            <button onClick={() => certInput.current?.click()} className={BUTTON} disabled={!!uploading}>
              <Upload size={13} /> Upload certificate photo
            </button>
          ) : (
            <span className="text-xs text-neutral-400">—</span>
          )}
        </div>
        <input ref={certInput} type="file" accept="image/*" hidden onChange={(e) => (upload(e.target.files, 'cert'), (e.target.value = ''))} />
      </div>

      {missing.length && showErrors ? (
        <div className="rounded-xl bg-amber-500/5 border border-amber-500/30 p-3 text-xs text-amber-800 dark:text-amber-300">
          Still needed before publishing: {missing.join(', ')}
        </div>
      ) : null}

      {editable ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between">
          <p className="text-[11px] text-neutral-400">
            {p.detailing?.updatedAt ? `Last saved by ${p.detailing.updatedBy || 'admin'}` : 'Not saved yet'}
            {live ? ' · Live: saving updates the storefront immediately.' : ''}
          </p>
          <button className={PRIMARY} onClick={save} disabled={saving || !!uploading}>
            {saving ? 'Saving…' : live ? 'Save & update storefront' : missing.length ? 'Save draft' : 'Save detailing'}
          </button>
        </div>
      ) : null}
    </section>
  );
};
