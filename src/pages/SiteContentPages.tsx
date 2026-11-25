import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  FileText,
  HelpCircle,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, TextInput, Textarea, Toggle } from '../components/forms/FormComponents';
import { CloudinaryImageField } from '../components/forms/CloudinaryImageField';
import { ErrorNotice, Panel, formatDateTime } from './BuyerCommercePages';
import {
  ArticleRow,
  SitePageBlock,
  SitePageRow,
  createArticleApi,
  deleteArticleApi,
  deleteSitePageApi,
  fetchAdminArticlesApi,
  fetchAdminSitePageApi,
  fetchAdminSitePagesApi,
  saveSitePageApi,
  updateArticleApi,
} from '../services/api';

/** Where the buyer storefront lives, for "view live" links. */
const STOREFRONT_URL = (import.meta.env?.VITE_BUYER_URL as string | undefined)?.replace(/\/$/, '') || '';

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';

const BLOCK_TYPES: Array<{ type: SitePageBlock['type']; label: string; hint: string }> = [
  { type: 'paragraph', label: 'Paragraph', hint: 'A heading (optional) and running text.' },
  { type: 'heading', label: 'Section heading', hint: 'A large heading that opens a section.' },
  { type: 'faq', label: 'FAQ', hint: 'Questions that expand to show their answer.' },
  { type: 'list', label: 'List', hint: 'Short points, each with an optional detail line.' },
  { type: 'steps', label: 'Steps', hint: 'A numbered process.' },
];

const HAS_ITEMS: Array<SitePageBlock['type']> = ['faq', 'list', 'steps'];

/** Pages the storefront links to from its footer; offered as quick-create shortcuts. */
const STOREFRONT_SLUGS = ['faq', 'returns', 'about', 'advisory', 'terms', 'privacy', 'shipping', 'trade', 'careers'];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const PageTitle: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({ title, description, children }) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-xs text-neutral-500 max-w-2xl">{description}</p>
    </div>
    {children ? <div className="flex items-center gap-2 flex-wrap">{children}</div> : null}
  </div>
);

/* ============================================================ Block editor */

const BlockEditor: React.FC<{
  block: SitePageBlock;
  index: number;
  count: number;
  onChange: (block: SitePageBlock) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}> = ({ block, index, count, onChange, onMove, onRemove }) => {
  const items = block.items || [];
  const isFaq = block.type === 'faq';
  const setItem = (i: number, patch: Partial<{ label: string; detail: string }>) =>
    onChange({ ...block, items: items.map((item, j) => (j === i ? { ...item, ...patch } : item)) });

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 p-4 space-y-3 bg-neutral-50/60 dark:bg-zinc-900/40">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-neutral-400 w-5">{index + 1}</span>
        <select
          value={block.type}
          onChange={(e) => onChange({ ...block, type: e.target.value as SitePageBlock['type'] })}
          className="text-xs font-bold rounded-lg border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5"
        >
          {BLOCK_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
            </option>
          ))}
        </select>
        <span className="text-[11px] text-neutral-400 flex-1 truncate">{BLOCK_TYPES.find((t) => t.type === block.type)?.hint}</span>
        <button onClick={() => onMove(-1)} disabled={index === 0} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30" title="Move up">
          <ArrowUp size={14} />
        </button>
        <button onClick={() => onMove(1)} disabled={index === count - 1} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30" title="Move down">
          <ArrowDown size={14} />
        </button>
        <button onClick={onRemove} className="p-1 text-neutral-400 hover:text-rose-500" title="Remove block">
          <Trash2 size={14} />
        </button>
      </div>

      <TextInput value={block.heading || ''} onChange={(val) => onChange({ ...block, heading: val })} placeholder={isFaq ? 'Section title, e.g. Shipping & delivery' : 'Heading (optional)'} />
      {block.type !== 'heading' ? (
        <Textarea
          value={block.body || ''}
          onChange={(e) => onChange({ ...block, body: e.target.value })}
          rows={block.type === 'paragraph' ? 4 : 2}
          placeholder={block.type === 'paragraph' ? 'Text. Leave a blank line between paragraphs.' : 'Intro line (optional)'}
        />
      ) : null}

      {HAS_ITEMS.includes(block.type) ? (
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-gold-600 w-6">{isFaq ? 'Q' : `${i + 1}.`}</span>
                <div className="flex-1">
                  <TextInput value={item.label} onChange={(val) => setItem(i, { label: val })} placeholder={isFaq ? 'Question' : 'Point'} />
                </div>
                <button
                  onClick={() => onChange({ ...block, items: items.filter((_, j) => j !== i) })}
                  className="p-1 text-neutral-400 hover:text-rose-500"
                  title="Remove"
                >
                  <X size={14} />
                </button>
              </div>
              <Textarea
                value={item.detail}
                onChange={(e) => setItem(i, { detail: e.target.value })}
                rows={isFaq ? 3 : 2}
                placeholder={isFaq ? 'Answer' : 'Detail (optional)'}
              />
            </div>
          ))}
          <button
            onClick={() => onChange({ ...block, items: [...items, { label: '', detail: '' }] })}
            className="text-[11px] font-bold text-gold-600 flex items-center gap-1"
          >
            <Plus size={13} /> {isFaq ? 'Add question' : 'Add item'}
          </button>
        </div>
      ) : null}
    </div>
  );
};

