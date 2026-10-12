import React from 'react';
import { NavigationTab, Review } from '../types';
import { MOCK_REVIEWS, MOCK_REVIEWERS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { ClipboardCheck, Star, Award, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { toast } from 'sonner';

import { ReviewModerationModal } from '../components/forms/ModuleForms';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface ReviewPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedReview: Review;
  setSelectedReview: (rev: Review) => void;
}

export const ReviewsDashboardPage: React.FC<ReviewPagesProps> = ({ setCurrentTab, setSelectedReview }) => {
  const [reviews, setReviews] = React.useState<Review[]>(() => storageService.getReviews());

  const pendingCount = reviews.filter(r => r.status === 'pending').length;
  const inReviewCount = reviews.filter(r => r.status === 'in_review').length;
  const completedCount = reviews.filter(r => r.status === 'completed').length;
  const approvedCount = reviews.filter(r => r.status === 'approved').length;
  const rejectedCount = reviews.filter(r => r.status === 'rejected').length;

  const columns: Column<Review>[] = [
    {
      key: 'artworkTitle',
      header: 'Artwork Masterwork',
      sortable: true,
      sortValue: (r) => r.artworkTitle,
      accessor: (r) => (
        <div className="flex items-center gap-3">
          <SafeImage src={r.artworkImage} alt={r.artworkTitle} fallbackType="artwork" className="w-9 h-9 rounded-lg object-cover" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white font-serif">{r.artworkTitle}</p>
            <p className="text-[11px] text-neutral-400">{r.artistName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'reviewerName',
      header: 'Assigned Curator',
      sortable: true,
      sortValue: (r) => r.reviewerName,
      accessor: (r) => (
        <div className="flex items-center gap-2">
          <SafeImage src={r.reviewerAvatar} alt={r.reviewerName} fallbackType="avatar" className="w-6 h-6 rounded-full object-cover" />
          <span className="font-semibold">{r.reviewerName}</span>
        </div>
      ),
    },
    {
      key: 'authenticityScore',
      header: 'Score',
      sortable: true,
      sortValue: (r) => r.authenticityScore,
      accessor: (r) => (
        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{r.authenticityScore} / 100</span>
      ),
    },
    {
      key: 'recommendedPrice',
      header: 'Valuation',
      sortable: true,
      sortValue: (r) => r.recommendedPrice,
      accessor: (r) => (
        <span className="font-mono font-bold text-gold-600">₹{r.recommendedPrice.toLocaleString('en-IN')}</span>
      ),
    },
    {
      key: 'status',
      header: 'Review Stage',
      filterValues: ['pending', 'in_review', 'completed', 'approved', 'rejected'],
      filterFn: (r, val) => r.status === val,
      accessor: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Curatorial Reviews Queue</h1>
          <p className="text-xs text-neutral-500">Track 30 physical artwork technical evaluation reports and radar scores.</p>
        </div>

        <button onClick={() => setCurrentTab('assign-reviewer')} className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
          <ClipboardCheck size={16} /> Assign Curator to Artwork
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">Pending</p>
          <h3 className="text-2xl font-bold font-mono text-amber-500 mt-1">{pendingCount}</h3>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">In Review</p>
          <h3 className="text-2xl font-bold font-mono text-gold-600 mt-1">{inReviewCount}</h3>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">Completed</p>
          <h3 className="text-2xl font-bold font-mono text-emerald-600 mt-1">{completedCount}</h3>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">Approved</p>
          <h3 className="text-2xl font-bold font-mono text-blue-600 mt-1">{approvedCount}</h3>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">Rejected</p>
          <h3 className="text-2xl font-bold font-mono text-rose-600 mt-1">{rejectedCount}</h3>
        </div>
      </div>

      <DataTable
        data={reviews}
        columns={columns}
        searchPlaceholder="Search review records..."
        searchField={(r) => `${r.artworkTitle} ${r.reviewerName} ${r.artistName}`}
        title="Curatorial Review Queue"
        onRowClick={(r) => {
          setSelectedReview(r);
          setCurrentTab('review-details');
        }}
        emptyState={
          <EmptyState
            icon={ClipboardCheck}
            title="No reviews in queue yet"
            description="Assign senior curators to physical artworks to begin technical evaluation reports."
            actionLabel="Assign Curator"
            onAction={() => setCurrentTab('assign-reviewer')}
          />
        }
      />
    </div>
  );
};

export const ReviewDetailsPage: React.FC<ReviewPagesProps> = ({ selectedReview, setCurrentTab }) => {
  const [modOpen, setModOpen] = React.useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Review Dossier #{selectedReview.id}</h1>
          <p className="text-xs text-neutral-500">Evaluated by {selectedReview.reviewerName}</p>
        </div>

        <button onClick={() => setCurrentTab('reviews-dashboard')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Reviews Queue
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center gap-4">
          <SafeImage src={selectedReview.artworkImage} alt={selectedReview.artworkTitle} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
          <div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">{selectedReview.artworkTitle}</h3>
            <p className="text-xs text-neutral-500">Artist: {selectedReview.artistName} • Evaluated on {selectedReview.date}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-between">
          <div>
            <p className="text-xs text-gold-600 font-bold">Overall Score</p>
            <p className="text-2xl font-bold font-mono text-gold-600 mt-0.5">{selectedReview.overallScore}/10</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-500">Recommended Valuation</p>
            <p className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-0.5">₹{selectedReview.recommendedPrice.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-neutral-900 dark:text-white mb-2">Curator Evaluation Summary</h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed bg-neutral-50 dark:bg-zinc-800/40 p-4 rounded-2xl">
            {selectedReview.comments}
          </p>
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 flex justify-end gap-3">
          <button onClick={() => setModOpen(true)} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
            <Award size={14} /> Review Moderation Form
          </button>
        </div>
      </div>

      <ReviewModerationModal
        isOpen={modOpen}
        onClose={() => setModOpen(false)}
        onModerate={(st) => {
          selectedReview.status = st as any;
        }}
      />
    </div>
  );
};
