import React from 'react';

interface SkeletonLoaderProps {
  type?: 'table' | 'card' | 'gallery' | 'profile';
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'card', count = 3 }) => {
  if (type === 'table') {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-neutral-200 dark:border-zinc-800 p-4 space-y-4">
        <div className="skeleton h-10 rounded-xl w-full" />
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton h-12 rounded-xl w-full" />
        ))}
      </div>
    );
  }

  if (type === 'gallery') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton h-64 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton p-6 rounded-2xl h-32" />
      ))}
    </div>
  );
};
