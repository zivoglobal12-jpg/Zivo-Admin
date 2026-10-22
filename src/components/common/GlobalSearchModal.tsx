import React, { useState, useEffect } from 'react';
import { NavigationTab } from '../../types';
import { 
  MOCK_ARTWORKS, 
  MOCK_SELLERS, 
  MOCK_REVIEWERS, 
  MOCK_OFFERS, 
  MOCK_INVENTORY 
} from '../../mock/sellData';
import { SafeImage } from './SafeImage';
import { Search, X, Palette, Users, ShieldAlert, Tag, Package, ArrowRight } from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setCurrentTab: (tab: NavigationTab) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  setCurrentTab,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const filteredArtworks = trimmed
    ? MOCK_ARTWORKS.filter(a => 
        a.title.toLowerCase().includes(trimmed) || 
        a.artistName.toLowerCase().includes(trimmed) ||
        a.category.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const filteredSellers = trimmed
    ? MOCK_SELLERS.filter(s => 
        s.name.toLowerCase().includes(trimmed) || 
        s.location.toLowerCase().includes(trimmed) ||
        s.category.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const filteredReviewers = trimmed
    ? MOCK_REVIEWERS.filter(r => 
        r.name.toLowerCase().includes(trimmed) || 
        r.employeeId.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const filteredOffers = trimmed
    ? MOCK_OFFERS.filter(o => 
        o.artworkTitle.toLowerCase().includes(trimmed) || 
        o.id.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const filteredInventory = trimmed
    ? MOCK_INVENTORY.filter(i => 
        i.sku.toLowerCase().includes(trimmed) || 
        i.artworkTitle.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const hasResults = filteredArtworks.length > 0 || filteredSellers.length > 0 || filteredReviewers.length > 0 || filteredOffers.length > 0 || filteredInventory.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 sm:pt-20 px-2 sm:px-4 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Input */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-200 dark:border-zinc-800">
          <Search size={20} className="text-gold-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Sellers, Artworks, Offers, SKUs, Reviewers..."
            autoFocus
            className="flex-1 bg-transparent text-sm md:text-base font-medium text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Results Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!trimmed && (
            <div className="text-center py-8 text-neutral-400 dark:text-zinc-500">
              <p className="text-xs font-semibold uppercase tracking-wider mb-1">Global Admin Search</p>
              <p className="text-xs">Type a name, masterwork title, category, or ID code above to query system records.</p>
            </div>
          )}

          {trimmed && !hasResults && (
            <div className="text-center py-8 text-neutral-400 dark:text-zinc-500">
              <p className="text-sm font-semibold mb-1">No matching results found</p>
              <p className="text-xs">Try searching for "Rajasthan", "Ganesha", "Meera", "SKU", or "SEL-1001".</p>
            </div>
          )}

          {/* Artworks */}
          {filteredArtworks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                <Palette size={14} className="text-gold-500" /> Physical Artworks
              </div>
              <div className="space-y-1.5">
                {filteredArtworks.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => {
                      setCurrentTab('artwork-details');
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors group"
                  >
                    <SafeImage src={art.imageUrl} alt={art.title} fallbackType="artwork" className="w-10 h-10 rounded-lg object-cover border border-neutral-200 dark:border-zinc-700" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                        {art.title}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        {art.artistName} • {art.category} • ₹{art.expectedPrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-neutral-400 group-hover:text-gold-500 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sellers / Artists */}
          {filteredSellers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                <Users size={14} className="text-gold-500" /> Artists & Sellers
              </div>
              <div className="space-y-1.5">
                {filteredSellers.map((seller) => (
                  <div
                    key={seller.id}
                    onClick={() => {
                      setCurrentTab('seller-details');
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors group"
                  >
                    <SafeImage src={seller.avatar} alt={seller.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover border border-gold-500/50" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                        {seller.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        {seller.location} • {seller.category} • {seller.soldCount} Sales
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-neutral-400 group-hover:text-gold-500 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviewers */}
          {filteredReviewers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                <ShieldAlert size={14} className="text-gold-500" /> Expert Reviewers
              </div>
              <div className="space-y-1.5">
                {filteredReviewers.map((reviewer) => (
                  <div
                    key={reviewer.id}
                    onClick={() => {
                      setCurrentTab('reviewer-details');
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors group"
                  >
                    <SafeImage src={reviewer.avatar} alt={reviewer.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                        {reviewer.name} ({reviewer.employeeId})
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        Approval Rate: {reviewer.approvalRate}% • Score: {reviewer.performanceScore}/10
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-neutral-400 group-hover:text-gold-500 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inventory SKUs */}
          {filteredInventory.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                <Package size={14} className="text-gold-500" /> Vault Inventory SKUs
              </div>
              <div className="space-y-1.5">
                {filteredInventory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setCurrentTab('inventory-details');
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-gold-500/10 text-gold-600 dark:text-gold-400 font-mono font-bold text-[10px] flex items-center justify-center border border-gold-500/20">
                      SKU
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold font-mono text-neutral-900 dark:text-white truncate">
                        {item.sku}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        {item.artworkTitle} • {item.warehouseName}
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-neutral-400 group-hover:text-gold-500 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Keyboard Quick Navigation Tips */}
        <div className="p-3 bg-neutral-50 dark:bg-zinc-950 border-t border-neutral-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-neutral-500 dark:text-zinc-400">
          <span>Tip: Type keyword to filter 100+ artworks and artists</span>
          <span className="font-semibold text-gold-600 dark:text-gold-400">SELL Global Admin Spotlight</span>
        </div>
      </div>
    </div>
  );
};
