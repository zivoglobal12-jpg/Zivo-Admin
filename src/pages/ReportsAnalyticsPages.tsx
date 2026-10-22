import React from 'react';
import { NavigationTab } from '../types';
import { 
  FileText, 
  Download, 
  BarChart3, 
  Users, 
  Palette, 
  ShoppingBag, 
  CreditCard, 
  Package, 
  TrendingUp, 
  Award,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { toast } from 'sonner';
import { createTaxDocumentApi, fetchAdminTaxDocumentsApi, deleteTaxDocumentApi, fetchSellersApi } from '../services/api';

interface ReportsAnalyticsPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
}

const MONTHLY_ANALYTICS = [
  { month: 'Jan', sellers: 12, artworks: 18, purchases: 12, value: 1450000 },
  { month: 'Feb', sellers: 18, artworks: 24, purchases: 16, value: 1980000 },
  { month: 'Mar', sellers: 27, artworks: 32, purchases: 22, value: 2450000 },
  { month: 'Apr', sellers: 35, artworks: 45, purchases: 28, value: 3200000 },
  { month: 'May', sellers: 42, artworks: 58, purchases: 38, value: 4100000 },
  { month: 'Jun', sellers: 50, artworks: 100, purchases: 48, value: 4850000 },
];

export const ReportsDashboardPage: React.FC<ReportsAnalyticsPagesProps> = () => {
  const [reportType, setReportType] = React.useState('Sales Report');
  const [dateRange, setDateRange] = React.useState('2026-08-01 to 2026-08-31');
  const [category, setCategory] = React.useState('ALL');
  const [artist, setArtist] = React.useState('ALL');
  const [status, setStatus] = React.useState('ALL');
  const [priceMin, setPriceMin] = React.useState<number | ''>('');
  const [priceMax, setPriceMax] = React.useState<number | ''>('');

  // Tax & Escrow PDF creation state
  const [taxDocs, setTaxDocs] = React.useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [sellersList, setSellersList] = React.useState<any[]>([]);
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('Tax Payout Statement');
  const [selectedSeller, setSelectedSeller] = React.useState('ALL');
  const [pdfFile, setPdfFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const loadTaxDocs = async () => {
    try {
      const res = await fetchAdminTaxDocumentsApi();
      if (res && res.success && Array.isArray(res.data)) {
        setTaxDocs(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch tax docs', e);
    }
  };

  const loadSellers = async () => {
    try {
      const res = await fetchSellersApi();
      if (res && res.success && Array.isArray(res.data)) {
        setSellersList(res.data);
      }
    } catch (e) {
      console.error('Failed to load sellers', e);
    }
  };

  React.useEffect(() => {
    loadTaxDocs();
    loadSellers();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPdfFile(e.target.files[0]);
    }
  };

  const handleCreateTaxPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Document title is required');
      return;
    }
    if (!pdfFile) {
      toast.error('Please upload a PDF file');
      return;
    }

    try {
      setSubmitting(true);
      const reader = new FileReader();
      reader.readAsDataURL(pdfFile);
      reader.onload = async () => {
        const base64Url = reader.result as string;
        const fileSizeMb = (pdfFile.size / (1024 * 1024)).toFixed(1) + ' MB';

        const res = await createTaxDocumentApi({
          title: newTitle.trim(),
          pdfUrl: base64Url,
          fileSize: fileSizeMb,
          category: newCategory,
          sellerId: selectedSeller === 'ALL' ? null : selectedSeller
        });

        if (res && res.success) {
          toast.success('Tax & Escrow PDF created successfully! Sellers can now view and download it.');
          setShowCreateModal(false);
          setNewTitle('');
          setPdfFile(null);
          loadTaxDocs();
        } else {
          toast.error(res?.message || 'Failed to create Tax PDF');
        }
        setSubmitting(false);
      };
    } catch (err: any) {
      toast.error(err.message || 'Error uploading PDF');
      setSubmitting(false);
    }
  };

  const handleDeleteTaxDoc = async (id: string) => {
    try {
      const res = await deleteTaxDocumentApi(id);
      if (res && res.success) {
        toast.success('Tax document deleted');
        loadTaxDocs();
      }
    } catch (e) {
      toast.error('Failed to delete document');
    }
  };

  const reports = [
    { title: 'Seller Performance Report', desc: 'Detailed breakdown of artist sales, ratings, and payout settlements', icon: Users, format: 'PDF & CSV' },
    { title: 'Artwork Acquisition Catalog', desc: 'Complete master catalog of physical artwork submissions and valuations', icon: Palette, format: 'Excel' },
    { title: 'Curator Evaluation Audit', desc: 'Reviewer approval rates, score distributions, and turnaround times', icon: Award, format: 'PDF' },
    { title: 'Purchase Capital Disbursement', desc: 'Settled acquisition amounts and financial disbursement ledger', icon: ShoppingBag, format: 'CSV' },
    { title: 'Bank Payment Settlement Log', desc: 'NEFT/RTGS and UPI reference transactions report', icon: CreditCard, format: 'Excel' },
    { title: 'Vault Inventory & SKU Register', desc: 'Shelf codes, current market valuations, and storage condition report', icon: Package, format: 'PDF & CSV' },
  ];

  const handleGenerate = () => {
    toast.success(`Generated ${reportType}!`, {
      description: `Filters: Category (${category}), Status (${status}), Date (${dateRange})`
    });
  };

  const handleExport = (format: 'CSV' | 'PDF') => {
    toast.success(`Exported ${reportType} as ${format}`);
  };

  const handleReset = () => {
    setCategory('ALL');
    setArtist('ALL');
    setStatus('ALL');
    setPriceMin('');
    setPriceMax('');
    toast.info('Filters reset to default');
  };

  const handleDownload = (t: string) => {
    toast.success(`Generated and downloaded ${t}!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Executive Reports & Tax Center</h1>
          <p className="text-xs text-neutral-500">Generate reports and create official Tax & Escrow PDFs for sellers.</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <FileText size={16} /> Create Tax & Escrow PDF
        </button>
      </div>

      {/* ADMIN TAX & ESCROW PUBLISHED DOCUMENTS LEDGER */}
      <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2 font-serif">
            <FileText size={18} className="text-gold-500" /> Seller Tax & Escrow PDF Statements ({taxDocs.length})
          </h3>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">LIVE SELLER ACCESS</span>
        </div>

        {taxDocs.length === 0 ? (
          <p className="text-xs text-neutral-400 py-3 text-center">No Tax & Escrow PDFs created yet. Click "Create Tax & Escrow PDF" to issue a statement to sellers.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {taxDocs.map((doc: any) => (
              <div key={doc.id || doc._id} className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/60 border border-neutral-200 dark:border-zinc-700/60 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-gold-500 uppercase">{doc.category || 'Tax Statement'}</span>
                    <button onClick={() => handleDeleteTaxDoc(doc.id || doc._id)} className="text-red-400 hover:text-red-500 p-1">
                      <Calendar size={14} className="rotate-45" />
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900 dark:text-white mt-1">{doc.title}</h4>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Target: {doc.sellerId ? (doc.sellerId.name || doc.sellerId.email) : 'All Active Sellers'} • {doc.fileSize || 'PDF'}
                  </p>
                </div>
                <div className="pt-2 border-t border-neutral-200 dark:border-zinc-700 flex items-center justify-between text-xs text-neutral-400">
                  <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                  <a href={doc.pdfUrl} download={`${doc.title}.pdf`} className="text-gold-500 font-bold hover:underline flex items-center gap-1">
                    <Download size={12} /> View PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE TAX PDF MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">Create Seller Tax & Escrow PDF</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-neutral-400 hover:text-neutral-600 font-bold text-sm">✕</button>
            </div>

            <form onSubmit={handleCreateTaxPdf} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-300 font-semibold mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2025 Form 1099-K Payout Statement"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-medium text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-300 font-semibold mb-1">Document Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-medium text-neutral-900 dark:text-white focus:outline-none"
                >
                  <option value="Tax Payout Statement">Tax Payout Statement (1099-K)</option>
                  <option value="Sales Tax Audit Log">Sales Tax Audit Log</option>
                  <option value="Escrow Duty Exemption Certificate">Escrow Duty Exemption Certificate</option>
                  <option value="Annual Payout Summary">Annual Payout Summary</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-300 font-semibold mb-1">Target Seller</label>
                <select
                  value={selectedSeller}
                  onChange={(e) => setSelectedSeller(e.target.value)}
                  className="w-full p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-medium text-neutral-900 dark:text-white focus:outline-none"
                >
                  <option value="ALL">All Sellers (Global Distribution)</option>
                  {sellersList.map((s: any) => (
                    <option key={s.id || s._id} value={s.id || s._id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-300 font-semibold mb-1">Upload PDF File *</label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  onChange={handleFileUpload}
                  className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-700 dark:text-neutral-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gold-500 file:text-white hover:file:opacity-90 cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-neutral-100 dark:border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-400 font-semibold hover:bg-neutral-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl gold-gradient-bg text-white font-bold shadow-premium disabled:opacity-50"
                >
                  {submitting ? 'Creating & Publishing...' : 'Publish Tax PDF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Filter & Generator Form */}
      <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <FileText size={18} className="text-gold-500" /> Interactive Report Filter & Export Generator
          </h3>
          <div className="flex items-center gap-2">
            <button onClick={handleReset} className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
              Reset Filters
            </button>
            <button onClick={() => handleExport('CSV')} className="px-3 py-1.5 rounded-xl border border-gold-500 text-gold-600 dark:text-gold-400 font-bold text-xs hover:bg-gold-500 hover:text-white transition-colors">
              Export CSV
            </button>
            <button onClick={() => handleExport('PDF')} className="px-4 py-1.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium">
              Export PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Target Report Module</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="Sales Report">Sales Report</option>
              <option value="Artwork Report">Artwork Report</option>
              <option value="Inventory Report">Inventory Report</option>
              <option value="Payment Report">Payment Report</option>
              <option value="Seller Report">Seller Report</option>
              <option value="Logistics Report">Logistics Report</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Category Filter</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="Miniature Painting">Miniature Painting</option>
              <option value="Tanjore Art">Tanjore Art</option>
              <option value="Pichwai">Pichwai</option>
              <option value="Madhubani">Madhubani</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Artist / Seller</label>
            <select
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Artists</option>
              <option value="Meera Sharma">Meera Sharma</option>
              <option value="Rajesh Verma">Rajesh Verma</option>
              <option value="Ananya Roy">Ananya Roy</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="purchased">Purchased</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Min Price (₹)</label>
            <input
              type="number"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value ? Number(e.target.value) : '')}
              placeholder="0"
              className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 font-semibold text-neutral-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Action</label>
            <button
              onClick={handleGenerate}
              className="w-full py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-1"
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r, i) => {
          const Icon = r.icon;

          return (
            <div key={i} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl gold-gradient-bg text-white flex items-center justify-center shadow-premium">
                  <Icon size={24} />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">{r.title}</h3>
                <p className="text-xs text-neutral-500">{r.desc}</p>
              </div>

              <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-[10px] font-bold text-gold-600 bg-gold-500/10 px-2.5 py-0.5 rounded-full">{r.format}</span>
                <button
                  onClick={() => handleDownload(r.title)}
                  className="px-3.5 py-2 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium flex items-center gap-1.5"
                >
                  <Download size={14} /> Download Report
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AnalyticsDashboardPage: React.FC<ReportsAnalyticsPagesProps> = ({ setCurrentTab }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Platform Analytics Hub</h1>
          <p className="text-xs text-neutral-500">Comprehensive trend charts for seller growth, artwork cataloging, and acquisition capital.</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentTab('seller-analytics')} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500">
            Seller Analytics
          </button>
          <button onClick={() => setCurrentTab('reviewer-analytics')} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500">
            Reviewer Analytics
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Artist Onboarding Growth</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: '1px solid #1E293B', color: '#FFF' }} />
                <Area type="monotone" dataKey="sellers" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.2} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Artwork Volume Submissions</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: '1px solid #1E293B', color: '#FFF' }} />
                <Bar dataKey="artworks" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SellerAnalyticsPage: React.FC<ReportsAnalyticsPagesProps> = ({ setCurrentTab }) => {
  return <AnalyticsDashboardPage setCurrentTab={setCurrentTab} />;
};

export const ReviewerAnalyticsPage: React.FC<ReportsAnalyticsPagesProps> = ({ setCurrentTab }) => {
  return <AnalyticsDashboardPage setCurrentTab={setCurrentTab} />;
};
