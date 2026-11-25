import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, EyeOff, Film, HandCoins, ImageOff, Package, RefreshCw, Rocket, Search, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { SafeImage } from '../components/common/SafeImage';
import { WarehouseDetailingPanel } from '../components/products/WarehouseDetailingPanel';
import { ErrorNotice, KeyValue, Panel, formatDateTime } from './BuyerCommercePages';
import {
  NegotiationStep,
  ProductCard,
  ProductDetail,
  ProductStage,
  fetchProductApi,
  fetchProductSummaryApi,
  fetchProductsApi,
  publishProductApi,
  purchaseProductApi,
  setProductPricingApi,
  unpublishProductApi,
} from '../services/productsApi';
import { fetchPayoutAppealSummaryApi, type PayoutAppealSummary } from '../services/payoutAppealsApi';
import { useRoute } from '../services/router';
import { SkeletonCardGrid, SkeletonDetail } from '../components/common/Skeleton';

/**
 * @route /products
 * Artworks that finished review. Nothing reaches buyers until the admin buys
 * it, sets HandiMade's selling price and publishes it here in one click.
 */

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';

const STAGES: { id: ProductStage | ''; label: string; hint: string }[] = [
  { id: 'ready', label: 'Ready to buy', hint: 'Reviewed, seller agreed' },
  { id: 'purchased', label: 'Purchased', hint: 'Bought, not live yet' },
  { id: 'live', label: 'Live on store', hint: 'Buyers can see it' },
  { id: 'sold', label: 'Sold', hint: 'Bought by a buyer' },
  { id: 'in_review', label: 'In review', hint: 'Seller ↔ reviewer' },
  { id: 'rejected', label: 'Rejected', hint: 'Not accepted' },
  { id: '', label: 'All', hint: '' },
];

const STAGE_BADGE: Record<ProductStage, string> = {
  in_review: 'bg-sky-500/10 text-sky-600',
  ready: 'bg-amber-500/10 text-amber-600',
  purchased: 'bg-violet-500/10 text-violet-600',
  live: 'bg-emerald-500/10 text-emerald-600',
  sold: 'bg-neutral-900/80 text-white',
  rejected: 'bg-rose-500/10 text-rose-600',
};

/** Exact dollars to the cent, e.g. $5.46. */
function usd(value: number | null | undefined) {
  return `$${(Number(value) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function inr(value: number | null | undefined) {
  return `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;
}

function stageLabel(stage: ProductStage) {
  return STAGES.find((s) => s.id === stage)?.label || stage;
}

function money(value: number | null | undefined) {
  return value ? inr(value) : '—';
}

function text(value: unknown) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

/** The reviewer checklist is saved as { handmade: true, … }; older shapes are lists. */
function checklistItems(list: unknown): { label: string; ok: boolean }[] {
  if (Array.isArray(list)) return list.map((c: any) => ({ label: String(c?.label ?? c), ok: !!c?.checked }));
  if (list && typeof list === 'object') {
    return Object.entries(list as Record<string, unknown>).map(([key, ok]) => ({
      label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
      // "damages: false" is the good answer, so show it as passing.
      ok: key === 'damages' ? !ok : !!ok,
    }));
  }
  return [];
}

const Step: React.FC<{ n: number; title: string; missing?: boolean; children?: React.ReactNode }> = ({ n, title, missing, children }) => (
  <section className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
    <p className="text-xs font-bold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
      <span className="w-5 h-5 rounded-full bg-gold-500/15 text-gold-700 text-[10px] flex items-center justify-center">{n}</span>
      {title}
    </p>
    {missing ? <p className="text-xs text-neutral-400">Not recorded.</p> : <div className="space-y-2">{children}</div>}
  </section>
);

const APPEAL_LABEL: Record<string, { label: string; tone: string }> = {
  pending: { label: 'Unlock appeal pending', tone: 'text-sky-600' },
  approved: { label: 'Unlock approved', tone: 'text-emerald-600' },
  rejected: { label: 'Unlock appeal rejected', tone: 'text-rose-600' },
  info_requested: { label: 'Waiting for seller details', tone: 'text-amber-600' },
};

/* ───────────────────────────── list ───────────────────────────── */

