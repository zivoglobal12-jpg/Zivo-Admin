import React, { useState } from 'react';
import { NavigationTab, Offer, Artwork } from '../types';
import { MOCK_OFFERS, MOCK_ARTWORKS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { Tag, Plus, Send, CheckCircle2, XCircle, RefreshCw, MessageSquare, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { OfferFormModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface OffersPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedOffer: Offer;
  setSelectedOffer: (off: Offer) => void;
  selectedArtwork: Artwork;
  setSelectedArtwork: (art: Artwork) => void;
}

export const OffersPage: React.FC<OffersPagesProps> = ({ setCurrentTab, setSelectedOffer }) => {
  const [offers, setOffers] = useState<Offer[]>(() => storageService.getOffers());
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [deletingOffer, setDeletingOffer] = useState<Offer | null>(null);

  const columns: Column<Offer>[] = [
    {
      key: 'artworkTitle',
      header: 'Artwork Masterwork',
      sortable: true,
      sortValue: (o) => o.artworkTitle,
      accessor: (o) => (
        <div className="flex items-center gap-3">
          <SafeImage src={o.artworkImage} alt={o.artworkTitle} fallbackType="artwork" className="w-9 h-9 rounded-lg object-cover" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white font-serif">{o.artworkTitle}</p>
            <p className="text-[11px] text-neutral-400">{o.id}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'artistName',
      header: 'Artist',
      sortable: true,
      sortValue: (o) => o.artistName,
      accessor: (o) => <span className="font-semibold text-neutral-800 dark:text-neutral-200">{o.artistName}</span>,
    },
    {
      key: 'offerAmount',
      header: 'SELL Offer',
      sortable: true,
      sortValue: (o) => o.offerAmount,
      accessor: (o) => <span className="font-mono font-bold text-gold-600 dark:text-gold-400">₹{o.offerAmount.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'expectedPrice',
      header: 'Expected Price',
      sortable: true,
      sortValue: (o) => o.expectedPrice,
      accessor: (o) => <span className="font-mono">₹{o.expectedPrice.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'differencePercentage',
      header: 'Difference',
      sortable: true,
      sortValue: (o) => o.differencePercentage,
      accessor: (o) => (
        <span className={`font-mono font-bold text-xs ${o.differencePercentage < 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
          {o.differencePercentage}%
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['pending', 'accepted', 'countered', 'rejected'],
      filterFn: (o, val) => o.status === val,
      accessor: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'createdDate',
      header: 'Date',
      sortable: true,
      sortValue: (o) => o.createdDate,
      accessor: (o) => <span className="text-xs text-neutral-400">{o.createdDate}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Acquisition Offers Registry</h1>
          <p className="text-xs text-neutral-500">25 active and past acquisition offers dispatched to verified traditional artists.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPromoModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-gold-500 text-gold-600 dark:text-gold-400 font-bold text-xs hover:bg-gold-500 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <Tag size={14} /> Discount & Promo Offer Form
          </button>
          <button
            onClick={() => setCurrentTab('create-offer')}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2"
          >
            <Plus size={16} /> Create Acquisition Offer
          </button>
        </div>
      </div>

      <DataTable
        data={offers}
        columns={columns}
        searchPlaceholder="Search offers, artworks, artists..."
        searchField={(o) => `${o.artworkTitle} ${o.artistName} ${o.id}`}
        title="Official Offers Directory"
        onRowClick={(o) => {
          setSelectedOffer(o);
          setCurrentTab('offer-details');
        }}
        actions={(o) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedOffer(o);
                setCurrentTab('offer-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Offer Details"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingOffer(o)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Offer / Promo Rule"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingOffer(o)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Offer"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Tag}
            title="No acquisition offers registered yet"
            description="Create official acquisition offers or promo discount rules for traditional artisans."
            actionLabel="Create Acquisition Offer"
            onAction={() => setCurrentTab('create-offer')}
          />
        }
      />

      <OfferFormModal
        isOpen={promoModalOpen}
        onClose={() => setPromoModalOpen(false)}
        onSave={(data) => {
          const created: Offer = {
            id: `OFF-${Math.floor(100 + Math.random() * 900)}`,
            artworkId: 'ART-1001',
            artworkTitle: data.artworkTitle || 'Acquisition Item',
            artworkImage: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            artistName: 'Master Artisan',
            offerAmount: Number(data.discountAmount) || 25000,
            expectedPrice: 30000,
            differencePercentage: -16.6,
            status: 'pending',
            createdDate: new Date().toISOString().slice(0, 10),
            expiryDate: '2026-08-30',
            message: 'Acquisition offer initiated.'
          };
          const updated = storageService.addOffer(created);
          setOffers(updated);
          toast.success('Offer rule created successfully.');
        }}
      />

      <OfferFormModal
        isOpen={!!editingOffer}
        onClose={() => setEditingOffer(null)}
        offer={editingOffer}
        onSave={(updated) => {
          if (!editingOffer) return;
          const updatedList = storageService.updateOffer({ id: editingOffer.id, ...updated });
          setOffers(updatedList);
          setEditingOffer(null);
          toast.success('Offer updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingOffer}
        onClose={() => setDeletingOffer(null)}
        title="Delete Offer?"
        description={`Are you sure you want to delete offer for "${deletingOffer?.artworkTitle || 'this artwork'}"?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingOffer) return;
          const updatedList = storageService.deleteOffer(deletingOffer.id);
          setOffers(updatedList);
          setDeletingOffer(null);
          toast.success('Offer deleted successfully.');
        }}
      />
    </div>
  );
};

export const CreateOfferPage: React.FC<OffersPagesProps> = ({ setCurrentTab }) => {
  const [selectedArtId, setSelectedArtId] = useState(MOCK_ARTWORKS[0].id);
  const [offerAmount, setOfferAmount] = useState(MOCK_ARTWORKS[0].reviewerValuation || 18500);
  const [expiryDays, setExpiryDays] = useState('7');
  const [message, setMessage] = useState('Greetings! SELL Operations is pleased to issue an official acquisition offer.');

  const selectedArt = MOCK_ARTWORKS.find(a => a.id === selectedArtId) || MOCK_ARTWORKS[0];
  const diffPct = Number((((offerAmount - selectedArt.expectedPrice) / selectedArt.expectedPrice) * 100).toFixed(1));

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Official offer of ₹${offerAmount.toLocaleString('en-IN')} dispatched to ${selectedArt.artistName}!`);
    setCurrentTab('negotiation-center');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Create Official Acquisition Offer</h1>
        <p className="text-xs text-neutral-500">Formulate formal purchase offer terms for physical traditional artwork.</p>
      </div>

      <form onSubmit={handleSendOffer} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div>
          <label className="text-xs font-bold text-neutral-900 dark:text-white block mb-2">Target Artwork Masterwork</label>
          <select
            value={selectedArtId}
            onChange={(e) => {
              const artId = e.target.value;
              setSelectedArtId(artId);
              const art = MOCK_ARTWORKS.find(a => a.id === artId);
              if (art) setOfferAmount(art.reviewerValuation || Math.floor(art.expectedPrice * 0.9));
            }}
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
          >
            {MOCK_ARTWORKS.map(a => (
              <option key={a.id} value={a.id}>{a.id} — {a.title} ({a.artistName}) — ₹{a.expectedPrice.toLocaleString('en-IN')}</option>
            ))}
          </select>
        </div>

        {/* Selected Artwork Summary */}
        <div className="p-4 rounded-2xl bg-gold-500/5 border border-gold-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SafeImage src={selectedArt.imageUrl} alt={selectedArt.title} fallbackType="artwork" className="w-14 h-14 rounded-xl object-cover" />
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">{selectedArt.title}</p>
              <p className="text-[11px] text-neutral-500">Artist: {selectedArt.artistName} • Category: {selectedArt.category}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-neutral-400">Artist Expected</p>
            <p className="text-sm font-bold font-mono text-neutral-900 dark:text-white">₹{selectedArt.expectedPrice.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Offer Input */}
        <div>
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Official Offer Amount (INR ₹)</label>
          <input
            type="number"
            value={offerAmount}
            onChange={(e) => setOfferAmount(Number(e.target.value))}
            required
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-sm font-bold font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
          />
          <p className="text-[11px] text-neutral-500 mt-1">
            Price Variance: <span className={diffPct < 0 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>{diffPct}%</span>
          </p>
        </div>

        {/* Message */}
        <div>
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Official Cover Message to Artist</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button type="button" onClick={() => setCurrentTab('offers')} className="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button type="submit" className="px-6 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2">
            <Send size={14} /> Send Official Offer to Artist
          </button>
        </div>
      </form>
    </div>
  );
};

export const OfferDetailsPage: React.FC<OffersPagesProps> = ({ selectedOffer, setCurrentTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Offer Record #{selectedOffer.id}</h1>
          <p className="text-xs text-neutral-500">Issued to {selectedOffer.artistName}</p>
        </div>

        <button onClick={() => setCurrentTab('offers')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Offers List
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <SafeImage src={selectedOffer.artworkImage} alt={selectedOffer.artworkTitle} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">{selectedOffer.artworkTitle}</h3>
              <p className="text-xs text-neutral-500">Artist: {selectedOffer.artistName} • Created {selectedOffer.createdDate}</p>
            </div>
          </div>
          <StatusBadge status={selectedOffer.status} size="md" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500">Artist Expected Price</p>
            <p className="text-xl font-bold font-mono text-neutral-900 dark:text-white mt-1">₹{selectedOffer.expectedPrice.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30">
            <p className="text-xs text-gold-600 font-bold">SELL Offer Amount</p>
            <p className="text-xl font-bold font-mono text-gold-600 mt-1">₹{selectedOffer.offerAmount.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 flex justify-end gap-3">
          <button onClick={() => setCurrentTab('negotiation-center')} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2">
            <MessageSquare size={16} /> Open 3-Column Negotiation Center
          </button>
        </div>
      </div>
    </div>
  );
};
