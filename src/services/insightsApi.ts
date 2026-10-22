import { request } from './api';

/** Read-only, real figures for Dashboard, Operations, Analytics, Audit Logs, Offers, Negotiations and Exhibitions. */

export interface AuditEntry {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  fromStatus: string;
  toStatus: string;
  actorType: 'admin' | 'delivery' | 'seller' | 'system';
  actorName: string;
  reason: string;
  meta: Record<string, any> | null;
  createdAt: string;
}

export interface DashboardData {
  stats: {
    sellers: number;
    sellersNewThisMonth: number;
    kycPending: number;
    reviewers: number;
    reviewersActive: number;
    buyers: number;
    artworksTotal: number;
    inReview: number;
    readyToBuy: number;
    purchasedNotLive: number;
    live: number;
    sold: number;
    rejected: number;
    ordersPaid: number;
    revenueUsd: number;
    openWithdrawals: number;
    openWithdrawalsInr: number;
    appealsPending: number;
    buyerOffersOpen: number;
    wallet: { locked: number; available: number; reserved: number; withdrawn: number };
  };
  rate: number | null;
  trend: { month: string; sellers: number; artworks: number; revenueUsd: number }[];
  pipeline: { stage: string; count: number }[];
  actions: { id: string; label: string; count: number; tab: string }[];
  recentArtworks: { id: string; title: string; imageUrl: string; status: string; stage: string; priceInr: number; seller: string; createdAt: string }[];
  recentActivity: AuditEntry[];
}

export interface OperationsData {
  stages: { stage: string; count: number }[];
  delivery: {
    byStatus: Record<string, number>;
    open: { id: string; taskNumber: string; status: string; artwork: { title: string; imageUrl: string } | null; seller: { name: string; city: string } | null; updatedAt: string }[];
  };
  inspections: Record<string, number>;
  unassigned: { id: string; title: string; imageUrl: string; createdAt: string; priceInr: number; seller: string; city: string }[];
  stuck: { id: string; title: string; imageUrl: string; status: string; updatedAt: string; reviewer: string; seller: string }[];
  warehouse: { id: string; title: string; imageUrl: string; detailingComplete: boolean; missing: number; priced: boolean; updatedAt: string }[];
  withdrawals: Record<string, { count: number; amountInr: number }>;
}

export interface AnalyticsData {
  months: number;
  rate: number | null;
  series: { month: string; sellers: number; reviewers: number; buyers: number; submitted: number; published: number; orders: number; revenueUsd: number; payoutsInr: number }[];
  totals: { sellers: number; buyers: number; submitted: number; published: number; orders: number; revenueUsd: number; payoutsInr: number };
  funnel: { step: string; count: number }[];
  pricing: { priced: number; avgAskingInr: number; avgAgreedInr: number; avgSellingInr: number; avgSellingUsd: number | null; marginInr: number; marginPercent: number };
  avgDaysToPublish: number | null;
  categories: { name: string; value: number }[];
  mediums: { name: string; value: number }[];
  sellerStates: { name: string; value: number }[];
  topArtists: { name: string; artworks: number; live: number; sold: number }[];
  reviewers: { name: string; total: number; approved: number; rejected: number; open: number; approvalRate: number }[];
  orderStatus: Record<string, number>;
  buyerOffers: Record<string, number>;
  mostViewed: { id: string; title: string; imageUrl: string; views: number }[];
}

export interface NegotiationStep {
  by: 'seller' | 'reviewer' | 'ai' | 'system';
  action: string;
  amount: number | null;
  note: string;
  at: string;
}

export type NegotiationOutcome = 'agreed' | 'rejected' | 'waiting_seller' | 'waiting_reviewer' | 'in_review';

export interface NegotiationRow {
  id: string;
  title: string;
  artistName: string;
  imageUrl: string;
  status: string;
  outcome: NegotiationOutcome;
  askingInr: number | null;
  lastOfferInr: number | null;
  agreedInr: number | null;
  counterCount: number;
  seller: { id: string; name: string; phone: string; city: string; state: string } | null;
  reviewer: { id: string; name: string } | null;
  steps: NegotiationStep[];
  recorded: boolean;
  updatedAt: string;
}

export interface CounterOfferRow {
  id: string;
  artworkId: string;
  title: string;
  artistName: string;
  imageUrl: string;
  artworkStatus: string;
  seller: NegotiationRow['seller'];
  reviewer: NegotiationRow['reviewer'];
  round: number;
  counterInr: number | null;
  previousOfferInr: number | null;
  note: string;
  at: string;
  result: 'open' | 'accepted' | 'rejected' | 'countered';
  reply: { by: string; action: string; amount: number | null; note: string; at: string } | null;
  recorded: boolean;
}

export interface LiveProduct {
  id: string;
  title: string;
  artistName: string;
  category: string;
  medium: string;
  dimensions: string;
  year: string;
  imageUrl: string;
  photos: number;
  videos: number;
  status: 'active' | 'reserved' | 'sold';
  priceInr: number;
  priceUsd: number | null;
  publishedAt: string | null;
  publishedBy: string;
  detailed: boolean;
  views: number;
  seller: NegotiationRow['seller'];
}

type Paged = { pagination?: { page: number; limit: number; total: number; totalPages: number } };

export const fetchDashboardApi = () => request<DashboardData>('/admin/insights/dashboard');
export const fetchOperationsApi = () => request<OperationsData>('/admin/insights/operations');
export const fetchAnalyticsApi = (months: number) => request<AnalyticsData>('/admin/insights/analytics', { query: { months } });
export const fetchAuditLogsApi = (query: { search?: string; entityType?: string; actorType?: string; from?: string; to?: string; page?: number; limit?: number }) =>
  request<AuditEntry[]>('/admin/insights/audit-logs', { query }) as Promise<{ success: boolean; message?: string; data?: AuditEntry[]; entityTypes?: string[] } & Paged>;
export const fetchNegotiationsApi = (query: { search?: string; outcome?: string; page?: number }) =>
  request<NegotiationRow[]>('/admin/insights/negotiations', { query }) as Promise<
    { success: boolean; message?: string; data?: NegotiationRow[]; summary?: Record<string, number> } & Paged
  >;
export const fetchCounterOffersApi = (search?: string) =>
  request<CounterOfferRow[]>('/admin/insights/counter-offers', { query: { search } }) as Promise<{
    success: boolean;
    message?: string;
    data?: CounterOfferRow[];
    summary?: { total: number; open: number; accepted: number; rejected: number; countered: number; artworks: number };
  }>;
export const fetchLiveProductsApi = (search?: string) =>
  request<LiveProduct[]>('/admin/insights/storefront', { query: { search } }) as Promise<{ success: boolean; message?: string; data?: LiveProduct[]; rate?: number | null }>;

/* Own profile */
export interface MyProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  avatarUrl?: string;
  mobile?: string;
  createdAt?: string;
  lastLoginAt?: string | null;
  permissions?: string[];
  allowedTabs?: string[];
}
export const updateMyProfileApi = (body: { name?: string; mobile?: string; avatar?: string }) =>
  request('/auth/profile', { method: 'PUT', body }) as Promise<{ success: boolean; message?: string; admin?: MyProfile }>;
export const fetchMyActivityApi = () => request<AuditEntry[]>('/auth/activity') as Promise<{ success: boolean; message?: string; data?: AuditEntry[]; total?: number }>;
