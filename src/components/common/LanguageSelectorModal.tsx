import React, { useState, useMemo } from 'react';
import { WORLD_LANGUAGES, Language } from '../../data/languages';
import { Search, Globe, X, Check, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
}

type RegionTab = 'All' | 'Popular' | 'Asia & Pacific' | 'Europe' | 'Middle East & Africa' | 'Americas';

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  onSelectLanguage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<RegionTab>('All');

  const regions: RegionTab[] = ['All', 'Popular', 'Asia & Pacific', 'Europe', 'Middle East & Africa', 'Americas'];

  const filteredLanguages = useMemo(() => {
    return WORLD_LANGUAGES.filter(lang => {
      const matchesSearch =
        lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.code.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegion = activeRegion === 'All' || lang.region === activeRegion;
      
      return matchesSearch && matchesRegion;
    });
  }, [searchQuery, activeRegion]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-neutral-100 dark:border-zinc-800 flex items-center justify-between bg-neutral-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl gold-gradient-bg flex items-center justify-center text-white shadow-premium">
              <Globe size={20} />
            </div>
            <div>
              <h2 className="text-lg font-serif font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                Select Platform Language
                <span className="text-[10px] font-sans bg-gold-500/10 text-gold-600 dark:text-gold-400 px-2 py-0.5 rounded-full font-bold">
                  {WORLD_LANGUAGES.length}+ Languages
                </span>
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Choose your preferred language for real-time dashboard translation.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search & Region Filter Bar */}
        <div className="p-4 border-b border-neutral-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by language (e.g. Hindi, Spanish, Français, हिन्दी, 日本語)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-neutral-100 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-medium text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-gold-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all ${
                  activeRegion === region
                    ? 'gold-gradient-bg text-white shadow-premium'
                    : 'bg-neutral-100 dark:bg-zinc-800/60 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-zinc-700'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Languages List Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredLanguages.length > 0 ? (
            filteredLanguages.map((lang) => {
              const isSelected = currentLanguage.code === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    onSelectLanguage(lang);
                    toast.success(`Language changed to ${lang.name} (${lang.nativeName})`);
                    onClose();
                  }}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all group ${
                    isSelected
                      ? 'border-gold-500 bg-gold-500/10 shadow-sm'
                      : 'border-neutral-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-gold-500/50 hover:bg-neutral-50 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform">{lang.flag}</span>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold truncate ${isSelected ? 'text-gold-600 dark:text-gold-400' : 'text-neutral-900 dark:text-white'}`}>
                        {lang.nativeName}
                      </p>
                      <p className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate">
                        {lang.name} ({lang.code})
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-gold-500 text-white flex items-center justify-center shrink-0">
                      <Check size={14} />
                    </div>
                  )}
                </button>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center text-neutral-400 space-y-2">
              <Sparkles size={32} className="mx-auto text-neutral-300 dark:text-zinc-700 animate-pulse" />
              <p className="text-xs font-semibold">No languages found matching "{searchQuery}"</p>
              <p className="text-[11px] text-neutral-500">Try searching for another country or language name.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-100 dark:border-zinc-800 bg-neutral-50/50 dark:bg-zinc-900/50 flex items-center justify-between text-xs text-neutral-500">
          <span>Active Language: <strong className="text-neutral-900 dark:text-white">{currentLanguage.flag} {currentLanguage.nativeName} ({currentLanguage.name})</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-zinc-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
