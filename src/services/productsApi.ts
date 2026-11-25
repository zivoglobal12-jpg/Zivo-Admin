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
  /** Seller's own listing as sent; the public fields hold the warehouse detailing once live. */
  sellerOriginal?: SellerOriginal;
  detailing?: DetailingState | null;
  detailingRules?: DetailingRules;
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

/* ── Warehouse detailing: HandiMade's own shoot and listing copy; buyers see only this ── */

export interface DetailingVideo {
  url: string;
  thumbnail?: string;
  title?: string;
}

export interface ProductDetailing {
  title: string;
  artistName: string;
  category: string;
  medium: string;
  dimensions: string;
  year: string;
  condition: string;
  description: string;
  certificateNumber: string;
  certificateUrl: string;
  shipsFrom: string;
  heroImage: string;
  images: string[];
  videos: DetailingVideo[];
}

export interface DetailingState extends ProductDetailing {
  missing: string[];
  complete: boolean;
  updatedAt?: string;
  updatedBy?: string;
  completedAt?: string | null;
}

export interface DetailingRules {
  minGallery: number;
  maxGallery: number;
  minVideos: number;
  maxVideos: number;
  fields: { key: keyof ProductDetailing; label: string; required: boolean; max: number; min: number }[];
}

export interface SellerOriginal {
  title: string;
  artistName: string;
  category: string;
  medium: string;
  dimensions: string;
  year: string;
  description: string;
  condition: string;
  certificateNumber: string;
  certificateUrl: string;
  imageUrl: string;
  additionalImages: string[];
  videoUrl: string;
  videos: { title?: string; url: string; thumbnail?: string }[];
  location: string;
}

export const saveDetailingApi = (id: string, body: ProductDetailing) =>
  request<{ missing: string[] }>(`/admin/products/${encodeURIComponent(id)}/detailing`, { method: 'PUT', body });

const detailingSignatureApi = (id: string) =>
  request<{ timestamp: number; signature: string; folder: string; cloudName: string; apiKey: string }>(
    `/admin/products/${encodeURIComponent(id)}/detailing/upload-signature`,
    { method: 'POST', body: {} }
  );

/**
 * Upload a photo or video straight from the browser to HandiMade's Cloudinary
 * (videos are too large to go through the API). Returns the https URL.
 */
export async function uploadDetailingMedia(
  productId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ url: string; thumbnail?: string }> {
  const isVideo = file.type.startsWith('video/');
  if (!isVideo && !file.type.startsWith('image/')) throw new Error('Choose a photo or a video file');
  if (file.size > (isVideo ? 100 : 20) * 1024 * 1024) throw new Error(isVideo ? 'Videos can be up to 100 MB' : 'Photos can be up to 20 MB');
  const sig = await detailingSignatureApi(productId);
  if (!sig.success || !sig.data) throw new Error(sig.message || 'Upload could not be prepared');
  const { cloudName, apiKey, timestamp, signature, folder } = sig.data;

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);
  form.append('folder', folder);

  const body = await new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/${isVideo ? 'video' : 'image'}/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let json: any = null;
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        /* not JSON */
      }
      if (xhr.status >= 200 && xhr.status < 300 && json?.secure_url) resolve(json);
      else reject(new Error(json?.error?.message || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error('Upload failed. Check your internet connection.'));
    xhr.send(form);
  });

  const url: string = body.secure_url;
  // Cloudinary makes a poster frame for any video at the same path as .jpg.
  const thumbnail = isVideo ? url.replace('/video/upload/', '/video/upload/so_1/').replace(/\.[a-z0-9]+$/i, '.jpg') : undefined;
  return { url, thumbnail };
}
