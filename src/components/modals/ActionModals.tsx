import React, { useState } from 'react';
import { Artwork, Seller, Reviewer } from '../../types';
import { MOCK_REVIEWERS } from '../../mock/sellData';
import { SafeImage } from '../common/SafeImage';
import { X, CheckCircle2, AlertTriangle, UserCheck, ShieldAlert, Tag, ShoppingBag, CreditCard, Sparkles, Send } from 'lucide-react';
import { toast } from 'sonner';
import { getAllReviewersApi } from '../../services/api';
import { SkeletonList } from '../common/Skeleton';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConfirmDeleteModal: React.FC<ModalProps & { title: string; onConfirm: () => void }> = ({
  isOpen,
  onClose,
  title,
  onConfirm
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative animate-in fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center mb-4">
          <AlertTriangle size={24} />
        </div>
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">Confirm Deletion</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Are you sure you want to remove <span className="font-semibold text-neutral-900 dark:text-white">"{title}"</span>? This action cannot be undone.</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button onClick={() => { onConfirm(); onClose(); toast.success('Item permanently deleted!'); }} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm">
            Delete Item
          </button>
        </div>
      </div>
    </div>
  );
};

export const SuspendSellerModal: React.FC<ModalProps & { seller: Seller; onSuspend: () => void }> = ({
  isOpen,
  onClose,
  seller,
  onSuspend
}) => {
  const [reason, setReason] = useState('');
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4">
          <ShieldAlert size={24} />
        </div>
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">Suspend Artist Account</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Suspend artist privileges for <span className="font-semibold text-neutral-900 dark:text-white">{seller.name}</span> ({seller.id}).</p>
        <div className="mt-4">
          <label className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400 block mb-1">Reason for suspension</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Unverified artwork provenance, breach of studio terms..."
            className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 h-24"
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button onClick={async () => { 
            await onSuspend(); 
          }} className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold shadow-sm">
            Suspend Account
          </button>
        </div>
      </div>
    </div>
  );
};

export const ApproveArtworkModal: React.FC<ModalProps & { artwork: Artwork; onApprove: () => void }> = ({
  isOpen,
  onClose,
  artwork,
  onApprove
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">Approve Physical Acquisition</h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Approve <span className="font-semibold text-neutral-900 dark:text-white">"{artwork.title}"</span> for final purchasing workflow at valuation ₹{artwork.expectedPrice.toLocaleString('en-IN')}.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button onClick={() => { onApprove(); onClose(); toast.success(`Artwork "${artwork.title}" approved for purchase!`); }} className="px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-semibold shadow-premium">
            Approve Artwork
          </button>
        </div>
      </div>
    </div>
  );
};

export const AssignReviewerModal: React.FC<ModalProps & { artwork: Artwork; onAssign: (rev: any) => Promise<void>; isAssigning?: boolean }> = ({
  isOpen,
  onClose,
  artwork,
  onAssign,
  isAssigning
}) => {
  const [reviewers, setReviewers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRevId, setSelectedRevId] = useState('');
  const [priority, setPriority] = useState('High Priority');

  React.useEffect(() => {
    if (isOpen) {
      fetchReviewers();
    }
  }, [isOpen]);

  const fetchReviewers = async () => {
    try {
      setIsLoading(true);
      const res = await getAllReviewersApi();
      if (res.success && res.data.length > 0) {
        setReviewers(res.data);
        setSelectedRevId(res.data[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load reviewers');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;
  const selectedRev = reviewers.find(r => r._id === selectedRevId) || reviewers[0];

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gold-500/10 text-gold-600 flex items-center justify-center font-bold">
            <UserCheck size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">Assign Expert Reviewer</h3>
            <p className="text-xs text-neutral-500">For artwork: {artwork.title}</p>
          </div>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <SkeletonList count={3} className="space-y-2" />
          ) : reviewers.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-500 font-semibold">No reviewers found.</div>
          ) : (
            <>
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Select Senior Curator</label>
                <select
                  value={selectedRevId}
                  onChange={(e) => setSelectedRevId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white"
                >
                  {reviewers.map(r => (
                    <option key={r._id} value={r._id}>{r.name} ({r.employeeId}) — {r.department || 'Valuation'}</option>
                  ))}
                </select>
              </div>

              {selectedRev && (
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex items-center gap-3">
                  <SafeImage src={selectedRev.avatarUrl} alt={selectedRev.name} fallbackType="avatar" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">{selectedRev.name}</p>
                    <p className="text-[11px] text-neutral-500">Assigned: {selectedRev.assignedCount || 0} Artworks • {selectedRev.location}</p>
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Priority Level</label>
            <div className="grid grid-cols-3 gap-2">
              {['Standard', 'High Priority', 'Urgent Acquisition'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    priority === p
                      ? 'bg-gold-500 text-white border-gold-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-800 border-neutral-200 dark:border-zinc-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} disabled={isAssigning} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button
            disabled={isLoading || !selectedRev || isAssigning}
            onClick={() => onAssign(selectedRev)}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-semibold shadow-premium"
          >
            {isAssigning ? 'Assigning...' : 'Confirm Assignment'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const CreateOfferModal: React.FC<ModalProps & { artwork: Artwork; onCreateOffer: (amt: number) => void }> = ({
  isOpen,
  onClose,
  artwork,
  onCreateOffer
}) => {
  const [offerAmount, setOfferAmount] = useState(artwork.reviewerValuation || Math.floor(artwork.expectedPrice * 0.9));
  const [message, setMessage] = useState('Official SELL acquisition offer.');

  if (!isOpen) return null;
  const diffPct = Number((((offerAmount - artwork.expectedPrice) / artwork.expectedPrice) * 100).toFixed(1));

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white">
          <X size={18} />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gold-500/10 text-gold-600 flex items-center justify-center font-bold">
            <Tag size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">Create Official SELL Offer</h3>
            <p className="text-xs text-neutral-500">Artist: {artwork.artistName}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-neutral-500">Artist Expected Price</p>
              <p className="text-sm font-bold text-neutral-900 dark:text-white font-mono">₹{artwork.expectedPrice.toLocaleString('en-IN')}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-gold-600 font-semibold">Recommended Offer</p>
              <p className="text-sm font-bold text-gold-600 font-mono">₹{(artwork.reviewerValuation || 18000).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Offer Amount (INR ₹)</label>
            <input
              type="number"
              value={offerAmount}
              onChange={(e) => setOfferAmount(Number(e.target.value))}
              className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-sm font-bold font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
            />
            <p className="text-[11px] text-neutral-500 mt-1">
              Difference from expected: <span className={diffPct < 0 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>{diffPct}%</span>
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Message to Artist</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs text-neutral-900 dark:text-white focus:outline-none h-20"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Cancel
          </button>
          <button
            onClick={() => {
              onCreateOffer(offerAmount);
              onClose();
              toast.success(`Official offer of ₹${offerAmount.toLocaleString('en-IN')} sent to ${artwork.artistName}!`);
            }}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-semibold shadow-premium flex items-center gap-1.5"
          >
            <Send size={14} /> Send Official Offer
          </button>
        </div>
      </div>
    </div>
  );
};