export const ProductsPage: React.FC<{ openPayoutAppeals?: () => void }> = ({ openPayoutAppeals }) => {
  const [appeals, setAppeals] = useState<PayoutAppealSummary | null>(null);
  // URL: /products?stage=live&q=…&page=2, and /products/<id> for one product.
  const route = useRoute();
  const stageParam = route.get('stage');
  const stage = (STAGES.some((s) => s.id === stageParam) ? stageParam : '') as ProductStage | '';
  const setStage = (s: ProductStage | '') => route.setQuery({ stage: s, page: null });
  const query = route.get('q');
  const [search, setSearch] = useState(query);
  const page = Math.max(Math.floor(route.getNumber('page', 1)), 1);
  const setPage = (v: number | ((p: number) => number)) => {
    const n = typeof v === 'function' ? v(page) : v;
    route.setQuery({ page: n > 1 ? n : null });
  };
  const [rows, setRows] = useState<ProductCard[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState<Partial<Record<ProductStage, number>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const openId = route.param || null;
  const setOpenId = (id: string | null) => route.setParam(id, { keepQuery: true });

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== query) route.setQuery({ q: search.trim(), page: null });
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchProductsApi({ stage, search: query, page, limit: 24 }), fetchProductSummaryApi()]).then(([list, sum]) => {
      if (cancelled) return;
      if (list.success) {
        setRows(list.data || []);
        setTotalPages(list.pagination?.totalPages || 1);
      } else setError(list.message || 'Products could not be loaded');
      if (sum.success && sum.data) setCounts(sum.data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [stage, query, page, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  // Only the owner can open Payout Appeals; for anyone else the summary is refused and the button stays hidden.
  useEffect(() => {
    fetchPayoutAppealSummaryApi().then((res) => setAppeals(res.success && res.data ? res.data : null));
  }, [reloadKey]);
  const appealCount = appeals ? appeals.pending + appeals.openWithdrawals : 0;

  if (openId) {
    return (
      <ProductDetailView
        id={openId}
        back={() => {
          setOpenId(null);
          refresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-neutral-900 dark:text-white">Products</h1>
          <p className="text-sm text-neutral-500 mt-1 max-w-2xl">
            Artworks that finished seller ↔ reviewer review. Buy them, set HandiMade's selling price, and publish to the buyer storefront in one click.
          </p>
        </div>
        <div className="flex gap-2">
          {appeals && openPayoutAppeals ? (
            <button onClick={openPayoutAppeals} className={PRIMARY_BUTTON}>
              <HandCoins size={15} /> Payout Appeals
              {appealCount ? <span className="ml-1 px-1.5 py-0.5 rounded-md bg-white/25 text-[10px]">{appealCount}</span> : null}
            </button>
          ) : null}
          <button onClick={refresh} className={SECONDARY_BUTTON}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-3">
        {STAGES.map((s) => (
          <button
            key={s.id || 'all'}
            onClick={() => {
              setStage(s.id);
            }}
            className={`text-left p-3 rounded-2xl border transition-colors ${
              stage === s.id ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-gold-500'
            }`}
          >
            <p className={LABEL}>{s.label}</p>
            <p className="mt-1 text-xl font-bold text-neutral-900 dark:text-white">
              {s.id ? counts[s.id] ?? '—' : Object.values(counts).reduce((n, c) => n + (c || 0), 0) || '—'}
            </p>
            {s.hint ? <p className="text-[11px] text-neutral-500">{s.hint}</p> : null}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, artist, category, medium"
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:border-gold-500"
        />
      </div>

      {error ? <ErrorNotice message={error} onRetry={refresh} /> : null}

      {loading && !rows.length ? (
        <SkeletonCardGrid count={8} />
      ) : rows.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {rows.map((p) => (
            <button key={p.id} onClick={() => setOpenId(p.id)} className="group text-left">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800">
                {p.imageUrl ? (
                  <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400">
                    <ImageOff />
                  </div>
                )}
                <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-1 rounded-lg backdrop-blur ${STAGE_BADGE[p.stage]}`}>{stageLabel(p.stage)}</span>
              </div>
              <div className="pt-2.5 space-y-0.5">
                <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">{p.title}</p>
                <p className="text-xs text-neutral-500 truncate">
                  {p.artistName} · {p.medium}
                </p>
                <p className="text-xs text-neutral-500 truncate">{p.dimensions}</p>
                <div className="flex items-baseline gap-2 pt-1">
                  {p.sellingPriceInr ? (
                    <>
                      <span className="text-sm font-bold text-neutral-900 dark:text-white">{inr(p.sellingPriceInr)}</span>
                      {p.sellingPriceUsd ? <span className="text-[11px] text-neutral-500">{usd(p.sellingPriceUsd)}</span> : null}
                    </>
                  ) : (
                    <span className="text-[11px] font-semibold text-amber-600">No selling price yet</span>
                  )}
                </div>
                <p className="text-[11px] text-neutral-400">Seller price {inr(p.sellerPriceInr)}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-neutral-500">
          <Package className="mx-auto mb-2 text-neutral-300" />
          <p className="text-sm">Nothing here.</p>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <button className={SECONDARY_BUTTON} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span className="text-xs text-neutral-500">
            Page {page} of {totalPages}
          </span>
          <button className={SECONDARY_BUTTON} disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
};

/* ───────────────────────────── detail ───────────────────────────── */

const WHO: Record<NegotiationStep['by'], { label: string; tone: string }> = {
  seller: { label: 'Seller', tone: 'bg-amber-500/10 text-amber-700 border-amber-500/30' },
  reviewer: { label: 'Reviewer', tone: 'bg-sky-500/10 text-sky-700 border-sky-500/30' },
  ai: { label: 'AI valuation', tone: 'bg-violet-500/10 text-violet-700 border-violet-500/30' },
  system: { label: 'System', tone: 'bg-neutral-500/10 text-neutral-600 border-neutral-500/30' },
};

const ACTION: Record<string, string> = {
  listed: 'Listed the artwork',
  offer: 'Made an offer',
  counter: 'Sent a counter offer',
  accepted: 'Accepted',
  approved: 'Approved',
  rejected: 'Rejected',
  valuation: 'Price valuation',
};

const ProductDetailView: React.FC<{ id: string; back: () => void }> = ({ id, back }) => {
  const [p, setP] = useState<ProductDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmManual, setConfirmManual] = useState(false);
  const [busy, setBusy] = useState('');

  const load = useCallback(() => {
    fetchProductApi(id).then((res) => {
      if (!res.success || !res.data) return setError(res.message || 'Product not found');
      setP(res.data);
      setImage((current) => current || res.data!.sellerOriginal?.imageUrl || res.data!.imageUrl);
      setPrice(res.data.storefront.priceInr ? String(res.data.storefront.priceInr) : '');
      setNotes(res.data.storefront.adminNotes || '');
    });
  }, [id]);
  useEffect(load, [load]);

  const run = async (label: string, fn: () => Promise<{ success: boolean; message?: string }>) => {
    setBusy(label);
    const res = await fn();
    setBusy('');
    if (!res.success) return toast.error(res.message || 'That did not work');
    toast.success(res.message || 'Saved');
    load();
  };

  if (error) return <ErrorNotice message={error} onRetry={load} />;
  if (!p) return <SkeletonDetail />;

  // The seller's own upload (the public fields hold the warehouse detailing once live).
  const orig = p.sellerOriginal || {
    title: p.title, artistName: p.artistName, category: p.category, medium: p.medium, dimensions: p.dimensions, year: p.year,
    description: p.description, condition: p.condition, certificateNumber: p.certificateNumber, certificateUrl: p.certificateUrl,
    imageUrl: p.imageUrl, additionalImages: p.additionalImages, videoUrl: p.videoUrl, videos: p.videos, location: p.location,
  };
  const images = [orig.imageUrl, ...(orig.additionalImages || [])].filter(Boolean);
  const videos = [
    ...(orig.videos || []).filter((v) => v?.url),
    ...(orig.videoUrl && !(orig.videos || []).some((v) => v?.url === orig.videoUrl) ? [{ url: orig.videoUrl }] : []),
  ] as { title?: string; url: string; thumbnail?: string }[];
  const shown = image || images[0] || videos[0]?.url || '';
  const shownIsVideo = videos.some((v) => v.url === shown);
  const detailingComplete = !!p.detailing?.complete;
  const sub = p.sellerSubmission;
  const report = p.reviewReport;
  const rate = p.pricing.usdToInrRate;
  const priceNum = Math.round(Number(price) || 0);
  const usdPreview = rate && priceNum ? Math.max(Math.round((priceNum / rate) * 100) / 100, 0.01) : null;
  const rateLabel = rate
    ? `1 USD = ₹${rate.toLocaleString('en-IN', { maximumFractionDigits: 4 })} · ${
        p.pricing.rateMode === 'manual' ? 'fixed rate' : 'live market rate'
      }${p.pricing.rateSource ? ` (${p.pricing.rateSource})` : ''}${
        p.pricing.rateUpdatedAt ? `, updated ${formatDateTime(p.pricing.rateUpdatedAt)}` : ''
      }`
    : 'No exchange rate available';
  const margin = priceNum ? priceNum - p.pricing.agreedInr : 0;
  const canPrice = p.status === 'active';
  const priceSaved = p.storefront.priceInr > 0 && p.storefront.priceInr === priceNum;

  // Conversation: recorded steps, plus older notes for artworks reviewed before history was kept.
  const steps: NegotiationStep[] = [...(p.negotiation || [])];
  if (!steps.length) {
    if (p.pricing.reasoning) steps.push({ by: 'ai', action: 'valuation', amount: p.pricing.estimatedValueInr, note: p.pricing.reasoning, at: p.updatedAt });
    if (p.pricing.currentOfferInr) steps.push({ by: 'reviewer', action: 'offer', amount: p.pricing.currentOfferInr, note: 'Last offer on record', at: p.updatedAt });
    if (p.pricing.counterOfferCount) steps.push({ by: 'seller', action: 'counter', note: `${p.pricing.counterOfferCount} counter offer(s) on record`, at: p.updatedAt });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <button onClick={back} className="text-xs font-semibold text-neutral-500 hover:text-gold-600 flex items-center gap-1 mb-2">
            <ArrowLeft size={14} /> All products
          </button>
          <h1 className="text-2xl font-serif font-bold text-neutral-900 dark:text-white">{p.title}</h1>
          <p className="text-sm text-neutral-500">
            {p.artistName} · {p.year} · <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${STAGE_BADGE[p.stage]}`}>{stageLabel(p.stage)}</span>
          </p>
        </div>
      </div>

      <WarehouseDetailingPanel key={p.detailing?.updatedAt || 'new'} product={p} onSaved={load} />

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Images + details, like the buyer page */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-900">
            {shownIsVideo ? (
              <video key={shown} src={shown} controls className="w-full max-h-[560px] bg-black" />
            ) : shown ? (
              <SafeImage src={shown} alt={orig.title} className="w-full max-h-[560px] object-contain" />
            ) : (
              <div className="h-72" />
            )}
          </div>
          <p className="text-[11px] text-neutral-400 -mt-2">Seller’s own photos &amp; video (buyers never see these).</p>
          {images.length + videos.length > 1 ? (
            <div className="flex gap-2 flex-wrap">
              {images.map((src) => (
                <button key={src} onClick={() => setImage(src)} className={`rounded-lg overflow-hidden border-2 ${shown === src ? 'border-gold-500' : 'border-transparent'}`}>
                  <SafeImage src={src} alt="" className="w-16 h-16 object-cover" />
                </button>
              ))}
              {videos.map((v) => (
                <button
                  key={v.url}
                  onClick={() => setImage(v.url)}
                  className={`w-16 h-16 rounded-lg border-2 bg-neutral-900 text-white flex flex-col items-center justify-center text-[10px] gap-0.5 ${shown === v.url ? 'border-gold-500' : 'border-transparent'}`}
                >
                  <Film size={16} /> Video
                </button>
              ))}
            </div>
          ) : null}
          <Panel title="Seller submission · Steps 1–5">
            <div className="space-y-4">
              <Step n={1} title="Photos & video">
                <p className="text-xs text-neutral-500">
                  {images.length} photo{images.length === 1 ? '' : 's'} · {videos.length} video{videos.length === 1 ? '' : 's'}
                </p>
                {images.length ? (
                  <div className="flex gap-2 flex-wrap">
                    {images.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer" className="rounded-lg overflow-hidden border border-neutral-200 dark:border-zinc-800">
                        <SafeImage src={src} alt="" className="w-20 h-20 object-cover" />
                      </a>
                    ))}
                  </div>
                ) : null}
                {videos.map((v) => (
                  <div key={v.url}>
                    {v.title ? <p className="text-[11px] text-neutral-500 mb-1">{v.title}</p> : null}
                    <video src={v.url} poster={v.thumbnail} controls className="w-full rounded-xl border border-neutral-200 dark:border-zinc-800 max-h-80" />
                  </div>
                ))}
              </Step>
              <Step n={2} title="General & physical info">
                <KeyValue label="Title" value={orig.title || '—'} />
                <KeyValue label="Artist" value={orig.artistName || '—'} />
                <KeyValue label="Category" value={orig.category || '—'} />
                <KeyValue label="Medium & technique" value={orig.medium || '—'} />
                <KeyValue label="Dimensions" value={orig.dimensions || '—'} />
                <KeyValue label="Year created" value={orig.year || '—'} />
                {orig.description ? (
                  <div>
                    <p className={LABEL}>Description & narrative</p>
                    <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 whitespace-pre-line">{orig.description}</p>
                  </div>
                ) : null}
              </Step>
              <Step n={3} title="Condition & provenance">
                <KeyValue label="Condition" value={orig.condition || '—'} />
                <KeyValue label="Provenance" value={p.provenance || '—'} />
                <KeyValue
                  label="Certificate"
                  value={
                    orig.certificateUrl ? (
                      <a href={orig.certificateUrl} target="_blank" rel="noreferrer" className="text-gold-600 underline">
                        {orig.certificateNumber || 'View certificate'}
                      </a>
                    ) : (
                      orig.certificateNumber || '—'
                    )
                  }
                />
                <KeyValue label="Notes / curator remarks" value={p.notes || '—'} />
              </Step>
              <Step n={4} title="Pricing & reserves">
                <KeyValue label="Asking price" value={money(sub?.askingPriceInr ?? p.pricing.sellerAskingInr)} />
                <KeyValue label="Estimated market value" value={money(sub?.estimatedValueInr)} />
                <KeyValue label="Minimum acceptable price" value={money(sub?.minPriceInr)} />
              </Step>
              <Step n={5} title="Pickup location & submit">
                <KeyValue label="Location" value={sub?.location || orig.location || '—'} />
                {sub?.locationType ? <KeyValue label="Location type" value={sub.locationType} /> : null}
                <KeyValue label="Submitted" value={sub?.submittedAt ? formatDateTime(sub.submittedAt) : formatDateTime(p.createdAt)} />
              </Step>
            </div>
          </Panel>

          <Panel title="Reviewer report · Steps 1–5">
            {report && (report.authenticity || report.pricing || report.recommendation || report.offer || report.rejection) ? (
              <div className="space-y-4">
                <Step n={1} title="Authenticity inspection" missing={!report.authenticity}>
                  {report.authenticity ? (
                    <>
                      {checklistItems(report.authenticity.checklist).length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {checklistItems(report.authenticity.checklist).map((c) => (
                            <span
                              key={c.label}
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                                c.ok ? 'bg-emerald-500/10 text-emerald-700' : 'bg-rose-500/10 text-rose-700'
                              }`}
                            >
                              {c.ok ? '✓' : '✗'} {c.label}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      <KeyValue label="Frame material" value={text(report.authenticity.frameMaterial)} />
                      <KeyValue label="Art movement" value={text(report.authenticity.artMovement)} />
                      <KeyValue label="Canvas grade" value={text(report.authenticity.canvasGrade)} />
                      <KeyValue label="Confidence" value={report.authenticity.confidenceLevel != null ? `${report.authenticity.confidenceLevel}%` : '—'} />
                      <KeyValue label="Pigment century" value={text(report.authenticity.pigmentCentury)} />
                      <KeyValue label="Certificate serial" value={text(report.authenticity.certSerial)} />
                      <KeyValue
                        label="Scores (finish / creativity / material)"
                        value={[report.authenticity.finishScore, report.authenticity.creativityScore, report.authenticity.materialScore].map((v) => (v ?? '—')).join(' / ')}
                      />
                      <KeyValue label="Restoration notes" value={text(report.authenticity.restorationNotes)} />
                      <KeyValue label="Inspector notes" value={text(report.authenticity.inspectorNotes)} />
                    </>
                  ) : null}
                </Step>
                <Step n={2} title="Price evaluation" missing={!report.pricing}>
                  {report.pricing ? (
                    <>
                      <KeyValue label="Range" value={`${money(report.pricing.minPrice)} – ${money(report.pricing.maxPrice)}`} />
                      <KeyValue label="Recommended price" value={money(report.pricing.recommendedPrice)} />
                      <KeyValue label="Demand index" value={text(report.pricing.demandIndex)} />
                      <KeyValue label="Popularity" value={text(report.pricing.popularity)} />
                      <KeyValue label="Reasoning" value={text(report.pricing.reasoning)} />
                    </>
                  ) : null}
                </Step>
                <Step n={3} title="AI recommendation" missing={!report.recommendation}>
                  {report.recommendation ? (
                    <>
                      <KeyValue label="Target value" value={money(report.recommendation.targetValue)} />
                      <KeyValue label="Risk notes" value={text(report.recommendation.riskNotes)} />
                    </>
                  ) : null}
                </Step>
                <Step n={4} title="Offer to seller" missing={!report.offer}>
                  {report.offer ? (
                    <>
                      <KeyValue label="Offer amount" value={<b>{money(report.offer.offerAmount)}</b>} />
                      <KeyValue label="Justification" value={text(report.offer.justification)} />
                      <KeyValue label="Team notes" value={text(report.offer.teamNotes)} />
                    </>
                  ) : null}
                </Step>
                <Step n={5} title="Summary & decision">
                  {report.rejection ? (
                    <p className="text-xs font-semibold text-rose-600">
                      Rejected at {text(report.rejection.step)}: {text(report.rejection.reason)}
                      {report.rejection.at ? ` · ${formatDateTime(report.rejection.at)}` : ''}
                    </p>
                  ) : report.offer ? (
                    <p className="text-xs font-semibold text-emerald-600">
                      Offer of {money(report.offer.offerAmount)} submitted
                      {report.offer.completedAt ? ` · ${formatDateTime(report.offer.completedAt)}` : ''}
                    </p>
                  ) : (
                    <p className="text-xs text-neutral-500">Not submitted yet.</p>
                  )}
                  {p.reviewerNotes ? <KeyValue label="Reviewer notes" value={p.reviewerNotes} /> : null}
                </Step>
              </div>
            ) : (
              <p className="text-sm text-neutral-500">
                No step-by-step report recorded. Reviews done in the updated reviewer app save all five steps here.
              </p>
            )}
          </Panel>

          <Panel title="Seller ↔ reviewer conversation">
            {steps.length ? (
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={i} className={`flex ${s.by === 'seller' ? 'justify-start' : s.by === 'reviewer' ? 'justify-end' : 'justify-center'}`}>
                    <div className={`max-w-[85%] rounded-2xl border px-3.5 py-2.5 ${WHO[s.by]?.tone || WHO.system.tone}`}>
                      <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">
                        {WHO[s.by]?.label || s.by}
                        {s.by === 'reviewer' && p.reviewerDetail ? ` · ${p.reviewerDetail.name}` : ''}
                        {s.by === 'seller' && p.sellerDetail ? ` · ${p.sellerDetail.name}` : ''}
                      </p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {ACTION[s.action] || s.action}
                        {s.amount ? ` · ${inr(s.amount)}` : ''}
                      </p>
                      {s.note ? <p className="text-xs text-neutral-700 dark:text-neutral-300 mt-0.5 whitespace-pre-line">{s.note}</p> : null}
                      <p className="text-[10px] text-neutral-500 mt-1">{formatDateTime(s.at)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-500">No conversation recorded yet.</p>
            )}
            {p.reviewerNotes ? (
              <div className="mt-4 rounded-xl bg-sky-500/5 border border-sky-500/20 p-3">
                <p className={LABEL}>Reviewer notes</p>
                <p className="text-sm text-neutral-800 dark:text-neutral-200 whitespace-pre-line">{p.reviewerNotes}</p>
              </div>
            ) : null}
            {!p.negotiation?.length ? (
              <p className="mt-3 text-[11px] text-neutral-400">Full step-by-step history is recorded for artworks reviewed from now on.</p>
            ) : null}
          </Panel>
        </div>

        {/* Buy · price · publish */}
        <div className="lg:col-span-2 space-y-4">
          <Panel title="Pricing & publish">
            <div className="space-y-2">
              <KeyValue label="Seller's asking price" value={p.pricing.sellerAskingInr ? inr(p.pricing.sellerAskingInr) : '—'} />
              <KeyValue label="Agreed with seller (purchase price)" value={<b>{inr(p.pricing.agreedInr)}</b>} />
              <KeyValue label="AI estimated value" value={p.pricing.estimatedValueInr ? inr(p.pricing.estimatedValueInr) : '—'} />
              <KeyValue
                label="AI range"
                value={p.pricing.minPriceInr || p.pricing.maxPriceInr ? `${inr(p.pricing.minPriceInr)} – ${inr(p.pricing.maxPriceInr)}` : '—'}
              />
            </div>
            {p.pricing.reasoning ? <p className="mt-2 text-[11px] text-neutral-500">{p.pricing.reasoning}</p> : null}

            {/* 1. Purchase */}
            <div className="mt-5 rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
              <p className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <ShoppingCart size={14} /> 1. Purchase from seller
              </p>
              {p.storefront.purchased ? (
                <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 size={14} /> Purchased
                  {p.storefront.purchasedVia === 'pickup' ? ' (pickup & inspection approved)' : p.storefront.purchasedVia === 'legacy' ? ' (already listed before)' : ''}
                  {p.storefront.purchasedAt ? ` · ${formatDateTime(p.storefront.purchasedAt)}` : ''}
                </p>
              ) : p.status !== 'active' ? (
                <p className="text-xs text-neutral-500">Available once the reviewer and seller agree on a price.</p>
              ) : (
                <>
                  <p className="text-[11px] text-neutral-500">
                    Pickup: {p.acquisition.pickup ? `${p.acquisition.pickup.taskNumber} · ${p.acquisition.pickup.status.replace(/_/g, ' ')}` : 'not scheduled'}
                    {p.acquisition.inspection ? ` · inspection ${p.acquisition.inspection.status.replace(/_/g, ' ')}` : ''}. Paying the seller through Delivery → Product
                    Verification marks it purchased automatically.
                  </p>
                  <label className="flex items-start gap-2 text-xs cursor-pointer">
                    <input type="checkbox" checked={confirmManual} onChange={(e) => setConfirmManual(e.target.checked)} className="mt-0.5 accent-amber-600" />
                    HandiMade has bought this artwork from the seller for {inr(p.pricing.agreedInr)}.
                  </label>
                  <button
                    className={SECONDARY_BUTTON}
                    disabled={!confirmManual || busy === 'purchase'}
                    onClick={() => run('purchase', () => purchaseProductApi(p.id, true))}
                  >
                    {busy === 'purchase' ? 'Saving…' : 'Mark as purchased'}
                  </button>
                </>
              )}
            </div>

            {/* 2. Selling price */}
            <div className="mt-3 rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
              <p className="text-xs font-bold text-neutral-900 dark:text-white">2. HandiMade's selling price</p>
              <div className="flex items-center rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus-within:border-gold-500">
                <span className="pl-3 pr-2 text-sm font-bold text-neutral-700 dark:text-neutral-200">₹</span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  disabled={!canPrice}
                  inputMode="numeric"
                  placeholder="Selling price in rupees"
                  className="flex-1 px-1 py-2 bg-transparent text-sm font-semibold text-neutral-900 dark:text-white focus:outline-none"
                />
              </div>
              {priceNum ? (
                <p className="text-[11px] text-neutral-500">
                  Buyers see {usdPreview ? <b className="text-neutral-900 dark:text-white">{usd(usdPreview)}</b> : 'the dollar price'} · margin{' '}
                  <b className={margin >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                    {margin >= 0 ? '+' : '−'}
                    {inr(Math.abs(margin))}
                  </b>{' '}
                  {p.pricing.agreedInr ? `(${Math.round((margin / p.pricing.agreedInr) * 100)}%)` : ''}
                </p>
              ) : null}
              <p className="text-[10px] text-neutral-400">{rateLabel}</p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={!canPrice}
                rows={2}
                placeholder="Internal pricing note (optional)"
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:border-gold-500"
              />
              <button
                className={SECONDARY_BUTTON}
                disabled={!canPrice || !priceNum || busy === 'price'}
                onClick={() => run('price', () => setProductPricingApi(p.id, { priceInr: priceNum, adminNotes: notes }))}
              >
                {busy === 'price' ? 'Saving…' : priceSaved ? 'Price saved' : 'Save price'}
              </button>
            </div>

            {/* 3. Publish */}
            <div className="mt-3 rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
              <p className="text-xs font-bold text-neutral-900 dark:text-white">3. Buyer storefront</p>
              {p.storefront.published ? (
                <>
                  <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 size={14} /> Live at {inr(p.storefront.priceInr)}
                    {p.storefront.publishedAt ? ` · since ${formatDateTime(p.storefront.publishedAt)}` : ''}
                  </p>
                  {p.status === 'active' ? (
                    <button className={SECONDARY_BUTTON} disabled={busy === 'unpublish'} onClick={() => run('unpublish', () => unpublishProductApi(p.id))}>
                      <EyeOff size={14} /> {busy === 'unpublish' ? 'Removing…' : 'Remove from storefront'}
                    </button>
                  ) : (
                    <p className="text-[11px] text-neutral-500">A buyer is checking out or has bought it.</p>
                  )}
                </>
              ) : (
                <>
                  <button
                    className={`${PRIMARY_BUTTON} w-full py-3`}
                    disabled={!p.storefront.purchased || !p.storefront.priceInr || !detailingComplete || p.status !== 'active' || busy === 'publish'}
                    onClick={() => run('publish', () => publishProductApi(p.id))}
                  >
                    <Rocket size={15} /> {busy === 'publish' ? 'Publishing…' : 'Publish to buyer storefront'}
                  </button>
                  {!p.storefront.purchased || !p.storefront.priceInr || !detailingComplete ? (
                    <p className="text-[11px] text-neutral-500 text-center">
                      {!p.storefront.purchased ? 'Purchase it first. ' : ''}
                      {!p.storefront.priceInr ? 'Save a selling price first. ' : ''}
                      {!detailingComplete ? 'Complete the Warehouse Detailing first (buyers see only that).' : ''}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </Panel>

          <Panel title="Seller wallet credit">
            {p.sellerCredit ? (
              <div className="space-y-2">
                <KeyValue
                  label="Status"
                  value={
                    <span
                      className={`font-bold ${
                        p.sellerCredit.status === 'locked' ? 'text-amber-600' : p.sellerCredit.status === 'released' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {p.sellerCredit.status === 'locked' ? 'Pending · locked' : p.sellerCredit.status === 'released' ? 'Unlocked (available)' : 'Reversed'}
                    </span>
                  }
                />
                <KeyValue label="Amount" value={<b>{inr(p.sellerCredit.amountInr)}</b>} />
                {p.sellerCredit.commissionPercent ? <KeyValue label="HandiMade commission" value={`${p.sellerCredit.commissionPercent}%`} /> : null}
                <KeyValue label="Locked" value={`${p.sellerCredit.lockedVia === 'listing' ? 'When listed' : 'At pickup'}${p.sellerCredit.lockedAt ? ` · ${formatDateTime(p.sellerCredit.lockedAt)}` : ''}`} />
                {p.sellerCredit.releasedAt ? <KeyValue label="Unlocked" value={formatDateTime(p.sellerCredit.releasedAt)} /> : null}
                {p.payoutAppeal ? (
                  <div className="mt-2 rounded-xl bg-neutral-50 dark:bg-zinc-900 p-3 space-y-1">
                    <p className={`text-xs font-bold ${APPEAL_LABEL[p.payoutAppeal.status]?.tone || ''}`}>
                      {APPEAL_LABEL[p.payoutAppeal.status]?.label || p.payoutAppeal.status} · {p.payoutAppeal.appealNumber}
                    </p>
                    {p.payoutAppeal.adminRemarks ? <p className="text-[11px] text-neutral-500">{p.payoutAppeal.adminRemarks}</p> : null}
                    <p className="text-[11px] text-neutral-500">Open Products → Payout Appeals to act on it.</p>
                  </div>
                ) : p.sellerCredit.status === 'locked' ? (
                  <p className="text-[11px] text-neutral-500">The seller has not asked to unlock this amount yet.</p>
                ) : null}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">Nothing credited yet. Publishing to the storefront credits the seller as locked.</p>
            )}
          </Panel>

          <Panel title="Seller">
            {p.sellerDetail ? (
              <div className="space-y-2">
                <KeyValue label="Name" value={p.sellerDetail.name} />
                <KeyValue label="Mobile" value={p.sellerDetail.phone || '—'} />
                {p.sellerDetail.email ? <KeyValue label="Email" value={p.sellerDetail.email} /> : null}
                <KeyValue label="Location" value={[p.sellerDetail.city, p.sellerDetail.state].filter(Boolean).join(', ') || '—'} />
                <KeyValue label="Aadhaar" value={p.sellerDetail.aadhaarVerified ? 'Verified by OTP' : 'Not verified by OTP'} />
                <KeyValue label="Member since" value={formatDateTime(p.sellerDetail.memberSince)} />
              </div>
            ) : (
              <p className="text-sm text-neutral-500">—</p>
            )}
          </Panel>

          <Panel title="Reviewer">
            {p.reviewerDetail ? (
              <div className="space-y-2">
                <KeyValue label="Name" value={p.reviewerDetail.name} />
                <KeyValue label="Email" value={p.reviewerDetail.email || '—'} />
                <KeyValue label="Mobile" value={p.reviewerDetail.mobile || '—'} />
                <KeyValue label="Location" value={[p.reviewerDetail.city, p.reviewerDetail.state].filter(Boolean).join(', ') || '—'} />
              </div>
            ) : (
              <p className="text-sm text-neutral-500">Not assigned.</p>
            )}
          </Panel>

          {p.history.length ? (
            <Panel title="Admin activity">
              <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
                {p.history.map((h) => (
                  <div key={h._id} className="py-2 text-[11px] flex justify-between gap-3">
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                      {h.action.replace(/_/g, ' ')}
                      {h.meta?.after ? ` → ${inr(h.meta.after)}` : ''}
                    </span>
                    <span className="text-neutral-400 text-right">
                      {h.actorName}
                      <br />
                      {formatDateTime(h.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
};
