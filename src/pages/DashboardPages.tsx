import React from 'react';
import { toast } from 'sonner';
import { NavigationTab, Artwork } from '../types';
import { 
  MOCK_ARTWORKS, 
  MOCK_SELLERS, 
  MOCK_REVIEWS, 
  MOCK_NEGOTIATIONS, 
  MOCK_PURCHASES,
  MOCK_AUDIT_LOGS,
  MOCK_PICKUPS,
  MOCK_WAREHOUSES
} from '../mock/sellData';
import { StatsCard } from '../components/common/StatsCard';
import { ArtworkCard } from '../components/common/ArtworkCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { 
  Users, 
  Palette, 
  ClipboardCheck, 
  MessageSquare, 
  ShoppingBag, 
  DollarSign, 
  Activity, 
  Plus, 
  ArrowRight, 
  Truck, 
  Warehouse, 
  TrendingUp,
  FileCheck,
  Zap,
  Tag
} from 'lucide-react';
import { storageService } from '../services/storageService';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  LineChart, 
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardPageProps {
  setCurrentTab: (tab: NavigationTab) => void;
  onSelectArtwork: (art: Artwork) => void;
}

const SUBMISSION_DATA = [
  { month: 'Jan', submissions: 18, purchases: 12, value: 1450000 },
  { month: 'Feb', submissions: 24, purchases: 16, value: 1980000 },
  { month: 'Mar', submissions: 32, purchases: 22, value: 2450000 },
  { month: 'Apr', submissions: 45, purchases: 28, value: 3200000 },
  { month: 'May', submissions: 58, purchases: 38, value: 4100000 },
  { month: 'Jun', submissions: 72, purchases: 48, value: 4850000 },
];

const SELLER_GROWTH = [
  { month: 'Jan', sellers: 12 },
  { month: 'Feb', sellers: 18 },
  { month: 'Mar', sellers: 27 },
  { month: 'Apr', sellers: 35 },
  { month: 'May', sellers: 42 },
  { month: 'Jun', sellers: 50 },
];

