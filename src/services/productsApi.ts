import { request } from './api';

/** Admin → Products: reviewed artworks the admin buys, prices and publishes. Amounts in rupees. */

export type ProductStage = 'in_review' | 'ready' | 'purchased' | 'live' | 'sold' | 'rejected';

export interface ProductCard {
  id: string;
  title: string;
  artistName: string;
  category: string;
  medium: string;
  dimensions: string;
  year: string;
  imageUrl: string;
  status: string;
  stage: ProductStage;
  sellerPriceInr: number;
  sellingPriceInr: number;
  sellingPriceUsd: number | null;
  purchased: boolean;
  published: boolean;
  acquisitionStatus: string;
  seller: { id: string; name: string; city?: string; state?: string } | null;
  reviewer: { id: string; name: string } | null;
  updatedAt: string;
  createdAt: string;
}

export interface NegotiationStep {
  by: 'seller' | 'reviewer' | 'ai' | 'system';
  action: string;
  amount?: number;
  note?: string;
  at: string;
}

export interface ProductDetail extends ProductCard {
  description: string;
  condition: string;
  provenance: string;
  certificateNumber: string;
  certificateUrl: string;
  additionalImages: string[];
  videoUrl: string;
  videos: { title?: string; url: string; thumbnail?: string }[];
  location: string;
  notes: string;
  pricing: {
    sellerAskingInr: number | null;
    agreedInr: number;
    estimatedValueInr: number;
    minPriceInr: number;
    maxPriceInr: number;
    reasoning: string;
    currentOfferInr: number;
    counterOfferCount: number;
    usdToInrRate: number | null;
    rateMode?: 'live' | 'manual';
    rateSource?: string;
    rateUpdatedAt?: string | null;
  };
  reviewerNotes: string;
  negotiation: NegotiationStep[];
  sellerDetail: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    state: string;
    avatar: string;
    memberSince: string;
    kycStatus: string;
    aadhaarVerified: boolean;
  } | null;
  reviewerDetail: { id: string; name: string; email: string; mobile: string; city: string; state: string } | null;
  acquisition: {
    status: string;
    pickup: { taskNumber: string; status: string; pickedUpAt: string | null; deliveredAt: string | null } | null;
    inspection: { status: string; decidedAt: string | null; rejectionReason: string } | null;
  };
  storefront: {
    published: boolean;
    priceInr: number;
    purchased: boolean;
    purchasedVia: string;
    purchasedAt: string | null;
    publishedAt: string | null;
    publishedBy: string;
    adminNotes: string;
  };
  history: { _id: string; action: string; actorName: string; reason: string; meta: any; createdAt: string }[];
  /** What the seller entered in the Sell flow (step 4 prices, step 5 location). */
  sellerSubmission?: {
    askingPriceInr: number | null;
    estimatedValueInr: number | null;
    minPriceInr: number | null;
    location: string;
    locationType: string;
    submittedAt: string | null;
  };
  /** The reviewer app's five review steps; any section can be missing on older reviews. */
  reviewReport?: ReviewReport | null;
  sellerCredit?: {
    status: 'locked' | 'released' | 'reversed';
    amountInr: number;
    commissionPercent: number;
    lockedVia: string;
    lockedAt: string | null;
    releasedAt: string | null;
  } | null;
  payoutAppeal?: {
    id: string;
    appealNumber: string;
    status: 'pending' | 'approved' | 'rejected' | 'info_requested';
    createdAt: string;
    decidedAt: string | null;
    adminRemarks: string;
  } | null;
}

export interface ReviewReport {
  authenticity?: {
    checklist?: Record<string, boolean> | { label?: string; checked?: boolean }[];
    frameMaterial?: string;
    artMovement?: string;
    canvasGrade?: string;
    restorationNotes?: string;
    confidenceLevel?: string | number;
    pigmentCentury?: string;
    certSerial?: string;
    inspectorNotes?: string;
    finishScore?: number;
    creativityScore?: number;
    materialScore?: number;
    completedAt?: string;
  };
  pricing?: {
    minPrice?: number;
    maxPrice?: number;
    recommendedPrice?: number;
    reasoning?: string;
    demandIndex?: string | number;
    popularity?: string | number;
    completedAt?: string;
  };
  recommendation?: { targetValue?: number; riskNotes?: string; completedAt?: string };
  offer?: { offerAmount?: number; justification?: string; teamNotes?: string; completedAt?: string };
  rejection?: { reason?: string; step?: string; at?: string };
}

export const fetchProductSummaryApi = () => request<Record<ProductStage, number>>('/admin/products/summary');
export const fetchProductsApi = (query: { stage?: string; search?: string; page?: number; limit?: number }) =>
  request<ProductCard[]>('/admin/products', { query }) as Promise<{
    success: boolean;
    message?: string;
    data?: ProductCard[];
    pagination?: { page: number; limit: number; total: number; totalPages: number };
    rate?: number | null;
  }>;
export const fetchProductApi = (id: string) => request<ProductDetail>(`/admin/products/${encodeURIComponent(id)}`);
export const setProductPricingApi = (id: string, body: { priceInr: number; adminNotes?: string }) =>
  request(`/admin/products/${encodeURIComponent(id)}/pricing`, { method: 'PUT', body });
export const purchaseProductApi = (id: string, confirmManual: boolean) =>
  request(`/admin/products/${encodeURIComponent(id)}/purchase`, { method: 'POST', body: { confirmManual } });
export const publishProductApi = (id: string) => request(`/admin/products/${encodeURIComponent(id)}/publish`, { method: 'POST', body: {} });
export const unpublishProductApi = (id: string, reason?: string) =>
  request(`/admin/products/${encodeURIComponent(id)}/unpublish`, { method: 'POST', body: { reason } });
