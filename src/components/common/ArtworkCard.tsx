import React from 'react';
import { Artwork } from '../../types';
import { StatusBadge } from './StatusBadge';
import { SafeImage } from './SafeImage';
import { Eye, Pencil, Trash2 } from 'lucide-react';

interface ArtworkCardProps {
  artwork: Artwork;
  onClick: (artwork: Artwork) => void;
  onEdit?: (artwork: Artwork) => void;
  onDelete?: (artwork: Artwork) => void;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork, onClick, onEdit, onDelete }) => {
  return (
    <div
      onClick={() => onClick(artwork)}
      className="group rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:shadow-card-hover overflow-hidden transition-all duration-300 flex flex-col cursor-pointer hover:border-gold-500/50"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
        <SafeImage
          src={artwork.imageUrl}
          alt={artwork.title}
          fallbackType="artwork"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <StatusBadge status={artwork.status} size="sm" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 gap-2">
          <button className="flex-1 py-1.5 rounded-xl gold-gradient-bg text-white font-semibold text-[11px] shadow-premium flex items-center justify-center gap-1">
            <Eye size={12} /> Dossier
          </button>
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(artwork);
              }}
              className="p-1.5 rounded-xl bg-amber-500/80 text-white hover:bg-amber-600 shadow-md transition-colors"
              title="Edit Artwork"
            >
              <Pencil size={13} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(artwork);
              }}
              className="p-1.5 rounded-xl bg-rose-500/80 text-white hover:bg-rose-600 shadow-md transition-colors"
              title="Delete Artwork"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[10px] font-bold text-gold-600 dark:text-gold-400 uppercase tracking-wider">
            {artwork.category}
          </span>
          <h4 className="text-sm font-bold text-neutral-900 dark:text-white font-serif line-clamp-1 mt-0.5 group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
            {artwork.title}
          </h4>
          <div className="flex items-center gap-2 mt-2">
            <SafeImage
              src={artwork.artistAvatar}
              alt={artwork.artistName}
              fallbackType="avatar"
              className="w-5 h-5 rounded-full object-cover border border-gold-500/40"
            />
            <span className="text-xs text-neutral-600 dark:text-neutral-400 truncate font-medium">
              {artwork.artistName}
            </span>
          </div>
        </div>

        {/* Pricing & Reviewer Info */}
        <div className="pt-3 border-t border-neutral-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">Expected Price</p>
            <p className="text-sm font-bold text-neutral-900 dark:text-white font-mono">
              ₹{artwork.expectedPrice.toLocaleString('en-IN')}
            </p>
          </div>

          {artwork.reviewerValuation && (
            <div className="text-right">
              <p className="text-[10px] text-gold-600 dark:text-gold-400 font-semibold uppercase">SELL Valuation</p>
              <p className="text-sm font-bold text-gold-600 dark:text-gold-400 font-mono">
                ₹{artwork.reviewerValuation.toLocaleString('en-IN')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
