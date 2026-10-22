import React from 'react';

/**
 * Skeleton placeholders shown while a page loads its data. Each one mirrors the
 * layout it stands in for (stat cards, product cards, lists, tables, detail
 * pages), so the page does not jump when the data arrives. The shimmer comes
 * from `.skeleton` in index.css and follows the light/dark theme.
 */

export const Skeleton: React.FC<{ className?: string; rounded?: string }> = ({ className = '', rounded = 'rounded-lg' }) => (
  <div className={`skeleton ${rounded} ${className}`} aria-hidden="true" />
);

const CARD = 'rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800';

/** Screen-reader text for every skeleton block. */
const Busy: React.FC<{ label?: string; children: React.ReactNode; className?: string }> = ({ label = 'Loading', children, className = '' }) => (
  <div role="status" aria-live="polite" aria-busy="true" className={className}>
    <span className="sr-only">{label}…</span>
    {children}
  </div>
);

/** Row of stat tiles (Dashboard, Products stages, Analytics totals). */
export const SkeletonStats: React.FC<{ count?: number; className?: string }> = ({ count = 4, className = 'grid grid-cols-2 lg:grid-cols-4 gap-4' }) => (
  <Busy label="Loading figures" className={className}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`${CARD} p-4 space-y-3`}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-7" rounded="rounded-lg" />
        </div>
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    ))}
  </Busy>
);

/** Grid of image cards (Products, Live on buyer website, Artwork Gallery). */
export const SkeletonCardGrid: React.FC<{ count?: number; className?: string }> = ({
  count = 8,
  className = 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5',
}) => (
  <Busy label="Loading items" className={className}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="space-y-2.5">
        <Skeleton className="aspect-[4/5] w-full" rounded="rounded-2xl" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    ))}
  </Busy>
);

/** Stacked rows with a thumbnail (appeals, withdrawals, offers, negotiations, employees). */
export const SkeletonList: React.FC<{ count?: number; thumb?: boolean; actions?: boolean; className?: string }> = ({
  count = 5,
  thumb = true,
  actions = false,
  className = 'space-y-3',
}) => (
  <Busy label="Loading list" className={className}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`${CARD} p-4 flex items-center gap-4`}>
        {thumb ? <Skeleton className="w-14 h-14 shrink-0" rounded="rounded-xl" /> : null}
        <div className="flex-1 min-w-0 space-y-2">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
          <Skeleton className="h-3 w-1/4" />
        </div>
        {actions ? (
          <div className="hidden sm:flex flex-col gap-2 w-28">
            <Skeleton className="h-8 w-full" rounded="rounded-xl" />
            <Skeleton className="h-8 w-full" rounded="rounded-xl" />
          </div>
        ) : null}
      </div>
    ))}
  </Busy>
);

/** Table body placeholder with a header bar. */
export const SkeletonTable: React.FC<{ rows?: number; cols?: number }> = ({ rows = 8, cols = 5 }) => (
  <Busy label="Loading table" className={`${CARD} overflow-hidden`}>
    <div className="px-4 py-3 border-b border-neutral-100 dark:border-zinc-800 flex gap-4">
      {Array.from({ length: cols }).map((_, c) => (
        <Skeleton key={c} className="h-3 flex-1 max-w-[8rem]" />
      ))}
    </div>
    <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="px-4 py-4 flex items-center gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={`h-3 flex-1 ${c === 0 ? 'max-w-[12rem]' : 'max-w-[8rem]'}`} />
          ))}
        </div>
      ))}
    </div>
  </Busy>
);

/** A record's detail page: media on the left, panels on the right. */
export const SkeletonDetail: React.FC<{ media?: boolean }> = ({ media = true }) => (
  <Busy label="Loading details" className="space-y-6">
    <div className="space-y-2">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-64 max-w-full" />
      <Skeleton className="h-3 w-40" />
    </div>
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-4">
        {media ? <Skeleton className="w-full h-72 sm:h-96" rounded="rounded-2xl" /> : null}
        <div className={`${CARD} p-5 space-y-3`}>
          <Skeleton className="h-4 w-40" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex justify-between gap-4">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2 space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className={`${CARD} p-5 space-y-3`}>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-10 w-full" rounded="rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  </Busy>
);

/** Dashboard-style page: stat tiles, a chart and side panels. */
export const SkeletonDashboard: React.FC<{ stats?: number }> = ({ stats = 4 }) => (
  <Busy label="Loading dashboard" className="space-y-6">
    <SkeletonStats count={stats} />
    <div className="grid lg:grid-cols-3 gap-6">
      <div className={`${CARD} p-5 lg:col-span-2 space-y-4`}>
        <Skeleton className="h-4 w-32" />
        <div className="h-60 flex items-end gap-3">
          {[45, 70, 55, 85, 60, 90, 50, 75].map((h, i) => (
            <div key={i} className="skeleton flex-1 rounded-t-lg" style={{ height: `${h}%` }} aria-hidden="true" />
          ))}
        </div>
      </div>
      <div className={`${CARD} p-5 space-y-3`}>
        <Skeleton className="h-4 w-36" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-5 w-8" rounded="rounded-md" />
          </div>
        ))}
      </div>
    </div>
    <div className="grid lg:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className={`${CARD} p-5 space-y-3`}>
          <Skeleton className="h-4 w-32" />
          {Array.from({ length: 4 }).map((__, j) => (
            <div key={j} className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  </Busy>
);

/** A form or settings card (profile, content editors). */
export const SkeletonForm: React.FC<{ fields?: number }> = ({ fields = 4 }) => (
  <Busy label="Loading form" className={`${CARD} p-6 space-y-5`}>
    <Skeleton className="h-5 w-48" />
    <div className="grid sm:grid-cols-2 gap-4">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-full" rounded="rounded-xl" />
        </div>
      ))}
    </div>
    <div className="flex justify-end">
      <Skeleton className="h-10 w-32" rounded="rounded-xl" />
    </div>
  </Busy>
);
