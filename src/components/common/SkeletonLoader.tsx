import React from 'react';

interface SkeletonLoaderProps {
  type?: 'table' | 'card' | 'gallery' | 'profile';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'card', count = 3 }) => {
  if (type === 'table') {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-neutral-200 dark:border-zinc-800 p-4 space-y-4 animate-pulse">
        <div className="h-10 bg-neutral-200 dark:bg-zinc-800 rounded-xl w-full" />
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-12 bg-neutral-100 dark:bg-zinc-800/50 rounded-xl w-full" />
        ))}
      </div>
    );
  }

  if (type === 'gallery') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="h-64 bg-neutral-200 dark:bg-zinc-800 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-6 bg-neutral-200 dark:bg-zinc-800 rounded-2xl h-32" />
      ))}
    </div>
  );
};