/* ============================================================== Site pages */

interface PageDraft {
  isNew: boolean;
  slug: string;
  title: string;
  subtitle: string;
  intro: string;
  metaDescription: string;
  published: boolean;
  blocks: SitePageBlock[];
}

const PageEditor: React.FC<{ initial: PageDraft; onClose: (saved: boolean) => void }> = ({ initial, onClose }) => {
  const [draft, setDraft] = useState<PageDraft>(initial);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setBlock = (index: number, block: SitePageBlock) =>
    setDraft((d) => ({ ...d, blocks: d.blocks.map((b, i) => (i === index ? block : b)) }));
  const moveBlock = (index: number, direction: -1 | 1) =>
    setDraft((d) => {
      const blocks = [...d.blocks];
      const target = index + direction;
      [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
      return { ...d, blocks };
    });
  const addBlock = (type: SitePageBlock['type']) =>
    setDraft((d) => ({
      ...d,
      blocks: [...d.blocks, { type, heading: '', body: '', items: HAS_ITEMS.includes(type) ? [{ label: '', detail: '' }] : [] }],
    }));

  const save = async () => {
    const slug = slugify(draft.slug);
    if (!slug) return setError('Enter a URL for this page, e.g. faq');
    if (!draft.title.trim()) return setError('Enter a page title');
    setIsSaving(true);
    setError(null);
    const res = await saveSitePageApi(slug, {
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim(),
      intro: draft.intro.trim(),
      metaDescription: draft.metaDescription.trim(),
      published: draft.published,
      blocks: draft.blocks,
    });
    setIsSaving(false);
    if (!res.success) return setError(res.message || 'The page could not be saved');
    toast.success(draft.published ? `/${slug} is live on the storefront` : `/${slug} saved as a draft`);
    onClose(true);
  };

  const faqCount = draft.blocks.filter((b) => b.type === 'faq').reduce((n, b) => n + (b.items?.length || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onClose(false)} className="p-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{draft.isNew ? 'New page' : draft.title || draft.slug}</h1>
            <p className="text-xs text-neutral-500">
              Storefront URL: <span className="font-mono">/{slugify(draft.slug) || '…'}</span>
              {faqCount ? ` · ${faqCount} FAQ question${faqCount === 1 ? '' : 's'}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {STOREFRONT_URL && !draft.isNew ? (
            <a href={`${STOREFRONT_URL}/${draft.slug}`} target="_blank" rel="noreferrer" className={SECONDARY_BUTTON}>
              <ExternalLink size={15} /> View live
            </a>
          ) : null}
          <button onClick={save} disabled={isSaving} className={PRIMARY_BUTTON}>
            {isSaving ? 'Saving…' : draft.published ? 'Save & publish' : 'Save draft'}
          </button>
        </div>
      </div>

      {error ? <ErrorNotice message={error} /> : null}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-4">
          <Panel title="Content blocks">
            <div className="space-y-3">
              {draft.blocks.map((block, index) => (
                <BlockEditor
                  key={index}
                  block={block}
                  index={index}
                  count={draft.blocks.length}
                  onChange={(b) => setBlock(index, b)}
                  onMove={(direction) => moveBlock(index, direction)}
                  onRemove={() => setDraft((d) => ({ ...d, blocks: d.blocks.filter((_, i) => i !== index) }))}
                />
              ))}
              {draft.blocks.length === 0 ? <p className="text-xs text-neutral-400">No blocks yet. Add one below.</p> : null}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {BLOCK_TYPES.map((t) => (
                <button key={t.type} onClick={() => addBlock(t.type)} className={SECONDARY_BUTTON}>
                  <Plus size={13} /> {t.label}
                </button>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Page details">
            <div className="space-y-1.5">
              <label className={LABEL}>URL *</label>
              <TextInput value={draft.slug} onChange={(val) => setDraft({ ...draft, slug: val })} placeholder="faq" disabled={!draft.isNew} />
              {!draft.isNew ? <p className="text-[11px] text-neutral-400">The URL is fixed once a page exists; footer links point to it.</p> : null}
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Title *</label>
              <TextInput value={draft.title} onChange={(val) => setDraft({ ...draft, title: val })} placeholder="Buyer FAQ" />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Subtitle</label>
              <TextInput value={draft.subtitle} onChange={(val) => setDraft({ ...draft, subtitle: val })} />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Intro</label>
              <Textarea value={draft.intro} onChange={(e) => setDraft({ ...draft, intro: e.target.value })} rows={3} />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Search description</label>
              <Textarea value={draft.metaDescription} onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })} rows={2} maxLength={300} />
            </div>
            <Toggle
              checked={draft.published}
              onChange={(checked) => setDraft({ ...draft, published: checked })}
              label="Published"
              description="Drafts are hidden from the storefront."
            />
          </Panel>
        </div>
      </div>
    </div>
  );
};

/**
 * @route /site-pages
 * The storefront's information pages — FAQ, returns, about, terms — edited as
 * ordered blocks. FAQ blocks render as expanding questions on the site.
 */
export const SitePagesPage: React.FC = () => {
  const [pages, setPages] = useState<SitePageRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<PageDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SitePageRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchAdminSitePagesApi().then((res) => {
      if (cancelled) return;
      if (res.success) setPages(res.data || []);
      else setError(res.message || 'Pages could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const open = async (slug: string) => {
    const res = await fetchAdminSitePageApi(slug);
    if (!res.success || !res.data) return toast.error(res.message || 'The page could not be opened');
    const p = res.data;
    setEditing({
      isNew: false,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle || '',
      intro: p.intro || '',
      metaDescription: p.metaDescription || '',
      published: p.published,
      blocks: (p.blocks || []).map((b) => ({ ...b, items: b.items || [] })),
    });
  };

  const create = (slug = '') =>
    setEditing({
      isNew: true,
      slug,
      title: slug === 'faq' ? 'Buyer FAQ' : '',
      subtitle: '',
      intro: '',
      metaDescription: '',
      published: false,
      blocks: slug === 'faq' ? [{ type: 'faq', heading: 'Buying on HandiMade', body: '', items: [{ label: '', detail: '' }] }] : [],
    });

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const res = await deleteSitePageApi(deleteTarget.slug);
    setIsDeleting(false);
    if (!res.success) return toast.error(res.message || 'The page could not be deleted');
    toast.success(`/${deleteTarget.slug} deleted`);
    setDeleteTarget(null);
    setReloadKey((k) => k + 1);
  };

  if (editing) {
    return (
      <PageEditor
        initial={editing}
        onClose={(saved) => {
          setEditing(null);
          if (saved) setReloadKey((k) => k + 1);
        }}
      />
    );
  }

  const missing = STOREFRONT_SLUGS.filter((slug) => !pages.some((p) => p.slug === slug));
  const rows = pages.map((p) => ({ ...p, id: p.slug }));

  const columns: Column<SitePageRow & { id: string }>[] = [
    {
      key: 'title',
      header: 'Page',
      sortable: true,
      sortValue: (p) => p.title,
      accessor: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gold-500/10 text-gold-600 flex items-center justify-center">
            {p.slug === 'faq' ? <HelpCircle size={16} /> : <FileText size={16} />}
          </div>
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">{p.title}</p>
            <p className="text-[11px] font-mono text-neutral-400">/{p.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'published',
      header: 'State',
      filterValues: ['true', 'false'],
      filterFn: (p, v) => String(p.published) === v,
      accessor: (p) => <StatusBadge status={p.published ? 'published' : 'draft'} />,
    },
    {
      key: 'updatedAt',
      header: 'Last edited',
      sortable: true,
      sortValue: (p) => p.updatedAt,
      accessor: (p) => (
        <span className="text-[11px] text-neutral-500">
          {formatDateTime(p.updatedAt)}
          {p.updatedBy ? ` · ${p.updatedBy}` : ''}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title="Site Pages & FAQ"
        description="Information pages on the buyer storefront: FAQ, returns, about, terms and more. Changes go live as soon as a published page is saved."
      >
        <button onClick={() => setReloadKey((k) => k + 1)} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button onClick={() => create()} className={PRIMARY_BUTTON}>
          <Plus size={16} /> New page
        </button>
      </PageTitle>

      {!isLoading && missing.length ? (
        <div className="rounded-2xl border border-gold-500/30 bg-gold-500/5 p-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Storefront links with no page yet:</span>
          {missing.map((slug) => (
            <button key={slug} onClick={() => create(slug)} className="text-[11px] font-mono font-bold px-2 py-1 rounded-lg border border-gold-500/40 text-gold-700 dark:text-gold-400 hover:bg-gold-500/10">
              + /{slug}
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          title="Pages"
          description={`${pages.filter((p) => p.published).length} published of ${pages.length}`}
          searchPlaceholder="Search pages…"
          searchField={(p) => `${p.title} ${p.slug}`}
          isLoading={isLoading}
          onRowClick={(p) => open(p.slug)}
          emptyState={<EmptyState icon={FileText} title="No pages yet" description="Create the FAQ and returns pages first; the storefront footer links to them." />}
          actions={(p) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => open(p.slug)} title="Edit page" className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500">
                <Pencil size={15} />
              </button>
              <button onClick={() => setDeleteTarget(p)} title="Delete page" className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500">
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        variant="danger"
        title={`Delete /${deleteTarget?.slug || ''}`}
        message="Links to this page on the storefront will show a not-found page. Unpublish it instead if you may want it back."
        confirmLabel="Delete page"
      />
    </div>
  );
};

/* ================================================================ Journal */

interface ArticleDraft {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  coverImageUrl: string;
  author: string;
  status: 'draft' | 'published';
}

const EMPTY_ARTICLE: ArticleDraft = {
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  category: 'Journal',
  coverImageUrl: '',
  author: 'HandiMade Editorial',
  status: 'draft',
};

/**
 * @route /site-articles
 * The storefront journal at /editorial: buying guides, artist stories, news.
 */
export const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState<ArticleDraft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ArticleRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchAdminArticlesApi({ page, limit: 20 }).then((res) => {
      if (cancelled) return;
      if (res.success) {
        setArticles(res.data || []);
        setTotal(res.pagination?.total || (res.data || []).length);
      } else setError(res.message || 'Articles could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) return setFormError('Enter a title.');
    setIsSaving(true);
    setFormError(null);
    const payload = {
      title: draft.title.trim(),
      slug: slugify(draft.slug || draft.title),
      excerpt: draft.excerpt.trim(),
      body: draft.body,
      category: draft.category.trim() || 'Journal',
      coverImageUrl: draft.coverImageUrl.trim(),
      author: draft.author.trim(),
      status: draft.status,
    };
    const res = draft.id ? await updateArticleApi(draft.id, payload) : await createArticleApi(payload);
    setIsSaving(false);
    if (!res.success) return setFormError(res.message || 'The article could not be saved');
    toast.success(draft.status === 'published' ? 'Article published to the journal' : 'Draft saved');
    setDraft(null);
    setReloadKey((k) => k + 1);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const res = await deleteArticleApi(deleteTarget.id);
    setIsDeleting(false);
    if (!res.success) return toast.error(res.message || 'The article could not be deleted');
    toast.success('Article deleted');
    setDeleteTarget(null);
    setReloadKey((k) => k + 1);
  };

  const columns: Column<ArticleRow>[] = [
    {
      key: 'title',
      header: 'Article',
      accessor: (a) => (
        <div className="min-w-0">
          <p className="font-bold text-neutral-900 dark:text-white line-clamp-1">{a.title}</p>
          <p className="text-[11px] font-mono text-neutral-400">/editorial/{a.slug}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', accessor: (a) => <span className="text-[11px] text-neutral-500">{a.category}</span> },
    { key: 'status', header: 'State', accessor: (a) => <StatusBadge status={a.status} /> },
    {
      key: 'publishedAt',
      header: 'Published',
      accessor: (a) => <span className="text-[11px] text-neutral-500">{a.publishedAt ? formatDateTime(a.publishedAt) : '—'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageTitle title="Journal" description="Articles in the storefront journal (/editorial): buying guides, artist stories and gallery news.">
        <button onClick={() => setReloadKey((k) => k + 1)} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
        <button
          onClick={() => {
            setFormError(null);
            setDraft({ ...EMPTY_ARTICLE });
          }}
          className={PRIMARY_BUTTON}
        >
          <Plus size={16} /> New article
        </button>
      </PageTitle>

      {error ? (
        <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <DataTable
          data={articles}
          columns={columns}
          title="Articles"
          description={`${total} article${total === 1 ? '' : 's'}`}
          serverSide
          totalCount={total}
          pageSize={20}
          isLoading={isLoading}
          onPageChange={setPage}
          onRowClick={(a) => {
            setFormError(null);
            setDraft({
              id: a.id,
              title: a.title,
              slug: a.slug,
              excerpt: a.excerpt,
              body: a.body,
              category: a.category,
              coverImageUrl: a.coverImageUrl,
              author: a.author,
              status: a.status === 'published' ? 'published' : 'draft',
            });
          }}
          emptyState={<EmptyState icon={Newspaper} title="No articles yet" description="Publish a buying guide or an artist story for the journal." />}
          actions={(a) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setDeleteTarget(a)} title="Delete article" className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500">
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      {draft ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">{draft.id ? 'Edit article' : 'New article'}</h2>
              <button onClick={() => setDraft(null)} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className={LABEL}>Title *</label>
                <TextInput value={draft.title} onChange={(val) => setDraft({ ...draft, title: val })} placeholder="How to read an artwork listing" />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>URL</label>
                <TextInput value={draft.slug} onChange={(val) => setDraft({ ...draft, slug: val })} placeholder={slugify(draft.title) || 'from the title'} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Category</label>
                <TextInput value={draft.category} onChange={(val) => setDraft({ ...draft, category: val })} placeholder="Buying guide" />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Author</label>
                <TextInput value={draft.author} onChange={(val) => setDraft({ ...draft, author: val })} />
              </div>
              <div className="sm:col-span-2">
                <CloudinaryImageField
                  label="Cover image"
                  value={draft.coverImageUrl}
                  onChange={(url) => setDraft({ ...draft, coverImageUrl: url })}
                  folder="journal"
                  hint="Shown on the journal list and at the top of the article."
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className={LABEL}>Excerpt</label>
                <Textarea value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} rows={2} placeholder="One or two lines shown on the journal list." />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className={LABEL}>Body</label>
                <Textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={12} placeholder="Leave a blank line between paragraphs." />
              </div>
            </div>
            <Toggle
              checked={draft.status === 'published'}
              onChange={(checked) => setDraft({ ...draft, status: checked ? 'published' : 'draft' })}
              label="Published"
              description="Drafts are hidden from the journal."
            />
            {formError ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{formError}</p>
              </div>
            ) : null}
            <div className="flex items-center justify-end gap-2">
              <button onClick={() => setDraft(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={save} disabled={isSaving} className={PRIMARY_BUTTON}>
                {isSaving ? 'Saving…' : draft.status === 'published' ? 'Save & publish' : 'Save draft'}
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
        title="Delete this article"
        message={`"${deleteTarget?.title || ''}" will be removed from the journal. Unpublish it instead if you may want it back.`}
        confirmLabel="Delete article"
      />
    </div>
  );
};
