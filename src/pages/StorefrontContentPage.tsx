import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { TextInput, Textarea, Toggle } from '../components/forms/FormComponents';
import { CloudinaryImageField } from '../components/forms/CloudinaryImageField';
import { ErrorNotice, Panel, formatDateTime } from './BuyerCommercePages';
import {
  LinkItem,
  StorefrontContentData,
  StorefrontSection,
  fetchStorefrontContentApi,
  saveStorefrontSectionApi,
} from '../services/api';
import { SkeletonForm } from '../components/common/Skeleton';

const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';
const ADD_BUTTON = 'text-[11px] font-bold text-gold-600 flex items-center gap-1 disabled:opacity-40';

const TABS: Array<{ key: StorefrontSection; label: string; hint: string }> = [
  { key: 'home', label: 'Home page', hint: 'Section headings, the assurance strip, the how-it-works steps and the closing call to action.' },
  { key: 'advisor', label: 'Art Advisor', hint: 'The “Complimentary Art Advice” band on the home page.' },
  { key: 'navigation', label: 'Menu', hint: 'Links in the storefront’s top menu, before the category links.' },
  { key: 'footer', label: 'Footer', hint: 'The footer text, link columns and legal links on every page.' },
  { key: 'auth', label: 'Sign-in panel', hint: 'The picture and text beside the sign-in and sign-up forms.' },
  { key: 'contact', label: 'Contact page', hint: 'Enquiry topics and the quick links beside the contact form.' },
];

/* ------------------------------------------------------------------ helpers */

const Field: React.FC<{ label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean }> = ({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}) => (
  <div className="space-y-1.5">
    <label className={LABEL}>{label}</label>
    {multiline ? (
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} placeholder={placeholder} />
    ) : (
      <TextInput value={value} onChange={onChange} placeholder={placeholder} />
    )}
  </div>
);

function move<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const next = [...list];
  const target = index + direction;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Up / down / delete controls for one row of an ordered list. */
const RowControls: React.FC<{ index: number; count: number; onMove: (d: -1 | 1) => void; onRemove: () => void }> = ({
  index,
  count,
  onMove,
  onRemove,
}) => (
  <div className="flex items-center gap-0.5 shrink-0">
    <button onClick={() => onMove(-1)} disabled={index === 0} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30" title="Move up">
      <ArrowUp size={14} />
    </button>
    <button onClick={() => onMove(1)} disabled={index === count - 1} className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30" title="Move down">
      <ArrowDown size={14} />
    </button>
    <button onClick={onRemove} className="p-1 text-neutral-400 hover:text-rose-500" title="Remove">
      <Trash2 size={14} />
    </button>
  </div>
);

const LinkList: React.FC<{ links: LinkItem[]; onChange: (links: LinkItem[]) => void; max?: number; addLabel?: string }> = ({
  links,
  onChange,
  max = 10,
  addLabel = 'Add link',
}) => (
  <div className="space-y-2">
    {links.map((link, i) => (
      <div key={i} className="flex items-center gap-2">
        <div className="flex-1">
          <TextInput value={link.label} onChange={(v) => onChange(links.map((l, j) => (j === i ? { ...l, label: v } : l)))} placeholder="Label" />
        </div>
        <div className="flex-1">
          <TextInput value={link.href} onChange={(v) => onChange(links.map((l, j) => (j === i ? { ...l, href: v } : l)))} placeholder="/faq or https://…" />
        </div>
        <RowControls index={i} count={links.length} onMove={(d) => onChange(move(links, i, d))} onRemove={() => onChange(links.filter((_, j) => j !== i))} />
      </div>
    ))}
    <button onClick={() => onChange([...links, { label: '', href: '' }])} disabled={links.length >= max} className={ADD_BUTTON}>
      <Plus size={13} /> {addLabel}
    </button>
  </div>
);

const CopyFields: React.FC<{
  title: string;
  value: { eyebrow: string; title: string; description: string };
  onChange: (v: { eyebrow: string; title: string; description: string }) => void;
}> = ({ title, value, onChange }) => (
  <Panel title={title}>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Field label="Small label" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
      <Field label="Heading" value={value.title} onChange={(v) => onChange({ ...value, title: v })} />
    </div>
    <Field label="Description" value={value.description} onChange={(v) => onChange({ ...value, description: v })} multiline />
  </Panel>
);

/* ------------------------------------------------------------- section forms */

