import React, { useState } from 'react';
import { NavigationTab, Negotiation, ChatMessage } from '../types';
import { MOCK_NEGOTIATIONS, MOCK_ARTWORKS } from '../mock/sellData';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { Send, DollarSign, Tag, CheckCircle2, ShieldCheck, User, Sparkles, MessageSquare, CornerDownLeft } from 'lucide-react';
import { toast } from 'sonner';
import { NegotiationOfferModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface NegotiationCenterPageProps {
  setCurrentTab: (tab: NavigationTab) => void;
}

export const NegotiationCenterPage: React.FC<NegotiationCenterPageProps> = ({ setCurrentTab }) => {
  const [negotiations, setNegotiations] = useState<Negotiation[]>(() => storageService.getNegotiations());
  const [activeNegId, setActiveNegId] = useState<string>(negotiations[0]?.id || '');
  const [inputText, setInputText] = useState('');
  const [counterInput, setCounterInput] = useState('');
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [confirmAcceptOpen, setConfirmAcceptOpen] = useState(false);

  const activeNeg = negotiations.find(n => n.id === activeNegId) || negotiations[0];
  const artwork = MOCK_ARTWORKS.find(a => a.id === activeNeg.artworkId) || MOCK_ARTWORKS[0];

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !counterInput) return;

    const newMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      sender: 'admin',
      senderName: 'Rahul Kapoor (Super Admin)',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      text: inputText || `Official counter-offer of ₹${Number(counterInput).toLocaleString('en-IN')} proposed.`,
      timestamp: 'Just now',
      offerAmount: counterInput ? Number(counterInput) : undefined,
    };

    setNegotiations(prev =>
      prev.map(n => {
        if (n.id === activeNeg.id) {
          return {
            ...n,
            messages: [...n.messages, newMsg],
            sellOffer: counterInput ? Number(counterInput) : n.sellOffer,
          };
        }
        return n;
      })
    );

    setInputText('');
    setCounterInput('');
    toast.success('Negotiation message & counter offer sent!');
  };

  const handleAcceptDeal = () => {
    toast.success(`Acquisition Deal finalized for ₹${(activeNeg.counterOffer || activeNeg.sellOffer).toLocaleString('en-IN')}! Moved to Purchases.`);
    setCurrentTab('purchases');
  };

  if (!activeNeg || negotiations.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-400 font-bold text-xs">
              Live Acquisition Negotiation Center
            </span>
            <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white mt-1">
              Negotiation Workspace
            </h1>
          </div>
        </div>
        <EmptyState
          icon={MessageSquare}
          title="No active acquisition negotiations"
          description="Initiate counter-offers or acquisition proposals with master artisans to open negotiation threads."
          actionLabel="Create Acquisition Offer"
          onAction={() => setCurrentTab('create-offer')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-400 font-bold text-xs">
            Live Acquisition Negotiation Center
          </span>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white mt-1">
            Negotiation Workspace — {activeNeg.artworkTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeNegId}
            onChange={(e) => setActiveNegId(e.target.value)}
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-xs font-bold text-neutral-900 dark:text-white focus:outline-none"
          >
            {negotiations.map(n => (
              <option key={n.id} value={n.id}>{n.id} — {n.artistName} ({n.artworkTitle})</option>
            ))}
          </select>
        </div>
      </div>

      {/* 3-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-auto lg:h-[calc(100vh-210px)] min-h-0 lg:min-h-[600px]">
        {/* LEFT COLUMN: Artwork & Artist Details (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-4 flex flex-col justify-between overflow-y-auto space-y-4">
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Artwork Dossier</h3>
            <div className="relative aspect-[4/3] rounded-2xl bg-neutral-100 dark:bg-zinc-800 overflow-hidden border border-neutral-200 dark:border-zinc-700">
              <SafeImage src={activeNeg.artworkImage} alt={activeNeg.artworkTitle} fallbackType="artwork" className="w-full h-full object-cover" />
            </div>

            <div>
              <span className="text-[10px] font-bold text-gold-600 uppercase">{artwork.category}</span>
              <h4 className="text-sm font-bold text-neutral-900 dark:text-white font-serif">{activeNeg.artworkTitle}</h4>
              <p className="text-[11px] text-neutral-500 mt-0.5">ID: {activeNeg.artworkId}</p>
            </div>

            {/* Artist Profile */}
            <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex items-center gap-3">
              <SafeImage src={activeNeg.artistAvatar} alt={activeNeg.artistName} fallbackType="avatar" className="w-10 h-10 rounded-full object-cover border border-gold-500" />
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">{activeNeg.artistName}</p>
                <p className="text-[10px] text-neutral-500">Verified Master Artisan</p>
              </div>
            </div>

            <div className="space-y-2 text-[11px] text-neutral-600 dark:text-neutral-300">
              <p><span className="font-semibold text-neutral-400">Dimensions:</span> {artwork.dimensions}</p>
              <p><span className="font-semibold text-neutral-400">Medium:</span> {artwork.medium}</p>
              <p><span className="font-semibold text-neutral-400">Year:</span> {artwork.year}</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentTab('artwork-details')}
            className="w-full py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500"
          >
            Open Full Artwork Dossier
          </button>
        </div>

        {/* CENTER COLUMN: Real-Time Chat & Counter Offers (6 cols) */}
        <div className="lg:col-span-6 bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 shadow-card-soft flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-neutral-200 dark:border-zinc-800 flex items-center justify-between bg-neutral-50/50 dark:bg-zinc-950/40">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl gold-gradient-bg text-white flex items-center justify-center font-bold">
                <MessageSquare size={18} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-neutral-900 dark:text-white">Live Artist Direct Messaging</h3>
                <p className="text-[10px] text-neutral-500">Encrypted negotiation thread with {activeNeg.artistName}</p>
              </div>
            </div>
            <StatusBadge status={activeNeg.status} size="sm" />
          </div>

          {/* Chat Messages Timeline */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {activeNeg.messages.map((msg) => {
              const isAdmin = msg.sender === 'admin';

              return (
                <div key={msg.id} className={`flex items-start gap-3 ${isAdmin ? 'flex-row-reverse' : ''}`}>
                  <SafeImage src={msg.senderAvatar} alt={msg.senderName} fallbackType="avatar" className="w-8 h-8 rounded-full object-cover border border-gold-500/50 shrink-0" />
                  <div className={`max-w-[80%] space-y-1 ${isAdmin ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">{msg.senderName}</span>
                      <span>• {msg.timestamp}</span>
                    </div>
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isAdmin
                          ? 'gold-gradient-bg text-white shadow-premium'
                          : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-900 dark:text-white'
                      }`}
                    >
                      {msg.text}
                      {msg.offerAmount && (
                        <div className="mt-2 pt-2 border-t border-white/20 dark:border-zinc-700 flex items-center gap-2 font-mono font-bold">
                          <Tag size={12} />
                          <span>Proposed Price: ₹{msg.offerAmount.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 border-t border-neutral-200 dark:border-zinc-800 bg-neutral-50/50 dark:bg-zinc-950/40 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-neutral-400 shrink-0">Quick Counter Offer:</span>
              <input
                type="number"
                value={counterInput}
                onChange={(e) => setCounterInput(e.target.value)}
                placeholder="Custom INR ₹"
                className="w-36 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-xs font-mono font-bold text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
              />
              <span className="text-[11px] text-neutral-400">or type message below</span>
            </div>

            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type response to artist..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 shadow-sm"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl gold-gradient-bg text-white shadow-premium hover:opacity-95 transition-opacity"
                title="Send Message"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Pricing Breakdown & Accept Action (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Pricing Controls</h3>

            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 flex justify-between items-center">
                <span className="text-xs text-neutral-500">Artist Expected:</span>
                <span className="font-mono font-bold text-neutral-900 dark:text-white text-sm">₹{activeNeg.expectedPrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-3 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex justify-between items-center">
                <span className="text-xs text-gold-600 font-bold">Current SELL Offer:</span>
                <span className="font-mono font-bold text-gold-600 text-sm">₹{activeNeg.sellOffer.toLocaleString('en-IN')}</span>
              </div>

              {activeNeg.counterOffer && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex justify-between items-center">
                  <span className="text-xs text-amber-600 font-bold">Artist Counter Offer:</span>
                  <span className="font-mono font-bold text-amber-600 text-sm">₹{activeNeg.counterOffer.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 flex justify-between items-center">
                <span className="text-xs text-neutral-500">Curator Valuation:</span>
                <span className="font-mono font-bold text-emerald-600 text-sm">₹{activeNeg.recommendedPrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 flex justify-between items-center">
                <span className="text-xs text-neutral-500">Max Admin Ceiling:</span>
                <span className="font-mono font-bold text-rose-600 text-sm">₹{activeNeg.maxPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-neutral-100 dark:border-zinc-800">
            <button
              onClick={() => setOfferModalOpen(true)}
              className="w-full py-2.5 rounded-xl border border-gold-500 text-gold-600 font-bold text-xs hover:bg-gold-500 hover:text-white transition-colors"
            >
              Submit Counter Offer Form
            </button>
            <button
              onClick={() => setConfirmAcceptOpen(true)}
              className="w-full py-3 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={16} /> Finalize & Accept Acquisition
            </button>
          </div>
        </div>
      </div>

      <NegotiationOfferModal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        onSubmitOffer={(amount, msg) => {
          setCounterInput(amount.toString());
          if (msg) setInputText(msg);
          handleSendMessage();
        }}
      />

      <ConfirmationModal
        isOpen={confirmAcceptOpen}
        onClose={() => setConfirmAcceptOpen(false)}
        onConfirm={handleAcceptDeal}
        title="Finalize Acquisition Deal"
        description={`Confirm physical acquisition of "${activeNeg.artworkTitle}" for ₹${(activeNeg.counterOffer || activeNeg.sellOffer).toLocaleString('en-IN')}? This will lock negotiation.`}
        confirmLabel="Finalize & Accept Deal"
        variant="info"
      />
    </div>
  );
};
