import React, { useState } from 'react';
import { NavigationTab, Artwork } from '../types';
import { MOCK_ARTWORKS, MOCK_REVIEWS } from '../mock/sellData';
import { ArtworkCard } from '../components/common/ArtworkCard';
import { SafeImage } from '../components/common/SafeImage';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { ApproveArtworkModal, AssignReviewerModal, CreateOfferModal } from '../components/modals/ActionModals';
import { ArtworkFormModal, ArtworkStatusModal } from '../components/forms/ModuleForms';
import { 
  Palette, 
  Grid, 
  List, 
  Filter, 
  Search,
  Eye, 
  ShieldAlert, 
  DollarSign, 
  Tag, 
  CheckCircle2, 
  XCircle, 
  UserCheck, 
  Sparkles, 
  Award,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
  Edit,
  RefreshCw,
  Pencil,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonCardGrid } from '../components/common/Skeleton';

interface ArtworkPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedArtwork: Artwork;
  setSelectedArtwork: (art: Artwork) => void;
  setSelectedSeller?: (seller: any) => void;
}

export const ArtworkGalleryPage: React.FC<ArtworkPagesProps> = ({ setCurrentTab, setSelectedArtwork }) => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchArtworks = async (search = '', category = 'ALL', status = 'ALL') => {
    setIsLoading(true);
    const { getAdminArtworksApi } = await import('../services/api');
    const res = await getAdminArtworksApi(search, category, status).finally(() => setIsLoading(false));
    if (res && res.success) {
       const mapped = res.data.map((a: any) => ({
           id: a._id || a.id,
           title: a.title,
           artistId: a.sellerId?._id || a.sellerId?.id || '',
           artistName: a.sellerId?.name || a.artistName,
           artistAvatar: a.sellerId?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
           category: a.category,
           expectedPrice: a.price,
           sellOffer: a.estimatedValue || 0,
           status: a.status === 'pending_review' ? 'submitted' : (a.status === 'under_review' ? 'reviewing' : a.status),
           dimensions: a.dimensions,
           medium: a.medium,
           year: a.year,
           imageUrl: a.imageUrl,
           description: a.description,
           provenance: a.provenance,
           submittedDate: a.createdAt?.slice(0, 10) || ''
       }));
       setArtworks(mapped);
    } else {
       setArtworks(storageService.getArtworks());
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchArtworks(searchQuery, selectedCategory, selectedStatus);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedStatus]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [targetArtwork, setTargetArtwork] = useState<Artwork | null>(null);

  const [dbCategories, setDbCategories] = useState<string[]>(['ALL']);
  const statuses = ['ALL', 'submitted', 'reviewing', 'negotiation', 'approved', 'rejected', 'purchased'];

  React.useEffect(() => {
    const fetchCats = async () => {
      const { fetchMetadataApi } = await import('../services/api');
      const res = await fetchMetadataApi('category', 1, 100);
      if (res && res.success) {
        setDbCategories(['ALL', ...res.data.map((c: any) => c.label)]);
      }
    };
    fetchCats();
  }, []);

  const categories = dbCategories.length > 1 ? dbCategories : ['ALL', ...Array.from(new Set(artworks.map(a => a.category).filter(Boolean)))];

  const filtered = artworks.filter(a => {
    if (selectedCategory !== 'ALL' && a.category !== selectedCategory) return false;
    if (selectedStatus !== 'ALL' && a.status !== selectedStatus) return false;
    return true;
  });

  const [editingArt, setEditingArt] = useState<Artwork | null>(null);
  const [deletingArt, setDeletingArt] = useState<Artwork | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Master Artwork Submissions</h1>
          <p className="text-xs text-neutral-500">Master catalog of {artworks.length} physical heritage artworks submitted across India.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddOpen(true)}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium flex items-center gap-2"
          >
            <Sparkles size={14} /> Add New Artwork
          </button>
          <button
            onClick={() => setCurrentTab('artwork-table')}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            <List size={14} /> Table View
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
            <input
              type="text"
              placeholder="Search artworks by title or artist..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 rounded-xl text-sm focus:outline-none focus:border-gold-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-400">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-1.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-400">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="p-1.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
          >
            {statuses.map(st => (
              <option key={st} value={st}>{st.toUpperCase()}</option>
            ))}
          </select>
        </div>
        </div>
      </div>

      {/* Gallery Grid */}
      {isLoading && !artworks.length ? (
        <SkeletonCardGrid count={8} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Palette}
          title="No physical artworks cataloged yet"
          description="Submit new physical masterworks from studio artisans to begin authentication."
          actionLabel="Add New Artwork"
          onAction={() => setIsAddOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(art => (
            <ArtworkCard
              key={art.id}
              artwork={art}
              onClick={(a) => {
                setSelectedArtwork(a);
                setCurrentTab('artwork-details');
              }}
              onEdit={(a) => setEditingArt(a)}
              onDelete={(a) => setDeletingArt(a)}
            />
          ))}
        </div>
      )}

      <ArtworkFormModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={(newArt) => {
          const created: Artwork = {
            id: `ART-${Math.floor(1000 + Math.random() * 9000)}`,
            title: newArt.title || 'Untitled',
            artistId: newArt.artistId || 'SEL-1001',
            artistName: newArt.artistName || 'Artisan',
            artistAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            category: newArt.category || 'Miniature Painting',
            expectedPrice: newArt.expectedPrice || 50000,
            sellOffer: newArt.sellOffer || 60000,
            status: newArt.status as any || 'submitted',
            dimensions: newArt.dimensions || '12x18 in',
            medium: newArt.medium || 'Paper',
            year: newArt.year || '2025',
            imageUrl: newArt.imageUrl || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            videoUrl: newArt.videoUrl,
            description: newArt.description || '',
            provenance: newArt.provenance || '',
            submittedDate: new Date().toISOString().slice(0, 10)
          };
          const updated = storageService.addArtwork(created);
          setArtworks(updated);
          toast.success('Artwork added successfully.');
        }}
      />

      <ArtworkFormModal
        isOpen={!!editingArt}
        onClose={() => setEditingArt(null)}
        artwork={editingArt}
        onSave={async (updated) => {
          if (!editingArt) return;
          try {
            const { updateArtworkApi } = await import('../services/api');
            const res = await updateArtworkApi(editingArt.id, updated);
            if (res.success) {
              toast.success('Artwork updated successfully.');
              setEditingArt(null);
              fetchArtworks();
            } else {
              toast.error(res.message || 'Failed to update artwork');
            }
          } catch (error) {
            toast.error('Server error during update');
          }
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingArt}
        onClose={() => setDeletingArt(null)}
        title="Delete Artwork?"
        description={`Are you sure you want to delete "${deletingArt?.title || 'this artwork'}"?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={async () => {
          if (!deletingArt) return;
          try {
            const { deleteArtworkApi } = await import('../services/api');
            const res = await deleteArtworkApi(deletingArt.id);
            if (res.success) {
              toast.success('Artwork deleted successfully.');
              setDeletingArt(null);
              fetchArtworks();
            } else {
              toast.error(res.message || 'Failed to delete artwork');
            }
          } catch (error) {
            toast.error('Server error during deletion');
          }
        }}
      />
    </div>
  );
};

export const ArtworkTablePage: React.FC<ArtworkPagesProps> = ({ setCurrentTab, setSelectedArtwork }) => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchArtworks = async (search = '', category = 'ALL', status = 'ALL') => {
    setIsLoading(true);
    const { getAdminArtworksApi } = await import('../services/api');
    const res = await getAdminArtworksApi(search, category, status).finally(() => setIsLoading(false));
    if (res && res.success) {
       const mapped = res.data.map((a: any) => ({
           id: a._id || a.id,
           title: a.title,
           artistId: a.sellerId?._id || a.sellerId?.id || '',
           artistName: a.sellerId?.name || a.artistName,
           artistAvatar: a.sellerId?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
           category: a.category,
           expectedPrice: a.price,
           sellOffer: a.estimatedValue || 0,
           status: a.status === 'pending_review' ? 'submitted' : (a.status === 'under_review' ? 'reviewing' : a.status),
           dimensions: a.dimensions,
           medium: a.medium,
           year: a.year,
           imageUrl: a.imageUrl,
           description: a.description,
           provenance: a.provenance,
           reviewerName: a.reviewerId?.name || null,
           submittedDate: a.createdAt?.slice(0, 10) || ''
       }));
       setArtworks(mapped);
    } else {
       setArtworks(storageService.getArtworks());
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchArtworks(searchQuery, selectedCategory, selectedStatus);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedStatus]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  React.useEffect(() => {
    const fetchCats = async () => {
      const { fetchMetadataApi } = await import('../services/api');
      const res = await fetchMetadataApi('category', 1, 100);
      if (res && res.success) {
        setDbCategories(res.data.map((c: any) => c.label));
      }
    };
    fetchCats();
  }, []);

  const [editingArt, setEditingArt] = useState<Artwork | null>(null);
  const [deletingArt, setDeletingArt] = useState<Artwork | null>(null);

  const columns: Column<Artwork>[] = [
    {
      key: 'title',
      header: 'Artwork Masterwork',
      sortable: true,
      sortValue: (a) => a.title,
      accessor: (a) => (
        <div className="flex items-center gap-3">
          <SafeImage src={a.imageUrl} alt={a.title} fallbackType="artwork" className="w-10 h-10 rounded-lg object-cover border border-neutral-200 dark:border-zinc-700" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white font-serif line-clamp-1">{a.title}</p>
            <p className="text-[11px] text-neutral-400">{a.id} • {a.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'artistName',
      header: 'Artist Atelier',
      sortable: true,
      sortValue: (a) => a.artistName,
      accessor: (a) => (
        <div className="flex items-center gap-2">
          <SafeImage src={a.artistAvatar} alt={a.artistName} fallbackType="avatar" className="w-6 h-6 rounded-full object-cover" />
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">{a.artistName}</span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      filterValues: dbCategories.length > 0 ? dbCategories : Array.from(new Set(artworks.map(a => a.category).filter(Boolean))),
      filterFn: (a, val) => a.category === val,
      accessor: (a) => <span className="text-xs text-neutral-600 dark:text-neutral-300">{a.category}</span>,
    },
    {
      key: 'expectedPrice',
      header: 'Expected Price',
      sortable: true,
      sortValue: (a) => a.expectedPrice,
      accessor: (a) => <span className="font-mono font-bold">₹{a.expectedPrice.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'reviewerValuation',
      header: 'Valuation',
      sortable: true,
      sortValue: (a) => a.reviewerValuation || 0,
      accessor: (a) => (
        <span className="font-mono font-bold text-gold-600 dark:text-gold-400">
          {a.reviewerValuation ? `₹${a.reviewerValuation.toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['submitted', 'reviewing', 'negotiation', 'approved', 'rejected', 'purchased'],
      filterFn: (a, val) => a.status === val,
      accessor: (a) => <StatusBadge status={a.status} />,
    },
    {
      key: 'reviewerName',
      header: 'Assigned Curator',
      accessor: (a) => <span className="text-xs text-neutral-500">{a.reviewerName || 'Unassigned'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Artwork Data Table</h1>
          <p className="text-xs text-neutral-500">Filter physical artworks by acquisition stage from submission to vault inventory.</p>
        </div>

        <button
          onClick={() => setCurrentTab('artwork-gallery')}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium flex items-center gap-2"
        >
          <Grid size={14} /> Gallery View
        </button>
      </div>

      <DataTable
        data={artworks}
        columns={columns}
        isLoading={isLoading && !artworks.length}
        searchPlaceholder="Search artwork titles, artists, categories..."
        searchField={(a) => `${a.title} ${a.artistName} ${a.category} ${a.id}`}
        onSearchChange={setSearchQuery}
        serverSide={true}
        title="Artwork Master Catalog"
        description="Click any row to open full technical dossier, evaluation radar, and negotiation history"
        onRowClick={(a) => {
          setSelectedArtwork(a);
          setCurrentTab('artwork-details');
        }}
        actions={(a) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedArtwork(a);
                setCurrentTab('artwork-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Dossier"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingArt(a)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Artwork"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingArt(a)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Artwork"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Palette}
            title="No physical artworks cataloged yet"
            description="Submit new physical masterworks from studio artisans to begin authentication."
            actionLabel="Add New Artwork"
            onAction={() => setCurrentTab('artwork-gallery')}
          />
        }
      />

      <ArtworkFormModal
        isOpen={!!editingArt}
        onClose={() => setEditingArt(null)}
        artwork={editingArt}
        onSave={async (updated) => {
          if (!editingArt) return;
          try {
            const { updateArtworkApi } = await import('../services/api');
            const res = await updateArtworkApi(editingArt.id, updated);
            if (res.success) {
              toast.success('Artwork updated successfully.');
              setEditingArt(null);
              fetchArtworks();
            } else {
              toast.error(res.message || 'Failed to update artwork');
            }
          } catch (error) {
            toast.error('Server error during update');
          }
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingArt}
        onClose={() => setDeletingArt(null)}
        title="Delete Artwork?"
        description={`Are you sure you want to delete "${deletingArt?.title || 'this artwork'}"?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={async () => {
          if (!deletingArt) return;
          try {
            const { deleteArtworkApi } = await import('../services/api');
            const res = await deleteArtworkApi(deletingArt.id);
            if (res.success) {
              toast.success('Artwork deleted successfully.');
              setDeletingArt(null);
              fetchArtworks();
            } else {
              toast.error(res.message || 'Failed to delete artwork');
            }
          } catch (error) {
            toast.error('Server error during deletion');
          }
        }}
      />
    </div>
  );
};

export const ArtworkDetailsPage: React.FC<ArtworkPagesProps> = ({ selectedArtwork, setSelectedArtwork, setCurrentTab, setSelectedSeller }) => {
  const [approveOpen, setApproveOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const handleAssignReviewer = async (rev: any) => {
    setIsAssigning(true);
    try {
      const { assignReviewerApi } = await import('../services/api');
      const res = await assignReviewerApi(selectedArtwork.id, rev._id);
      if (res && res.success) {
        toast.success(`Assigned ${selectedArtwork.title} to ${rev.name}`);
        setSelectedArtwork({ ...selectedArtwork, status: 'under_review' as any });
        setAssignOpen(false);
      } else {
        toast.error(res?.message || 'Failed to assign reviewer');
      }
    } catch (error) {
      toast.error('An error occurred during assignment');
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dossier Header */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Visual Image & Thumbnails */}
          <div className="lg:w-1/2 space-y-3">
            <div className="relative aspect-[4/3] rounded-2xl bg-neutral-100 dark:bg-zinc-800 overflow-hidden border border-neutral-200 dark:border-zinc-700">
              <SafeImage src={selectedArtwork.imageUrl} alt={selectedArtwork.title} fallbackType="artwork" className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <StatusBadge status={selectedArtwork.status} size="md" />
              </div>
            </div>
            {selectedArtwork.secondaryImages && (
              <div className="grid grid-cols-2 gap-2">
                {selectedArtwork.secondaryImages.map((img, i) => (
                  <SafeImage key={i} src={img} alt="Detail view" fallbackType="artwork" className="h-24 rounded-xl object-cover border border-neutral-200 dark:border-zinc-800" />
                ))}
              </div>
            )}
          </div>

          {/* Provenance & Financial Overview */}
          <div className="lg:w-1/2 flex flex-col justify-between space-y-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-400 font-bold text-xs">
                {selectedArtwork.category}
              </span>
              <h1 className="font-serif font-bold text-2xl md:text-3xl text-neutral-900 dark:text-white mt-2">
                {selectedArtwork.title}
              </h1>
              <p className="text-xs text-neutral-500 mt-1">Category: {selectedArtwork.category} • Submitted {selectedArtwork.submittedDate}</p>

              {/* Artist Card */}
              <div className="mt-4 p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SafeImage src={selectedArtwork.artistAvatar} alt={selectedArtwork.artistName} fallbackType="avatar" className="w-10 h-10 rounded-full object-cover border border-gold-500" />
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">{selectedArtwork.artistName}</p>
                    <p className="text-[11px] text-neutral-500">Master Artisan Atelier</p>
                  </div>
                </div>
                <button onClick={() => {
                  if (setSelectedSeller) {
                    setSelectedSeller({
                      id: selectedArtwork.artistId,
                      name: selectedArtwork.artistName,
                      avatar: selectedArtwork.artistAvatar,
                      // Pass basic info, the seller-details page might fetch the rest if needed
                      email: '',
                      phone: '',
                      location: '',
                      category: 'Independent Artist',
                      artworkCount: 0,
                      soldCount: 0,
                      earnings: 0,
                      rating: 0,
                      joinedDate: '',
                      status: 'active',
                      kycStatus: 'verified'
                    });
                  }
                  setCurrentTab('seller-details');
                }} className="text-xs font-bold text-gold-600 hover:underline">
                  Artist Profile →
                </button>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50">
                  <span className="text-[10px] text-neutral-400 uppercase font-semibold">Dimensions</span>
                  <p className="font-semibold text-neutral-900 dark:text-white mt-0.5">{selectedArtwork.dimensions}</p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50">
                  <span className="text-[10px] text-neutral-400 uppercase font-semibold">Medium & Technique</span>
                  <p className="font-semibold text-neutral-900 dark:text-white mt-0.5 line-clamp-1">{selectedArtwork.medium}</p>
                </div>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-neutral-500">Artist Expected Price</p>
                <p className="text-xl font-bold text-neutral-900 dark:text-white font-mono">₹{selectedArtwork.expectedPrice.toLocaleString('en-IN')}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-gold-600 font-semibold">Curator Valuation</p>
                <p className="text-xl font-bold text-gold-600 font-mono">
                  {selectedArtwork.reviewerValuation ? `₹${selectedArtwork.reviewerValuation.toLocaleString('en-IN')}` : 'Under Review'}
                </p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-2">

              <button onClick={() => setOfferOpen(true)} className="py-2.5 rounded-xl border border-gold-500 text-xs font-bold text-gold-600 dark:text-gold-400 hover:bg-gold-500 hover:text-white transition-colors flex items-center justify-center gap-1">
                <Tag size={14} /> Send Offer
              </button>
              <button onClick={() => setEditOpen(true)} className="py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-1">
                <Edit size={14} /> Edit Artwork Form
              </button>
              <button onClick={() => setStatusOpen(true)} className="py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-1">
                <RefreshCw size={14} /> Update Status
              </button>
              <button onClick={() => setCurrentTab('artwork-review')} className="py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-1">
                <Award size={14} /> Review Breakdown
              </button>
              <button onClick={() => setApproveOpen(true)} className="py-2.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium flex items-center justify-center gap-1">
                <CheckCircle2 size={14} /> Approve Acquisition
              </button>
            </div>
          </div>
        </div>
      </div>

      <ApproveArtworkModal isOpen={approveOpen} onClose={() => setApproveOpen(false)} artwork={selectedArtwork} onApprove={() => {}} />
      <AssignReviewerModal isOpen={assignOpen} onClose={() => setAssignOpen(false)} artwork={selectedArtwork} onAssign={handleAssignReviewer} isAssigning={isAssigning} />
      <CreateOfferModal isOpen={offerOpen} onClose={() => setOfferOpen(false)} artwork={selectedArtwork} onCreateOffer={() => {}} />
      <ArtworkFormModal 
        isOpen={editOpen} 
        onClose={() => setEditOpen(false)} 
        artwork={selectedArtwork} 
        onSave={async (updated) => {
          try {
            const { updateArtworkApi } = await import('../services/api');
            const res = await updateArtworkApi(selectedArtwork.id, updated);
            if (res.success) {
              toast.success('Artwork updated successfully.');
              setSelectedArtwork({ ...selectedArtwork, ...updated });
              setEditOpen(false);
            } else {
              toast.error(res.message || 'Failed to update artwork');
            }
          } catch (error) {
            toast.error('Server error during update');
          }
        }} 
      />
      <ArtworkStatusModal isOpen={statusOpen} onClose={() => setStatusOpen(false)} artwork={selectedArtwork} onUpdateStatus={(st) => setSelectedArtwork({ ...selectedArtwork, status: st as any })} />
    </div>
  );
};

export const ArtworkReviewPage: React.FC<ArtworkPagesProps> = ({ selectedArtwork, setCurrentTab }) => {
  const review = MOCK_REVIEWS[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Curator Score Evaluation</h1>
          <p className="text-xs text-neutral-500">For artwork: {selectedArtwork.title}</p>
        </div>

        <button onClick={() => setCurrentTab('artwork-details')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Artwork Dossier
        </button>
      </div>

      {/* Score Grid Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Quality', score: review.qualityScore },
          { label: 'Authenticity', score: review.authenticityScore },
          { label: 'Craftsmanship', score: review.craftsmanshipScore },
          { label: 'Creativity', score: review.creativityScore },
          { label: 'Condition', score: review.conditionScore },
        ].map((item, i) => (
          <div key={i} className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 text-center">
            <p className="text-[11px] font-bold text-neutral-400 uppercase">{item.label}</p>
            <p className="text-2xl font-bold font-mono text-gold-600 dark:text-gold-400 mt-1">{item.score}/10</p>
          </div>
        ))}
      </div>

      {/* Valuation Engine Matrix */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Valuation & AI Estimate Matrix</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500 font-semibold">Artist Expected Price</p>
            <p className="text-xl font-bold font-mono text-neutral-900 dark:text-white mt-1">₹{selectedArtwork.expectedPrice.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30">
            <p className="text-xs text-gold-600 font-bold">Senior Curator Valuation</p>
            <p className="text-xl font-bold font-mono text-gold-600 mt-1">₹{review.recommendedPrice.toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500 font-semibold">AI Estimated Price</p>
            <p className="text-xl font-bold font-mono text-emerald-600 mt-1">₹{review.aiEstimatedPrice.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <h4 className="text-xs font-bold text-neutral-900 dark:text-white mb-1">Curator Notes & Physical Verification Findings</h4>
          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed bg-neutral-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-neutral-200/50">
            {review.comments}
          </p>
        </div>
      </div>
    </div>
  );
};
