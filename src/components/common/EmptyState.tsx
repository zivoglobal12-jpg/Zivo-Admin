import React from 'react';
import { LucideIcon, Plus, FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  onAction
}) => {
  return (
    <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft text-center flex flex-col items-center justify-center space-y-4 my-4 animate-in fade-in">
      <div className="w-16 h-16 rounded-3xl bg-neutral-100 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700/50 flex items-center justify-center text-gold-500 shadow-sm">
        <Icon size={32} />
      </div>

      <div className="max-w-md space-y-1">
        <h3 className="text-lg font-bold font-serif text-neutral-900 dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium hover:opacity-95 flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus size={14} />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};
