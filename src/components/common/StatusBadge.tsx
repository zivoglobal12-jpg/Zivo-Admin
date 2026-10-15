import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const s = status.toLowerCase();

  let styles = 'bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-zinc-700';

  if (
    [
      'verified', 'active', 'approved', 'purchased', 'paid', 'completed', 'resolved', 'in_stock',
      'captured', 'delivered', 'confirmed', 'sold', 'handled', 'live', 'published',
    ].includes(s)
  ) {
    styles = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
  } else if (
    [
      'pending', 'reviewing', 'in_review', 'scheduled', 'in_progress', 'open', 'assigned',
      'pending_payment', 'created', 'processing', 'packed', 'return_requested', 'new',
    ].includes(s)
  ) {
    styles = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
  } else if (['negotiation', 'countered', 'action_required', 'busy', 'shipped', 'reserved'].includes(s)) {
    styles = 'bg-gold-500/15 text-gold-600 dark:text-gold-400 border-gold-500/40 font-semibold';
  } else if (
    [
      'rejected', 'suspended', 'failed', 'refunded', 'high', 'full',
      'payment_failed', 'partially_refunded', 'cancelled', 'returned', 'expired', 'withdrawn', 'blocked', 'used_up',
    ].includes(s)
  ) {
    styles = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
  }

  const formatText = (text: string) => {
    return text.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${styles}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span>{formatText(status)}</span>
    </span>
  );
};
