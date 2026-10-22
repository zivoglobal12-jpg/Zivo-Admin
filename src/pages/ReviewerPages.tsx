import React, { useState } from 'react';
import { NavigationTab, Reviewer, Artwork } from '../types';
import { MOCK_REVIEWERS, MOCK_ARTWORKS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { ShieldAlert, Award, Star, CheckCircle2, UserCheck, Calendar, ArrowRight, Sparkles, Eye, Pencil, Trash2, Ban } from 'lucide-react';
import { toast } from 'sonner';

import { ReviewerFormModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';
import { getAssignmentsHistoryApi, getAllReviewersApi, updateReviewerStatusApi, deleteReviewerApi } from '../services/api';
import { SkeletonList } from '../components/common/Skeleton';

interface ReviewerPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedReviewer: Reviewer;
  setSelectedReviewer: (rev: Reviewer) => void;
  onSelectArtwork: (art: Artwork) => void;
}

export const ReviewersPage: React.FC<ReviewerPagesProps> = ({ setCurrentTab, setSelectedReviewer }) => {
  const [reviewers, setReviewers] = useState<Reviewer[]>(() => storageService.getReviewers());
  const [isLoading, setIsLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingReviewer, setEditingReviewer] = useState<Reviewer | null>(null);
  const [deletingReviewer, setDeletingReviewer] = useState<Reviewer | null>(null);

  React.useEffect(() => {
    fetchReviewers();
  }, []);

  const fetchReviewers = async () => {
    try {
      setIsLoading(true);
      const res = await getAllReviewersApi();
      if (res.success && Array.isArray(res.data)) {
        const mapped: Reviewer[] = res.data.map((r: any) => ({
          id: r._id,
          name: r.name || 'Unknown',
          email: r.email || '',
          phone: r.phone || '',
          avatar: r.avatarUrl || r.avatar || '',
          employeeId: r.employeeId || r._id?.slice(-6) || 'N/A',
          expertise: r.expertise?.length ? r.expertise : [r.department || 'Art Valuation'],
          assignedCount: r.assignedArtworks || 0,
          completedCount: r.completedArtworks || 0,
          approvalRate: r.approvalRate || 100,
          performanceScore: r.performanceScore || 10,
          status: r.status || 'active',
          joinedDate: r.joinedDate || r.createdAt?.slice(0, 10) || '',
          city: r.city || '',
          state: r.state || '',
          bio: r.bio || '',
        }));
        setReviewers(mapped);
      }
    } catch (e) {
      toast.error('Failed to load reviewers from server.');
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column<Reviewer>[] = [
    {
      key: 'name',
      header: 'Senior Curator / Reviewer',
      sortable: true,
      sortValue: (r) => r.name,
      accessor: (r) => (
        <div className="flex items-center gap-3">
          <SafeImage src={r.avatar} alt={r.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover border border-gold-500/50" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">{r.name}</p>
            <p className="text-[11px] font-mono text-neutral-400">{r.employeeId}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'expertise',
      header: 'Curatorial Expertise',
      accessor: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.expertise.slice(0, 2).map((exp, i) => (
            <span key={i} className="px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-400 text-[10px] font-semibold border border-gold-500/20">
              {exp}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'assignedCount',
      header: 'Assigned',
      sortable: true,
      sortValue: (r) => r.assignedCount,
      accessor: (r) => <span className="font-mono font-bold text-amber-600">{r.assignedCount} Artworks</span>,
    },
    {
      key: 'completedCount',
      header: 'Evaluated',
      sortable: true,
      sortValue: (r) => r.completedCount,
      accessor: (r) => <span className="font-mono font-bold text-emerald-600">{r.completedCount} Done</span>,
    },
    {
      key: 'approvalRate',
      header: 'Approval Rate',
      sortable: true,
      sortValue: (r) => r.approvalRate,
      accessor: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold">{r.approvalRate}%</span>
          <div className="w-12 h-1.5 rounded-full bg-neutral-200 dark:bg-zinc-700 overflow-hidden">
            <div className="h-full gold-gradient-bg" style={{ width: `${r.approvalRate}%` }} />
          </div>
        </div>
      ),
    },
    {
      key: 'performanceScore',
      header: 'Score',
      sortable: true,
      sortValue: (r) => r.performanceScore,
      accessor: (r) => (
        <span className="flex items-center gap-1 font-bold text-amber-500 font-mono">
          <Star size={12} fill="currentColor" /> {r.performanceScore}/10
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['active', 'busy', 'on_leave'],
      filterFn: (r, val) => r.status === val,
      accessor: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Expert Reviewer Management</h1>
          <p className="text-xs text-neutral-500">20 certified art curators, authenticators, and heritage evaluators.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
          >
            <UserCheck size={16} /> Add New Reviewer Form
          </button>
          <button
            onClick={() => setCurrentTab('assign-reviewer')}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            Assign Curator
          </button>
        </div>
      </div>

      <DataTable
        data={reviewers}
        isLoading={isLoading}
        columns={columns}
        searchPlaceholder="Search reviewers, employee IDs, expertise..."
        searchField={(r) => `${r.name} ${r.employeeId} ${r.expertise.join(' ')}`}
        title="SELL Senior Curator Roster"
        description="Click any reviewer row to view workload analytics and evaluation history"
        onRowClick={(r) => {
          setSelectedReviewer(r);
          setCurrentTab('reviewer-details');
        }}
        actions={(r) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedReviewer(r);
                setCurrentTab('reviewer-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Curator Profile"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingReviewer(r)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Curator Profile"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingReviewer(r)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Curator"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={UserCheck}
            title="No senior curators registered yet"
            description="Onboard expert art authenticators and curators to evaluate submitted heritage masterworks."
            actionLabel="Add New Reviewer"
            onAction={() => setAddModalOpen(true)}
          />
        }
      />

      <ReviewerFormModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={(newRev) => {
          const created: Reviewer = {
            id: `REV-${Math.floor(200 + Math.random() * 800)}`,
            name: newRev.name || 'New Reviewer',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
            employeeId: `EMP-REV-${Math.floor(800 + Math.random() * 200)}`,
            expertise: newRev.expertise || ['Miniature Painting'],
            assignedCount: 0,
            completedCount: 0,
            approvalRate: 90,
            performanceScore: 9.0,
            status: newRev.status as any || 'active',
            email: newRev.email || 'curator@sellart.in',
            phone: newRev.phone || '+91 9800000000',
            joinedDate: new Date().toISOString().slice(0, 10),
            bio: 'Senior Art Authenticator'
          };
          const updated = storageService.addReviewer(created);
          setReviewers(updated);
          toast.success('Curator onboarded successfully.');
        }}
      />

      <ReviewerFormModal
        isOpen={!!editingReviewer}
        onClose={() => setEditingReviewer(null)}
        reviewer={editingReviewer}
        onSave={(updated) => {
          if (!editingReviewer) return;
          const updatedList = storageService.updateReviewer({ id: editingReviewer.id, ...updated });
          setReviewers(updatedList);
          setEditingReviewer(null);
          toast.success('Curator updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingReviewer}
        onClose={() => setDeletingReviewer(null)}
        title="Delete Reviewer / Curator?"
        description={`Are you sure you want to delete curator ${deletingReviewer?.name || ''} (${deletingReviewer?.employeeId || ''})?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={async () => {
          if (!deletingReviewer) return;
          try {
            const res = await deleteReviewerApi(deletingReviewer.id);
            if (res.success) {
              toast.success('Curator deleted successfully.');
              fetchReviewers();
            } else {
              toast.error(res.message || 'Failed to delete reviewer.');
            }
          } catch {
            toast.error('Server error during deletion.');
          }
          setDeletingReviewer(null);
        }}
      />
    </div>
  );
};

export const ReviewerDetailsPage: React.FC<ReviewerPagesProps> = ({ selectedReviewer, setCurrentTab }) => {
  const reviewerArtworks = MOCK_ARTWORKS.filter(a => a.reviewerId === selectedReviewer.id || a.reviewerName === selectedReviewer.name);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <SafeImage src={selectedReviewer.avatar} alt={selectedReviewer.name} fallbackType="avatar" className="w-20 h-20 rounded-2xl object-cover border-2 border-gold-500" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{selectedReviewer.name}</h1>
                <StatusBadge status={selectedReviewer.status} />
              </div>
              <p className="text-xs text-neutral-500 mt-1">{selectedReviewer.employeeId} • {selectedReviewer.email}</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentTab('assign-reviewer')}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-semibold shadow-premium flex items-center gap-2"
          >
            <UserCheck size={16} /> Assign New Artwork
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Assigned Workload</p>
            <p className="text-xl font-bold text-amber-600 font-mono mt-0.5">{selectedReviewer.assignedCount} Active</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Completed Reviews</p>
            <p className="text-xl font-bold text-emerald-600 font-mono mt-0.5">{selectedReviewer.completedCount} Items</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Approval Rate</p>
            <p className="text-xl font-bold text-gold-600 font-mono mt-0.5">{selectedReviewer.approvalRate}%</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Curator Rating</p>
            <p className="text-xl font-bold text-amber-500 font-mono mt-0.5">{selectedReviewer.performanceScore}/10</p>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 space-y-4">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Curator Assigned Artwork Feed</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviewerArtworks.map(a => (
            <div key={a.id} className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex items-center gap-3">
              <SafeImage src={a.imageUrl} alt={a.title} fallbackType="artwork" className="w-14 h-14 rounded-xl object-cover" />
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">{a.title}</p>
                <p className="text-[11px] text-neutral-500">{a.artistName}</p>
                <StatusBadge status={a.status} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AssignmentsHistoryPage: React.FC<ReviewerPagesProps> = ({ setCurrentTab }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const res = await getAssignmentsHistoryApi();
      if (res.success) {
        setHistory(res.data);
      }
    } catch (e) {
      toast.error('Failed to load assignments history');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Assignments History</h1>
        <p className="text-xs text-neutral-500">View automated assignments of artworks to curators.</p>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
        {isLoading ? (
          <SkeletonList count={5} thumb={false} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-zinc-700">
                  <th className="p-3 text-xs font-bold text-neutral-500">Artwork</th>
                  <th className="p-3 text-xs font-bold text-neutral-500">Seller</th>
                  <th className="p-3 text-xs font-bold text-neutral-500">Assigned Curator</th>
                  <th className="p-3 text-xs font-bold text-neutral-500">Status</th>
                  <th className="p-3 text-xs font-bold text-neutral-500">Price</th>
                </tr>
              </thead>
              <tbody>
                {history.map(item => (
                  <tr key={item._id} className="border-b border-neutral-100 dark:border-zinc-800 hover:bg-neutral-50 dark:hover:bg-zinc-800/50">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <SafeImage src={item.imageUrl} alt={item.title} fallbackType="artwork" className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="text-xs font-bold text-neutral-900 dark:text-white">{item.title}</p>
                          <p className="text-[10px] text-neutral-500">{item.artistName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {item.sellerId ? item.sellerId.name : 'Unknown'}
                    </td>
                    <td className="p-3 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {item.reviewerId ? item.reviewerId.name : 'Unassigned'}
                    </td>
                    <td className="p-3"><StatusBadge status={item.status} size="sm" /></td>
                    <td className="p-3 text-xs font-mono font-bold text-gold-600">
                      ${item.price?.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-sm text-neutral-500">No assignment history found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export const ReviewerAppealsPage: React.FC<ReviewerPagesProps> = ({ setCurrentTab, setSelectedReviewer }) => {
  const [reviewers, setReviewers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [banningReviewer, setBanningReviewer] = useState<Reviewer | null>(null);
  const [appealAction, setAppealAction] = useState<'active' | 'rejected'>('active');
  const [deletingReviewer, setDeletingReviewer] = useState<Reviewer | null>(null);

  React.useEffect(() => {
    fetchReviewers();
  }, []);

  const fetchReviewers = async () => {
    try {
      setIsLoading(true);
      const res = await getAllReviewersApi();
      if (res.success) {
        const mappedReviewers = res.data
          .filter((r: any) => r.status === 'pending')
          .map((r: any) => ({
            id: r._id,
            employeeId: r.employeeId,
            name: r.name,
            email: r.email,
            // 'New Delhi HQ' was a database default, not anything the applicant entered.
            city: r.city || (r.location && r.location !== 'New Delhi HQ' ? r.location : ''),
            state: r.state || '',
            address: r.address || '',
            avatar: r.avatarUrl || '',
            expertise: ['Appraisal', r.department || 'Valuation'],
            assignedCount: 0,
            completedCount: 0,
            approvalRate: 100,
            performanceScore: 10,
            status: r.status,
            createdAt: r.createdAt || r.joinedDate || new Date().toISOString()
          }));
        setReviewers(mappedReviewers);
      }
    } catch (error) {
      toast.error('Failed to load appeals');
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column<Reviewer>[] = [
    {
      key: 'name',
      header: 'Applicant',
      sortable: true,
      sortValue: (r) => r.name,
      accessor: (r) => (
        <div className="flex items-center gap-3">
          <SafeImage src={r.avatar} alt={r.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover border border-gold-500/50" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">{r.name}</p>
            <p className="text-[11px] font-mono text-neutral-400">{r.employeeId}</p>
            {(r.city || r.state) && <p className="text-[10px] text-neutral-500">{r.city}{r.city && r.state ? ', ' : ''}{r.state}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email Address',
      accessor: (r) => (
        <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">{r.email}</p>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      accessor: (r) => (
        <div>
          <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{r.city || 'Not provided'}</p>
          {r.state ? <p className="text-[10px] text-neutral-500">{r.state}</p> : null}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Applied On',
      accessor: (r: any) => {
        const date = r.createdAt ? new Date(r.createdAt) : new Date();
        return (
          <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400">
            {date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Reviewer Appeals</h1>
          <p className="text-xs text-neutral-500">Manage pending curator account requests.</p>
        </div>
      </div>

      <DataTable
        data={reviewers}
        columns={columns}
        isLoading={isLoading && !reviewers.length}
        searchPlaceholder="Search applicants..."
        searchField={(r) => `${r.name} ${r.employeeId}`}
        title="Pending Appeals"
        description="Review and approve or reject curator access requests."
        actions={(r) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => { setAppealAction('active'); setBanningReviewer(r); }}
              className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-colors"
              title="Approve Appeal"
            >
              <CheckCircle2 size={14} />
            </button>
            <button
              onClick={() => { setAppealAction('rejected'); setBanningReviewer(r); }}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Reject Appeal"
            >
              <Ban size={14} />
            </button>
            <button
              onClick={() => setDeletingReviewer(r)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Request"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={UserCheck}
            title="No pending appeals"
            description="There are currently no new reviewer account requests."
            actionLabel="View All Reviewers"
            onAction={() => setCurrentTab('reviewers')}
          />
        }
      />
      <ConfirmationModal
        isOpen={!!banningReviewer}
        title={appealAction === 'active' ? "Approve Appeal" : "Reject Appeal"}
        message={`Are you sure you want to ${appealAction === 'active' ? 'approve' : 'reject'} the account request for ${banningReviewer?.name}?`}
        onConfirm={async () => {
           if (banningReviewer) {
             const res = await updateReviewerStatusApi(banningReviewer.id, appealAction);
             if (res.success || res?._id || res?.data?._id) {
                toast.success(`Appeal ${appealAction === 'active' ? 'approved' : 'rejected'} successfully`);
             } else {
                // The server may have applied the change even when its reply was lost
                // (a slow or cut-off response), so the list below is re-read either way.
                toast.error(res?.message || 'The server did not confirm the change. The list has been refreshed — check the request’s status.');
             }
             fetchReviewers();
           }
           setBanningReviewer(null);
        }}
        onClose={() => setBanningReviewer(null)}
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        isDanger={appealAction === 'rejected'}
      />
      <ConfirmationModal
        isOpen={!!deletingReviewer}
        title="Delete Request"
        message={`Are you sure you want to delete the request for ${deletingReviewer?.name}?`}
        onConfirm={async () => {
           if (deletingReviewer) {
             const res = await deleteReviewerApi(deletingReviewer.id);
             if (res.success || res?.message === 'Reviewer removed') {
                toast.success('Appeal deleted successfully');
                fetchReviewers();
             } else {
                toast.error(res?.message || 'Failed to delete appeal');
             }
           }
           setDeletingReviewer(null);
        }}
        onClose={() => setDeletingReviewer(null)}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDanger={true}
      />
    </div>
  );
};