function HomeForm({ value, onChange }: { value: StorefrontContentData['home']; onChange: (v: StorefrontContentData['home']) => void }) {
  const set = <K extends keyof StorefrontContentData['home']>(key: K, v: StorefrontContentData['home'][K]) => onChange({ ...value, [key]: v });
  const steps = value.howItWorks.steps;
  return (
    <div className="space-y-4">
      <Panel
        title="Assurance strip (under the banner)"
        aside={
          <button onClick={() => set('assurances', [...value.assurances, { title: '', body: '' }])} disabled={value.assurances.length >= 8} className={ADD_BUTTON}>
            <Plus size={13} /> Add
          </button>
        }
      >
        {value.assurances.map((a, i) => (
          <div key={i} className="flex gap-2 items-start rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
            <div className="flex-1 space-y-2">
              <TextInput value={a.title} onChange={(v) => set('assurances', value.assurances.map((x, j) => (j === i ? { ...x, title: v } : x)))} placeholder="Certificate of authenticity" />
              <Textarea value={a.body} onChange={(e) => set('assurances', value.assurances.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} rows={2} />
            </div>
            <RowControls
              index={i}
              count={value.assurances.length}
              onMove={(d) => set('assurances', move(value.assurances, i, d))}
              onRemove={() => set('assurances', value.assurances.filter((_, j) => j !== i))}
            />
          </div>
        ))}
      </Panel>

      <CopyFields title="Collection section" value={value.collection} onChange={(v) => set('collection', v)} />
      <CopyFields title="Shop by category section" value={value.categories} onChange={(v) => set('categories', v)} />
      <CopyFields title="Statement pieces section" value={value.statement} onChange={(v) => set('statement', v)} />

      <Panel
        title="How it works"
        aside={
          <button
            onClick={() => set('howItWorks', { ...value.howItWorks, steps: [...steps, { title: '', body: '', href: '', hrefLabel: '' }] })}
            disabled={steps.length >= 6}
            className={ADD_BUTTON}
          >
            <Plus size={13} /> Add step
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Small label" value={value.howItWorks.eyebrow} onChange={(v) => set('howItWorks', { ...value.howItWorks, eyebrow: v })} />
          <Field label="Heading" value={value.howItWorks.title} onChange={(v) => set('howItWorks', { ...value.howItWorks, title: v })} />
        </div>
        {steps.map((step, i) => {
          const update = (patch: Partial<(typeof steps)[number]>) =>
            set('howItWorks', { ...value.howItWorks, steps: steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
          return (
            <div key={i} className="flex gap-2 items-start rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
              <span className="font-serif text-xl text-gold-500 w-8">{String(i + 1).padStart(2, '0')}</span>
              <div className="flex-1 space-y-2">
                <TextInput value={step.title} onChange={(v) => update({ title: v })} placeholder="Step title" />
                <Textarea value={step.body} onChange={(e) => update({ body: e.target.value })} rows={2} />
                <div className="grid grid-cols-2 gap-2">
                  <TextInput value={step.hrefLabel} onChange={(v) => update({ hrefLabel: v })} placeholder="Link text" />
                  <TextInput value={step.href} onChange={(v) => update({ href: v })} placeholder="/discover" />
                </div>
              </div>
              <RowControls
                index={i}
                count={steps.length}
                onMove={(d) => set('howItWorks', { ...value.howItWorks, steps: move(steps, i, d) })}
                onRemove={() => set('howItWorks', { ...value.howItWorks, steps: steps.filter((_, j) => j !== i) })}
              />
            </div>
          );
        })}
      </Panel>

      <CopyFields title="Artists section" value={value.artists} onChange={(v) => set('artists', v)} />
      <CopyFields title="New this week rail" value={value.justIn} onChange={(v) => set('justIn', v)} />

      <Panel title="Closing call to action (bottom of the page)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Small label" value={value.closing.eyebrow} onChange={(v) => set('closing', { ...value.closing, eyebrow: v })} />
          <Field label="Heading" value={value.closing.title} onChange={(v) => set('closing', { ...value.closing, title: v })} />
        </div>
        <Field label="Text" value={value.closing.body} onChange={(v) => set('closing', { ...value.closing, body: v })} multiline />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Field label="Main button" value={value.closing.primaryLabel} onChange={(v) => set('closing', { ...value.closing, primaryLabel: v })} />
          <Field label="Main link" value={value.closing.primaryLink} onChange={(v) => set('closing', { ...value.closing, primaryLink: v })} />
          <Field label="Second link text" value={value.closing.secondaryLabel} onChange={(v) => set('closing', { ...value.closing, secondaryLabel: v })} />
          <Field label="Second link" value={value.closing.secondaryLink} onChange={(v) => set('closing', { ...value.closing, secondaryLink: v })} />
        </div>
      </Panel>
    </div>
  );
}

function AdvisorForm({ value, onChange }: { value: StorefrontContentData['advisor']; onChange: (v: StorefrontContentData['advisor']) => void }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Panel title="Text and button">
        <Toggle checked={value.enabled} onChange={(enabled) => onChange({ ...value, enabled })} label="Show on the home page" />
        <Field label="Heading" value={value.title} onChange={(v) => onChange({ ...value, title: v })} />
        <Field label="Text" value={value.body} onChange={(v) => onChange({ ...value, body: v })} multiline />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Button text" value={value.ctaLabel} onChange={(v) => onChange({ ...value, ctaLabel: v })} />
          <Field label="Button link" value={value.ctaLink} onChange={(v) => onChange({ ...value, ctaLink: v })} placeholder="/contact?topic=advisory" />
        </div>
      </Panel>
      <Panel title="Photo">
        <CloudinaryImageField
          label="Background photo"
          value={value.imageUrl}
          onChange={(imageUrl) => onChange({ ...value, imageUrl })}
          hint="A wide photo, e.g. someone hanging a piece. Without one, the band shows a drawn room holding a live artwork."
        />
      </Panel>
    </div>
  );
}

function AuthForm({ value, onChange }: { value: StorefrontContentData['auth']; onChange: (v: StorefrontContentData['auth']) => void }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Panel title="Text">
        <Field label="Small label" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
        <Field label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        <Field label="Text" value={value.body} onChange={(v) => onChange({ ...value, body: v })} multiline />
      </Panel>
      <Panel title="Picture">
        <CloudinaryImageField
          label="Panel picture"
          value={value.imageUrl}
          onChange={(imageUrl) => onChange({ ...value, imageUrl })}
          aspect="aspect-[4/5]"
          hint="A tall image works best. Without one, the built-in painting is shown."
        />
      </Panel>
    </div>
  );
}

function FooterForm({ value, onChange }: { value: StorefrontContentData['footer']; onChange: (v: StorefrontContentData['footer']) => void }) {
  return (
    <div className="space-y-4">
      <Panel title="Text">
        <Field label="Tagline" value={value.tagline} onChange={(v) => onChange({ ...value, tagline: v })} multiline />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Newsletter heading" value={value.newsletterLabel} onChange={(v) => onChange({ ...value, newsletterLabel: v })} />
          <Field label="Copyright line (after © year)" value={value.copyright} onChange={(v) => onChange({ ...value, copyright: v })} />
        </div>
      </Panel>
      <Panel
        title="Link columns"
        aside={
          <button onClick={() => onChange({ ...value, columns: [...value.columns, { heading: '', links: [] }] })} disabled={value.columns.length >= 5} className={ADD_BUTTON}>
            <Plus size={13} /> Add column
          </button>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {value.columns.map((column, i) => (
            <div key={i} className="rounded-xl border border-neutral-200 dark:border-zinc-800 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <TextInput value={column.heading} onChange={(v) => onChange({ ...value, columns: value.columns.map((c, j) => (j === i ? { ...c, heading: v } : c)) })} placeholder="Column heading" />
                </div>
                <RowControls
                  index={i}
                  count={value.columns.length}
                  onMove={(d) => onChange({ ...value, columns: move(value.columns, i, d) })}
                  onRemove={() => onChange({ ...value, columns: value.columns.filter((_, j) => j !== i) })}
                />
              </div>
              <LinkList links={column.links} onChange={(links) => onChange({ ...value, columns: value.columns.map((c, j) => (j === i ? { ...c, links } : c)) })} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Legal links (bottom row)">
        <LinkList links={value.legalLinks} onChange={(legalLinks) => onChange({ ...value, legalLinks })} max={6} />
      </Panel>
    </div>
  );
}

function ContactForm({ value, onChange }: { value: StorefrontContentData['contact']; onChange: (v: StorefrontContentData['contact']) => void }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Panel
        title="Enquiry topics"
        aside={
          <button onClick={() => onChange({ ...value, topics: [...value.topics, ''] })} disabled={value.topics.length >= 10} className={ADD_BUTTON}>
            <Plus size={13} /> Add topic
          </button>
        }
      >
        <p className="text-[11px] text-neutral-400">The buyer picks one when they write in. A topic containing “advis” is preselected from the Art Advisor button.</p>
        {value.topics.map((topic, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex-1">
              <TextInput value={topic} onChange={(v) => onChange({ ...value, topics: value.topics.map((t, j) => (j === i ? v : t)) })} />
            </div>
            <RowControls
              index={i}
              count={value.topics.length}
              onMove={(d) => onChange({ ...value, topics: move(value.topics, i, d) })}
              onRemove={() => onChange({ ...value, topics: value.topics.filter((_, j) => j !== i) })}
            />
          </div>
        ))}
      </Panel>
      <Panel
        title="Quick links beside the form"
        aside={
          <button onClick={() => onChange({ ...value, routes: [...value.routes, { label: '', href: '', detail: '' }] })} disabled={value.routes.length >= 8} className={ADD_BUTTON}>
            <Plus size={13} /> Add link
          </button>
        }
      >
        {value.routes.map((route, i) => {
          const update = (patch: Partial<(typeof value.routes)[number]>) =>
            onChange({ ...value, routes: value.routes.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
          return (
            <div key={i} className="flex gap-2 items-start rounded-xl border border-neutral-200 dark:border-zinc-800 p-3">
              <div className="flex-1 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <TextInput value={route.label} onChange={(v) => update({ label: v })} placeholder="Buyer FAQ" />
                  <TextInput value={route.href} onChange={(v) => update({ href: v })} placeholder="/faq" />
                </div>
                <TextInput value={route.detail} onChange={(v) => update({ detail: v })} placeholder="One line about what is there" />
              </div>
              <RowControls
                index={i}
                count={value.routes.length}
                onMove={(d) => onChange({ ...value, routes: move(value.routes, i, d) })}
                onRemove={() => onChange({ ...value, routes: value.routes.filter((_, j) => j !== i) })}
              />
            </div>
          );
        })}
      </Panel>
    </div>
  );
}

/* --------------------------------------------------------------------- page */

/**
 * @route /storefront-content
 * Every line of storefront copy that is not a product, an order or a CMS page:
 * home page sections, the art advisor band, menu, footer, sign-in panel and the
 * contact page. Each tab saves its own section; images go to Cloudinary.
 */
export const StorefrontContentPage: React.FC = () => {
  const [tab, setTab] = useState<StorefrontSection>('home');
  const [content, setContent] = useState<StorefrontContentData | null>(null);
  const [saved, setSaved] = useState<StorefrontContentData | null>(null);
  const [meta, setMeta] = useState<{ updatedAt: string | null; updatedBy: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchStorefrontContentApi().then((res) => {
      if (cancelled) return;
      if (res.success && res.data) {
        setContent(res.data.content);
        setSaved(res.data.content);
        setMeta({ updatedAt: res.data.updatedAt, updatedBy: res.data.updatedBy });
      } else setError(res.message || 'Storefront content could not be loaded');
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const dirty = Boolean(content && saved && JSON.stringify(content[tab]) !== JSON.stringify(saved[tab]));

  const save = async (reset = false) => {
    if (!content) return;
    setSaving(true);
    const res = await saveStorefrontSectionApi(tab, reset ? { reset: true } : content[tab]);
    setSaving(false);
    if (!res.success || !res.data) {
      toast.error(res.message || 'This section could not be saved');
      return;
    }
    const value = res.data.value;
    setContent((c) => (c ? { ...c, [tab]: value } : c));
    setSaved((c) => (c ? { ...c, [tab]: value } : c));
    toast.success(res.message || 'Saved — live on the storefront now');
  };

  const update = <S extends StorefrontSection>(section: S, value: StorefrontContentData[S]) =>
    setContent((c) => (c ? { ...c, [section]: value } : c));

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Storefront Content</h1>
          <p className="text-xs text-neutral-500 max-w-2xl">{current.hint} Changes show on the buyer website as soon as you save.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => save(true)}
            disabled={saving || !content}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:border-rose-400 flex items-center gap-2 disabled:opacity-50"
            title="Restore the original copy for this tab"
          >
            <RotateCcw size={14} /> Reset tab
          </button>
          <button
            onClick={() => save(false)}
            disabled={saving || !dirty}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save size={15} /> {saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
              tab === t.key ? 'bg-gold-500 text-white border-gold-500' : 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? <ErrorNotice message={error} onRetry={() => setReloadKey((k) => k + 1)} /> : null}
      {!content && !error ? <SkeletonForm fields={6} /> : null}

      {content ? (
        <>
          {tab === 'home' && <HomeForm value={content.home} onChange={(v) => update('home', v)} />}
          {tab === 'advisor' && <AdvisorForm value={content.advisor} onChange={(v) => update('advisor', v)} />}
          {tab === 'navigation' && (
            <Panel title="Top menu links">
              <LinkList links={content.navigation.links} onChange={(links) => update('navigation', { links })} max={8} />
            </Panel>
          )}
          {tab === 'footer' && <FooterForm value={content.footer} onChange={(v) => update('footer', v)} />}
          {tab === 'auth' && <AuthForm value={content.auth} onChange={(v) => update('auth', v)} />}
          {tab === 'contact' && <ContactForm value={content.contact} onChange={(v) => update('contact', v)} />}
        </>
      ) : null}

      {meta?.updatedAt ? (
        <p className="text-[11px] text-neutral-400">
          Last saved {formatDateTime(meta.updatedAt)}
          {meta.updatedBy ? ` by ${meta.updatedBy}` : ''}
        </p>
      ) : null}
    </div>
  );
};
