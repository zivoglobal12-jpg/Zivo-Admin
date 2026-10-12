import fs from 'fs';
const file = 'c:/Users/fayya/Desktop/AYAN/KALIVO/SELL/src/pages/ReviewerPages.tsx';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const sliced = lines.slice(0, 504);

const append = `
export const ReviewerAppealsPage: React.FC<ReviewerPagesProps> = ({ setCurrentTab, setSelectedReviewer }) => {
  const [reviewers, setReviewers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [banningReviewer, setBanningReviewer] = useState<Reviewer | null>(null);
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
            city: r.city || r.location,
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
          <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">{r.city || 'N/A'}</p>
          <p className="text-[10px] text-neutral-500">{r.state || 'N/A'}</p>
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
        searchPlaceholder="Search applicants..."
        searchField={(r) => \`\${r.name} \${r.employeeId}\`}
        title="Pending Appeals"
        description="Review and approve or reject curator access requests."
        actions={(r) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => { setBanningReviewer(r); r._tempStatusAction = 'active'; }}
              className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-colors"
              title="Approve Appeal"
            >
              <CheckCircle2 size={14} />
            </button>
            <button
              onClick={() => { setBanningReviewer(r); r._tempStatusAction = 'rejected'; }}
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
        isOpen={!!deletingReviewer}
        onClose={() => setDeletingReviewer(null)}
        title="Delete Appeal?"
        description={\`Are you sure you want to delete the appeal for \${deletingReviewer?.name || ''}?\`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={async () => {
          if (!deletingReviewer) return;
          const res = await deleteReviewerApi(deletingReviewer.id);
          if (res.message) {
            toast.success('Appeal deleted.');
            fetchReviewers();
          } else {
            toast.error('Failed to delete appeal');
          }
          setDeletingReviewer(null);
        }}
      />

      <ConfirmationModal
        isOpen={!!banningReviewer}
        onClose={() => setBanningReviewer(null)}
        title="Process Appeal?"
        description={\`Are you sure you want to change status of curator \${banningReviewer?.name || ''}?\`}
        confirmLabel="Confirm Action"
        onConfirm={async () => {
          if (!banningReviewer) return;
          const newStatus = (banningReviewer as any)._tempStatusAction;
          const res = await updateReviewerStatusApi(banningReviewer.id, newStatus);
          if (res.status === newStatus || res._id) {
            toast.success(\`Curator status updated to \${newStatus} successfully.\`);
            fetchReviewers();
          } else {
            toast.error('Failed to update curator status');
          }
          setBanningReviewer(null);
        }}
      />
    </div>
  );
};
`;

fs.writeFileSync(file, sliced.join('\n') + '\n' + append);
