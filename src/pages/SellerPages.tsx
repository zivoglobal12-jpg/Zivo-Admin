import React, { useState } from 'react';
import { NavigationTab, Seller } from '../types';
import { MOCK_SELLERS, MOCK_ARTWORKS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { EmptyState } from '../components/common/EmptyState';
import { SuspendSellerModal } from '../components/modals/ActionModals';
import { 
  Users, 
  CheckCircle2, 
  MapPin, 
  Palette, 
  DollarSign, 
  Star, 
  FileText, 
  ShieldCheck, 
  Eye, 
  Ban, 
  Mail, 
  Phone,
  Calendar,
  ExternalLink,
  Award,
  Trash2,
  UserCheck
} from 'lucide-react';
import { toast } from 'sonner';

import { ConfirmationModal } from '../components/forms/FormComponents';
import { fetchSellersApi, fetchSellerByIdApi, deleteSellerApi, updateSellerKYCApi, updateSellerApi, sendAadhaarOTPApi, verifyAadhaarOTPApi } from '../services/api';

interface SellerPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedSeller: Seller;
  setSelectedSeller: (seller: Seller) => void;
}

export const SellersPage: React.FC<SellerPagesProps> = ({ setCurrentTab, setSelectedSeller }) => {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});

  const [suspendModalSeller, setSuspendModalSeller] = useState<Seller | null>(null);
  const [deletingSeller, setDeletingSeller] = useState<Seller | null>(null);

  React.useEffect(() => {
    const params = {
      page: currentPage,
      limit: 10,
      search: searchTerm,
      ...filters
    };
    setIsLoading(true);
    fetchSellersApi(params)
      .then(res => {
        if (res.success) {
          setSellers(res.data);
          if (res.pagination) setTotalCount(res.pagination.total);
        }
      })
      .finally(() => setIsLoading(false));
  }, [currentPage, searchTerm, filters]);

  const handleExport = async () => {
    toast.loading('Preparing CSV export...', { id: 'csv-export' });
    try {
      const params = { search: searchTerm, ...filters, exportAll: 'true' };
      const res = await fetchSellersApi(params);
      if (res.success && res.data.length > 0) {
        const csvRows = [];
        const headers = columns.map(c => c.header).join(',');
        csvRows.push(headers);
        res.data.forEach((item: any) => {
          const row = columns.map(c => {
             if (c.sortValue) return `"${String(c.sortValue(item)).replace(/"/g, '""')}"`;
             return `"${item.id}"`;
          });
          csvRows.push(row.join(','));
        });
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sellers_export.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Export completed!', { id: 'csv-export' });
      } else {
        toast.error('No data to export', { id: 'csv-export' });
      }
    } catch (e) {
      toast.error('Export failed', { id: 'csv-export' });
    }
  };

  const columns: Column<Seller>[] = [
    {
      key: 'name',
      header: 'Artist / Seller',
      sortable: true,
      sortValue: (s) => s.name,
      accessor: (s) => (
        <div className="flex items-center gap-3">
          <SafeImage src={s.avatar} alt={s.name} fallbackType="avatar" className="w-9 h-9 rounded-full object-cover border border-gold-500/50" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white flex items-center gap-1">
              {s.name}
              {s.kycStatus === 'verified' && <CheckCircle2 size={12} className="text-emerald-500" />}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      sortable: true,
      sortValue: (s) => s.location,
      filterValues: ['Jaipur', 'Udaipur', 'Varanasi', 'Mumbai', 'Kolkata', 'New Delhi'],
      filterFn: (s, val) => s.location === val,
      accessor: (s) => (
        <span className="flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
          <MapPin size={12} className="text-gold-500" /> {s.location}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      sortValue: (s) => s.category,
      accessor: (s) => <span className="font-semibold text-gold-600 dark:text-gold-400">{s.category}</span>,
    },
    {
      key: 'artworkCount',
      header: 'Catalog',
      sortable: true,
      sortValue: (s) => s.artworkCount,
      accessor: (s) => <span className="font-mono">{s.artworkCount} Items</span>,
    },
    {
      key: 'soldCount',
      header: 'Sold',
      sortable: true,
      sortValue: (s) => s.soldCount,
      accessor: (s) => <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{s.soldCount} Sold</span>,
    },
    {
      key: 'earnings',
      header: 'Total Earnings',
      sortable: true,
      sortValue: (s) => s.earnings,
      accessor: (s) => <span className="font-mono font-bold">₹{s.earnings.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'rating',
      header: 'Rating',
      sortable: true,
      sortValue: (s) => s.rating,
      accessor: (s) => (
        <span className="flex items-center gap-1 font-bold text-amber-500">
          <Star size={12} fill="currentColor" /> {s.rating}
        </span>
      ),
    },
    {
      key: 'kycStatus',
      header: 'KYC Verification',
      filterValues: ['verified', 'pending', 'action_required'],
      filterFn: (s, val) => s.kycStatus === val,
      accessor: (s) => <StatusBadge status={s.kycStatus} />,
    },
    {
      key: 'status',
      header: 'Account Status',
      filterValues: ['active', 'suspended'],
      filterFn: (s, val) => s.status === val,
      accessor: (s) => <StatusBadge status={s.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Artist & Seller Management</h1>
          <p className="text-xs text-neutral-500">Directory of 50 physical art studios and traditional Indian master artisans.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTab('seller-verification')}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            <ShieldCheck size={16} /> KYC Verification
          </button>
        </div>
      </div>

      <DataTable
        data={sellers}
        columns={columns}
        isLoading={isLoading && !sellers.length}
        serverSide={true}
        totalCount={totalCount}
        pageSize={10}
        onSearchChange={(term) => { setSearchTerm(term); setCurrentPage(1); }}
        onFilterChange={(newFilters) => { setFilters(newFilters); setCurrentPage(1); }}
        onPageChange={(page) => setCurrentPage(page)}
        onExport={handleExport}
        searchPlaceholder="Search artists, emails, phones..."
        title="Verified Physical Art Sellers Directory"
        description="Click the eye icon on any row to open full artist portfolio, sales history, and verification docs"
        actions={(s) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedSeller(s);
                setCurrentTab('seller-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Dossier"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setSuspendModalSeller(s)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Suspend/Ban Account"
            >
              <Ban size={14} />
            </button>
            <button
              onClick={() => setDeletingSeller(s)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Seller"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Users}
            title="No sellers found"
            description="Sellers must register through the mobile application."
            actionLabel="Refresh List"
            onAction={() => {
              fetchSellersApi().then(res => {
                if (res.success) setSellers(res.data);
              });
            }}
          />
        }
      />

      {suspendModalSeller && (
        <SuspendSellerModal
          isOpen={!!suspendModalSeller}
          onClose={() => setSuspendModalSeller(null)}
          seller={suspendModalSeller}
          onSuspend={async () => {
            if (!suspendModalSeller) return;
            const targetId = suspendModalSeller.id || (suspendModalSeller as any)._id;
            try {
              const res = await updateSellerApi(targetId, { status: 'suspended' });
              if (res.success) {
                setSellers(sellers.map(s => (s.id || (s as any)._id) === targetId ? res.data : s));
                setSuspendModalSeller(null);
                toast.warning(`Seller ${suspendModalSeller.name} has been suspended.`);
              } else {
                toast.error(res.message || 'Failed to suspend seller.');
              }
            } catch (err: any) {
              toast.error(`Network error: ${err.message}`);
            }
          }}
        />
      )}

      {/* Delete Seller Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingSeller}
        onClose={() => setDeletingSeller(null)}
        title="Delete Seller?"
        message={`Are you sure you want to delete ${deletingSeller?.name || 'this seller'}?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={async () => {
          if (!deletingSeller) return;
          const res = await deleteSellerApi(deletingSeller.id);
          if (res.success) {
            setSellers(sellers.filter(s => s.id !== deletingSeller.id));
            setDeletingSeller(null);
            toast.success('Seller deleted successfully.');
          } else {
            toast.error('Failed to delete seller');
          }
        }}
      />
    </div>
  );
};

export const SellerDetailsPage: React.FC<SellerPagesProps> = ({ selectedSeller, setSelectedSeller }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'artwork' | 'reviews' | 'payments' | 'activity'>('overview');
  const artistArtworks = MOCK_ARTWORKS.filter(a => a.artistId === selectedSeller.id || a.artistName === selectedSeller.name);

  React.useEffect(() => {
    if (selectedSeller && selectedSeller.id && !selectedSeller.email) {
      // Fetch full details if it looks like we only have basic info
      fetchSellerByIdApi(selectedSeller.id).then(res => {
        if (res.success && res.data) {
           const fullData = res.data;
           setSelectedSeller({
             ...selectedSeller,
             email: fullData.email,
             phone: fullData.phone || '',
             location: fullData.location || '',
             city: fullData.city || '',
             state: fullData.state || '',
             category: fullData.category || 'Independent Artist',
             kycStatus: fullData.kycStatus || 'pending',
             status: fullData.status || 'active',
             joinedDate: fullData.joinedDate ? fullData.joinedDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
             bio: fullData.bio || '',
             documents: {
               idProof: fullData.documents?.idProof || { name: '', url: '', status: 'pending', aadhaarNumber: '' },
               artCertificate: fullData.documents?.artCertificate || { name: '', url: '', status: 'pending' },
               bankDetails: fullData.documents?.bankDetails || { bankName: '', accountName: '', accountNo: '', ifsc: '', status: 'pending' }
             }
           });
        }
      });
    }
  }, [selectedSeller.id]);

  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <SafeImage
              src={selectedSeller.avatar}
              alt={selectedSeller.name}
              fallbackType="avatar"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-gold-500 shadow-premium"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{selectedSeller.name}</h1>
                <StatusBadge status={selectedSeller.kycStatus} />
                <StatusBadge status={selectedSeller.status} />
              </div>
              <p className="text-xs text-neutral-500 mt-1 flex items-center gap-3">
                <span className="flex items-center gap-1"><MapPin size={12} className="text-gold-500" /> {selectedSeller.location}</span>
                <span className="flex items-center gap-1"><Palette size={12} className="text-gold-500" /> {selectedSeller.category}</span>
                <span className="flex items-center gap-1"><Calendar size={12} className="text-gold-500" /> Joined {selectedSeller.joinedDate}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a href={`mailto:${selectedSeller.email}`} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-2 hover:border-gold-500">
              <Mail size={14} /> Email Artist
            </a>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Total Catalog</p>
            <p className="text-xl font-bold text-neutral-900 dark:text-white font-mono mt-0.5">{selectedSeller.artworkCount} Items</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Artworks Sold</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">{selectedSeller.soldCount} Sold</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Total Earnings</p>
            <p className="text-xl font-bold text-gold-600 dark:text-gold-400 font-mono mt-0.5">₹{selectedSeller.earnings.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-[10px] font-bold text-neutral-400 uppercase">Artisan Rating</p>
            <p className="text-xl font-bold text-amber-500 flex items-center gap-1 font-mono mt-0.5"><Star size={16} fill="currentColor" /> {selectedSeller.rating}/5.0</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-zinc-800 pb-2">
        {(['overview', 'artwork', 'reviews', 'payments', 'activity'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
              activeTab === tab
                ? 'gold-gradient-bg text-white shadow-premium'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 space-y-2">
            <h4 className="text-xs font-bold text-neutral-900 dark:text-white uppercase font-serif">Artisan Bio</h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">{selectedSeller.bio || 'No bio provided by the artisan.'}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 space-y-2">
            <h4 className="text-xs font-bold text-neutral-900 dark:text-white uppercase font-serif">Contact & Verification</h4>
            <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold">Email:</span> {selectedSeller.email}</p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold">Phone:</span> {selectedSeller.phone}</p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold">City:</span> {selectedSeller.city || 'N/A'}</p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold">State:</span> {selectedSeller.state || 'N/A'}</p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold">Aadhaar:</span> {selectedSeller.documents?.idProof?.aadhaarNumber || 'Not provided'} <StatusBadge status={selectedSeller.documents?.idProof?.status || 'pending'} size="sm" /></p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 space-y-2 md:col-span-2">
            <h4 className="text-xs font-bold text-neutral-900 dark:text-white uppercase font-serif flex items-center gap-2">
              Bank Account Details <StatusBadge status={selectedSeller.documents?.bankDetails?.status || 'pending'} size="sm" />
            </h4>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold text-neutral-900 dark:text-white">Bank:</span> {selectedSeller.documents?.bankDetails?.bankName || 'N/A'}</p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold text-neutral-900 dark:text-white">Account Name:</span> {selectedSeller.documents?.bankDetails?.accountName || 'N/A'}</p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold text-neutral-900 dark:text-white">Account No:</span> {selectedSeller.documents?.bankDetails?.accountNo || 'N/A'}</p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300"><span className="font-semibold text-neutral-900 dark:text-white">IFSC Code:</span> {selectedSeller.documents?.bankDetails?.ifsc || 'N/A'}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'artwork' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {artistArtworks.length > 0 ? (
            artistArtworks.map(a => (
              <div key={a.id} className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 flex items-center gap-3">
                <SafeImage src={a.imageUrl} alt={a.title} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
                <div>
                  <p className="text-xs font-bold text-neutral-900 dark:text-white">{a.title}</p>
                  <p className="text-[11px] text-gold-600 font-mono mt-0.5">₹{a.expectedPrice.toLocaleString('en-IN')}</p>
                  <StatusBadge status={a.status} size="sm" />
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-neutral-500 col-span-3">No artworks cataloged yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

export const SellerVerificationPage: React.FC<SellerPagesProps> = ({ setCurrentTab }) => {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [aadhaarModal, setAadhaarModal] = useState<{id: string, name: string} | null>(null);
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    fetchSellersApi().then(res => {
      if (res.success) setSellers(res.data);
    });
  }, []);

  const handleSendOTP = async () => {
    if (!aadhaarModal) return;
    if (aadhaarNumber.length !== 12) {
      toast.error('Please enter a valid 12-digit Aadhaar number');
      return;
    }
    setLoading(true);
    const res = await sendAadhaarOTPApi(aadhaarModal.id, aadhaarNumber);
    setLoading(false);
    if (res.success) {
      setOtpSent(true);
      toast.success(res.message);
    } else {
      toast.error(res.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    if (!aadhaarModal) return;
    setLoading(true);
    const res = await verifyAadhaarOTPApi(aadhaarModal.id, aadhaarNumber, otp);
    setLoading(false);
    if (res.success) {
      toast.success('Aadhaar verified successfully');
      setAadhaarModal(null);
      setOtpSent(false);
      setAadhaarNumber('');
      setOtp('');
      // refresh list
      fetchSellersApi().then(res => {
        if (res.success) setSellers(res.data);
      });
    } else {
      toast.error(res.message || 'Failed to verify OTP');
    }
  };

  const pendingSellers = sellers.filter(s => s.kycStatus === 'pending' || s.kycStatus === 'action_required').slice(0, 3);

  const handleAction = async (id: string, name: string, status: string) => {
    await updateSellerKYCApi(id, 'idProof', status);
    await updateSellerKYCApi(id, 'artCertificate', status);
    await updateSellerKYCApi(id, 'bankDetails', status);
    
    toast.success(`KYC ${status} for artist ${name}!`);
    fetchSellersApi().then(res => {
      if (res.success) setSellers(res.data);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Seller KYC Verification Queue</h1>
        <p className="text-xs text-neutral-500">Review artisan identity proof, traditional craftsmanship certificates, and bank IFSC details.</p>
      </div>

      <div className="space-y-6">
        {pendingSellers.length > 0 ? (
          pendingSellers.map((seller) => (
            <div key={seller.id} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-zinc-800">
              <div className="flex items-center gap-4">
                <SafeImage src={seller.avatar} alt={seller.name} fallbackType="avatar" className="w-12 h-12 rounded-full object-cover border-2 border-gold-500" />
                <div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">{seller.name}</h3>
                  <p className="text-xs text-neutral-500">{seller.location} • {seller.category} Master</p>
                </div>
              </div>
              <StatusBadge status={seller.kycStatus} size="md" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                  <span>1. Aadhaar ID Proof</span>
                  {seller.documents.idProof.status === 'approved' ? (
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  ) : (
                    <span className="text-amber-500 flex items-center gap-1"><ShieldCheck size={14} /> Pending</span>
                  )}
                </div>
                <p className="text-xs font-mono text-neutral-500">{seller.documents.idProof.aadhaarNumber ? `XXXX-XXXX-${seller.documents.idProof.aadhaarNumber.slice(-4)}` : seller.documents.idProof.name}</p>
                {seller.documents.idProof.status !== 'approved' ? (
                  <button 
                    onClick={() => setAadhaarModal({ id: seller.id, name: seller.name })}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-gold-500/10 text-gold-600 font-bold text-[11px] hover:bg-gold-500 hover:text-white transition-colors"
                  >
                    Verify via Aadhaar
                  </button>
                ) : (
                  <button className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 size={12} /> Verified Document
                  </button>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                  <span>2. Heritage Artisan Cert</span>
                  <Award size={16} className="text-gold-500" />
                </div>
                <p className="text-xs font-mono text-neutral-500">{seller.documents.artCertificate.name}</p>
                <button className="text-[11px] font-semibold text-gold-600 hover:underline flex items-center gap-1">
                  <ExternalLink size={12} /> Inspect Document PDF
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-900 dark:text-white">
                  <span>3. Bank Settlement Info</span>
                  <DollarSign size={16} className="text-emerald-500" />
                </div>
                <p className="text-xs font-mono text-neutral-500">{seller.documents.bankDetails.bankName || seller.documents.bankDetails.accountName} ({seller.documents.bankDetails.accountNo})</p>
                <p className="text-[10px] text-neutral-400">IFSC: {seller.documents.bankDetails.ifsc}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => handleAction(seller.id, seller.name, 'rejected')}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500"
              >
                Request Changes
              </button>
              <button
                onClick={() => handleAction(seller.id, seller.name, 'rejected')}
                className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-600 text-xs font-semibold hover:bg-rose-500 hover:text-white"
              >
                Reject KYC
              </button>
              <button
                onClick={() => handleAction(seller.id, seller.name, 'approved')}
                className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
              >
                Approve & Activate Account
              </button>
            </div>
          </div>
        ))) : (
          <EmptyState 
            title="Verification Queue Empty" 
            description="There are currently no artisans awaiting KYC verification. Data is not available." 
            icon={UserCheck}
          />
        )}
      </div>

      {/* Aadhaar Verification Modal */}
      {aadhaarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-md p-6 shadow-premium border border-neutral-200 dark:border-zinc-800">
            <h2 className="font-serif text-xl font-bold text-neutral-900 dark:text-white mb-2">Aadhaar eKYC Verification</h2>
            <p className="text-sm text-neutral-500 mb-6">Verify {aadhaarModal.name}'s identity via UIDAI OTP.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5">Aadhaar Number (12 Digits)</label>
                <input
                  type="text"
                  maxLength={12}
                  disabled={otpSent}
                  value={aadhaarNumber}
                  onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-800/50 text-neutral-900 dark:text-white outline-none focus:border-gold-500 disabled:opacity-50"
                  placeholder="Enter 12 digit number"
                />
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5">Enter OTP (Dummy: 123456)</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-800/50 text-neutral-900 dark:text-white outline-none focus:border-gold-500"
                    placeholder="Enter 6 digit OTP"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={() => { setAadhaarModal(null); setOtpSent(false); setAadhaarNumber(''); setOtp(''); }}
                className="px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-zinc-800 text-sm font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Cancel
              </button>
              
              {!otpSent ? (
                <button
                  onClick={handleSendOTP}
                  disabled={loading || aadhaarNumber.length !== 12}
                  className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white text-sm font-semibold shadow-premium disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              ) : (
                <button
                  onClick={handleVerifyOTP}
                  disabled={loading || otp.length !== 6}
                  className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white text-sm font-semibold shadow-premium disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