const CATEGORY_DATA = [
  { name: 'Miniature Painting', value: 35, color: '#4F46E5' },
  { name: 'Tanjore Art', value: 25, color: '#818CF8' },
  { name: 'Pichwai', value: 20, color: '#4338CA' },
  { name: 'Sculptures', value: 12, color: '#7E6011' },
  { name: 'Madhubani', value: 8, color: '#604812' },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({ setCurrentTab, onSelectArtwork }) => {
  const sellers = storageService.getSellers();
  const artworks = storageService.getArtworks();
  const reviews = storageService.getReviews();
  const negotiations = storageService.getNegotiations();
  const purchases = storageService.getPurchases();
  const payments = storageService.getPayments();

  const totalPurchaseVal = purchases.reduce((acc, p) => acc + (p.amount || 0), 0);
  const recentArtworks = artworks.slice(0, 4);

  const [dateRange, setDateRange] = React.useState('This Month');
  const [salesFilter, setSalesFilter] = React.useState('ALL');
  const [categoryFilter, setCategoryFilter] = React.useState('ALL');
  const [statusFilter, setStatusFilter] = React.useState('ALL');

  const handleExportReport = (format: 'CSV' | 'PDF') => {
    toast.success(`Exporting Dashboard Report as ${format}...`, {
      description: `Applied filters: ${dateRange} | Category: ${categoryFilter} | Status: ${statusFilter}`
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl gold-gradient-bg text-white shadow-premium flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-white/20 text-white font-semibold text-[11px] uppercase tracking-wider">
            Super Admin Command Center
          </span>
          <h1 className="font-serif font-bold text-2xl md:text-3xl mt-2">SELL Art Acquisition Executive Overview</h1>
          <p className="text-xs text-white/80 mt-1 max-w-2xl">
            Real-time analytics for physical traditional artwork submissions, expert curator valuations, active negotiations, and warehouse acquisitions across India.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentTab('operations')}
            className="px-4 py-2.5 rounded-xl bg-white text-neutral-900 font-bold text-xs shadow-md hover:bg-neutral-100 transition-all flex items-center gap-2"
          >
            <Activity size={16} className="text-gold-600" />
            <span>Operations Center</span>
          </button>
        </div>
      </div>

      {/* Interactive Dashboard Filter & Export Control Form */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <Tag size={14} className="text-gold-500" /> Dashboard Analytics Filters
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExportReport('CSV')}
              className="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-neutral-50 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 text-xs font-semibold hover:border-gold-500 transition-colors"
            >
              Export CSV
            </button>
            <button
              onClick={() => handleExportReport('PDF')}
              className="px-3 py-1.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-sm hover:opacity-95 transition-all"
            >
              Export PDF Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="This Quarter">This Quarter</option>
              <option value="Year to Date (YTD)">Year to Date (YTD)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Sales Range</label>
            <select
              value={salesFilter}
              onChange={(e) => setSalesFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Volumes</option>
              <option value="UNDER_1L">Under ₹1,00,000</option>
              <option value="1L_5L">₹1,00,000 - ₹5,00,000</option>
              <option value="ABOVE_5L">Above ₹5,00,000</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Artwork Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="Miniature Painting">Miniature Painting</option>
              <option value="Tanjore Art">Tanjore Art</option>
              <option value="Pichwai">Pichwai</option>
              <option value="Madhubani">Madhubani</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-400 block mb-1">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="reviewing">Under Review</option>
              <option value="negotiation">In Negotiation</option>
              <option value="approved">Approved</option>
              <option value="purchased">Purchased</option>
            </select>
          </div>
        </div>
      </div>

      {/* 6 Key Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Sellers"
          value={String(sellers.length)}
          change="Registered"
          isPositive={true}
          icon={Users}
          subtitle="Verified master artisans"
          onClick={() => setCurrentTab('sellers')}
        />
        <StatsCard
          title="Total Artwork"
          value={String(artworks.length)}
          change="Cataloged"
          isPositive={true}
          icon={Palette}
          subtitle="Physical cataloged items"
          onClick={() => setCurrentTab('artwork-gallery')}
        />
        <StatsCard
          title="Pending Reviews"
          value={String(reviews.filter(r => r.status === 'pending' || r.status === 'in_review').length)}
          change="In Queue"
          isPositive={true}
          icon={ClipboardCheck}
          subtitle="Assigned to expert curators"
          onClick={() => setCurrentTab('reviews-dashboard')}
        />
        <StatsCard
          title="Active Negotiations"
          value={String(negotiations.length)}
          change="Active"
          isPositive={true}
          icon={MessageSquare}
          subtitle="Live artist price negotiations"
          onClick={() => setCurrentTab('negotiation-center')}
        />
        <StatsCard
          title="Purchased Artwork"
          value={String(purchases.length)}
          change="Vault Stocked"
          isPositive={true}
          icon={ShoppingBag}
          subtitle="Acquired into SELL vaults"
          onClick={() => setCurrentTab('purchases')}
        />
        <StatsCard
          title="Total Purchase Value"
          value={`₹${totalPurchaseVal.toLocaleString('en-IN')}`}
          change="Invested Capital"
          isPositive={true}
          icon={DollarSign}
          subtitle="Total capital invested in INR"
          onClick={() => setCurrentTab('pricing-dashboard')}
        />
      </div>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setCurrentTab('seller-verification')}
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:border-gold-500 transition-all flex items-center gap-3 text-left group"
        >
          <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 group-hover:bg-gold-500 group-hover:text-white transition-colors">
            <FileCheck size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">Review KYC</p>
            <p className="text-[10px] text-neutral-500">3 Pending Sellers</p>
          </div>
        </button>

        <button
          onClick={() => setCurrentTab('assign-reviewer')}
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:border-gold-500 transition-all flex items-center gap-3 text-left group"
        >
          <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 group-hover:bg-gold-500 group-hover:text-white transition-colors">
            <Zap size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">Assign Curator</p>
            <p className="text-[10px] text-neutral-500">Fast-track evaluation</p>
          </div>
        </button>

        <button
          onClick={() => setCurrentTab('create-offer')}
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:border-gold-500 transition-all flex items-center gap-3 text-left group"
        >
          <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 group-hover:bg-gold-500 group-hover:text-white transition-colors">
            <Tag size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">Create Offer</p>
            <p className="text-[10px] text-neutral-500">Send purchase terms</p>
          </div>
        </button>

        <button
          onClick={() => setCurrentTab('pickup-management')}
          className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:border-gold-500 transition-all flex items-center gap-3 text-left group"
        >
          <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 group-hover:bg-gold-500 group-hover:text-white transition-colors">
            <Truck size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-900 dark:text-white">Schedule Pickup</p>
            <p className="text-[10px] text-neutral-500">28 Active Logistics</p>
          </div>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submissions & Acquisitions Area Chart */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Artwork Submissions & Acquisitions</h3>
              <p className="text-xs text-neutral-500">Monthly breakdown of physical art submitted vs purchased</p>
            </div>
            <span className="text-xs font-bold text-gold-600 dark:text-gold-400 bg-gold-500/10 px-2.5 py-1 rounded-full">2026 YTD</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SUBMISSION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPur" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: '1px solid #1E293B', color: '#FFF' }} />
                <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSub)" />
                <Area type="monotone" dataKey="purchases" name="Acquired" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPur)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Purchase Value Growth Bar Chart */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Capital Acquisition Growth (INR)</h3>
              <p className="text-xs text-neutral-500">Cumulative physical purchase value spent per month</p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full">+35% MoM</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SUBMISSION_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} tickFormatter={(v) => `₹${v / 100000}L`} />
                <Tooltip 
                  formatter={(val: any) => [`₹${Number(val || 0).toLocaleString('en-IN')}`, 'Purchase Value']}
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: '1px solid #1E293B', color: '#FFF' }}
                />
                <Bar dataKey="value" fill="#4F46E5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Artworks & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Artwork Submissions Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Recently Submitted Masterworks</h3>
              <p className="text-xs text-neutral-500">Latest physical artwork items submitted by verified artists</p>
            </div>
            <button
              onClick={() => setCurrentTab('artwork-gallery')}
              className="text-xs font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1"
            >
              <span>View All 100</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recentArtworks.map(art => (
              <ArtworkCard key={art.id} artwork={art} onClick={onSelectArtwork} />
            ))}
          </div>
        </div>

        {/* Real-time Audit & Activity Log */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Recent Operations Activity</h3>
              <button onClick={() => setCurrentTab('audit-log')} className="text-xs font-bold text-gold-600 dark:text-gold-400 hover:underline">
                Audit Trail
              </button>
            </div>

            <div className="space-y-3">
              {MOCK_AUDIT_LOGS.slice(0, 5).map((log) => (
                <div key={log.id} className="p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 dark:border-zinc-700/50 flex items-start gap-3">
                  <SafeImage src={log.adminAvatar} alt={log.adminName} fallbackType="avatar" className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5 border border-gold-500/50" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">{log.adminName}</p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-0.5">{log.description}</p>
                    <span className="text-[10px] text-gold-600 dark:text-gold-400 font-semibold mt-1 block">{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 text-center">
            <button
              onClick={() => setCurrentTab('operations')}
              className="w-full py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-2"
            >
          <Activity size={14} /> Open Operations Command Center
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const OperationsDashboardPage: React.FC<DashboardPageProps> = ({ setCurrentTab, onSelectArtwork }) => {
  const artworks = storageService.getArtworks();
  const reviews = storageService.getReviews();
  const offers = storageService.getOffers();
  const negotiations = storageService.getNegotiations();
  const pickups = storageService.getLogistics();
  const inventory = storageService.getInventory();

  return (
    <div className="space-y-6">
      {/* Operations Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-gold-500/10 text-gold-600 dark:text-gold-400 font-bold text-xs">
            Real-time Command Hub
          </span>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white mt-1">Operations Control Center</h1>
          <p className="text-xs text-neutral-500">Live operational queues across submission, valuation, logistics pickup, and vault arrival.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTab('pickup-management')}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white text-xs font-semibold shadow-premium flex items-center gap-2"
          >
            <Truck size={14} /> Logistics Dashboard
          </button>
        </div>
      </div>

      {/* Operations Pipeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">1. New Submissions</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{artworks.filter(a => a.status === 'submitted').length}</h3>
          <span className="text-[10px] text-amber-600 font-semibold">Awaiting assignment</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">2. Under Review</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{reviews.filter(r => r.status === 'in_review').length}</h3>
          <span className="text-[10px] text-gold-600 font-semibold">Curators active</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">3. Pending Offers</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{offers.filter(o => o.status === 'pending').length}</h3>
          <span className="text-[10px] text-blue-600 font-semibold">Offers dispatched</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">4. Negotiations</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{negotiations.length}</h3>
          <span className="text-[10px] text-purple-600 font-semibold">Live artist chats</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">5. Pickup Requests</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{pickups.length}</h3>
          <span className="text-[10px] text-emerald-600 font-semibold">Drivers en route</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft">
          <p className="text-[11px] font-bold text-neutral-400 uppercase">6. Vault Arrivals</p>
          <h3 className="text-2xl font-bold text-neutral-900 dark:text-white font-mono mt-1">{inventory.length}</h3>
          <span className="text-[10px] text-teal-600 font-semibold">Vault barcode scan</span>
        </div>
      </div>

      {/* Operational Timelines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Studio Pickups Queue */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
              <Truck size={18} className="text-gold-500" /> Active Studio Pickups Timeline
            </h3>
            <button onClick={() => setCurrentTab('pickup-management')} className="text-xs font-bold text-gold-600 hover:underline">
              View All
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_PICKUPS.slice(0, 5).map((pkp) => (
              <div key={pkp.id} className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 dark:border-zinc-700/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SafeImage src={pkp.artworkImage} alt={pkp.artworkTitle} fallbackType="artwork" className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">{pkp.artworkTitle}</p>
                    <p className="text-[11px] text-neutral-500">{pkp.artistName} • Driver: {pkp.driverName}</p>
                  </div>
                </div>
                <StatusBadge status={pkp.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Warehouse Arrivals Feed */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
              <Warehouse size={18} className="text-gold-500" /> Incoming Warehouse Arrivals
            </h3>
            <button onClick={() => setCurrentTab('inventory')} className="text-xs font-bold text-gold-600 hover:underline">
              Inventory SKUs
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_WAREHOUSES.map((wh) => (
              <div key={wh.id} className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 dark:border-zinc-700/50 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-neutral-900 dark:text-white">{wh.name}</p>
                  <p className="text-[11px] text-neutral-500">{wh.location} • Manager: {wh.manager}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-gold-600 dark:text-gold-400">{wh.occupied}/{wh.capacity} Space</p>
                  <div className="w-24 h-1.5 rounded-full bg-neutral-200 dark:bg-zinc-700 mt-1 overflow-hidden">
                    <div className="h-full gold-gradient-bg" style={{ width: `${(wh.occupied / wh.capacity) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
