const getAdminApiBaseUrl = () => {
  if (import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return 'https://zivo-backend-gamma.vercel.app/api';
  }
  return 'http://localhost:5000/api';
};

export const API_BASE_URL = getAdminApiBaseUrl();

export interface AdminUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  avatar?: string;
  status?: string;
  lastLogin?: string;
  /** Employees only: assigned page ids and every screen those pages include. */
  permissions?: string[];
  allowedTabs?: string[];
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  admin?: AdminUser;
  error?: string;
}

export const getStoredToken = (): string | null => {
  return localStorage.getItem('sell_admin_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('sell_admin_token', token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('sell_admin_token');
  localStorage.removeItem('sell_admin_user');
  localStorage.removeItem('sell_admin_workspace');
};

export const getStoredUser = (): AdminUser | null => {
  const userStr = localStorage.getItem('sell_admin_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export const setStoredUser = (user: AdminUser): void => {
  localStorage.setItem('sell_admin_user', JSON.stringify(user));
};

/**
 * Authenticate Admin User via Node/Express Backend
 */
/** portal: 'buyer' is the Buyer Admin login page; the backend refuses buyer admins on the main one. */
export async function loginAdminApi(
  email: string,
  password: string,
  portal: 'main' | 'buyer' = 'main'
): Promise<LoginResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, portal }),
    });

    const data = await response.json();

    if (response.ok && data.success && data.token) {
      setAuthToken(data.token);
      if (data.admin) {
        setStoredUser(data.admin);
      }
    }

    return data;
  } catch (error: any) {
    console.error('API Connection Error:', error);
    return {
      success: false,
      message: 'Unable to connect to backend server at http://localhost:5000. Ensure Node backend is running.',
      error: error.message,
    };
  }
}

/**
 * Verify session and get profile of logged in admin
 */
export async function fetchAdminProfileApi(): Promise<LoginResponse> {
  const token = getStoredToken();
  if (!token) {
    return { success: false, message: 'No auth token found' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to verify session token with backend',
      error: error.message,
    };
  }
}

export async function changeAdminPasswordApi(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  const token = getStoredToken();
  try {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return await response.json();
  } catch (error: any) {
    return { success: false, message: error.message || 'Server connection error' };
  }
}

export async function logoutAdminApi(): Promise<{ success: boolean; message: string }> {
  const token = getStoredToken();
  if (!token) return { success: true, message: 'Already logged out' };

  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    
    // Always remove token client-side regardless of backend success
    removeAuthToken();
    
    return await response.json();
  } catch (error) {
    removeAuthToken();
    return { success: true, message: 'Logged out locally (backend unreachable)' };
  }
}

// === Sellers API ===
export interface FetchSellersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  exportAll?: string;
  [key: string]: string | number | undefined;
}

export async function fetchSellersApi({
  page = 1,
  limit = 10,
  search = '',
  status = 'ALL',
  exportAll,
  ...extra
}: FetchSellersQuery = {}) {
  const token = getStoredToken();
  const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
  if (search) params.append('search', search);
  if (status && status !== 'ALL') params.append('status', status);
  if (exportAll) params.append('exportAll', exportAll);
  Object.entries(extra).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.append(key, String(value));
  });
  const response = await fetch(`${API_BASE_URL}/admin/sellers?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function fetchSellerByIdApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateSellerApi(id: string, data: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteSellerApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateSellerKYCApi(id: string, documentType: string, status: string, documentData?: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ documentType, status, documentData }),
  });
  return response.json();
}

export async function sendAadhaarOTPApi(id: string, aadhaarNumber: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc/aadhaar/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ aadhaarNumber }),
  });
  return response.json();
}

export async function verifyAadhaarOTPApi(id: string, clientId: string, otp: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc/aadhaar/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ clientId, otp }),
  });
  return response.json();
}

// === Metadata API ===
export async function fetchMetadataApi(type?: string, page = 1, limit = 10, search = '') {
  const token = getStoredToken();
  const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
  if (type) params.append('type', type);
  if (search) params.append('search', search);
  const response = await fetch(`${API_BASE_URL}/metadata/all?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function createMetadataApi(metadataData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(metadataData),
  });
  return response.json();
}

export async function updateMetadataApi(id: string, metadataData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(metadataData),
  });
  return response.json();
}

export async function deleteMetadataApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

// === Artworks API ===
export async function getAdminArtworksApi(search?: string, category?: string, status?: string) {
  const token = getStoredToken();
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'ALL') params.append('category', category);
  if (status && status !== 'ALL') params.append('status', status);

  const response = await fetch(`${API_BASE_URL}/admin/artworks?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateArtworkApi(id: string, data: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteArtworkApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateArtworkStatusApi(id: string, status: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  return response.json();
}

export async function assignReviewerApi(id: string, reviewerId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}/assign-reviewer`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ reviewerId }),
  });
  return response.json();
}

// === Reviewers API ===
export async function getAllReviewersApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/reviewer-auth/all`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateReviewerStatusApi(id: string, status: string) {
  try {
    const token = getStoredToken();
    const response = await fetch(`${API_BASE_URL}/admin/reviewers/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    const data = await response.json().catch(() => ({}));
    const success = response.ok && data.success !== false;
    return {
      ...data,
      success,
      // A non-JSON reply (a gateway timeout page, for instance) carries no message of its own.
      message: data.message || (success ? '' : `The server replied with status ${response.status}. The change may still have been applied.`),
    };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Network error' };
  }
}

export async function deleteReviewerApi(id: string) {
  try {
    const token = getStoredToken();
    const response = await fetch(`${API_BASE_URL}/admin/reviewers/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    return {
      success: response.ok && data.success !== false,
      ...data,
    };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Network error' };
  }
}

export async function getAssignmentsHistoryApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/assignments-history`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
}

// === App Content API (About Zivo & Help Support) ===
export async function fetchAboutContentApi() {
  const response = await fetch(`${API_BASE_URL}/content/about`);
  return response.json();
}

export async function saveAboutContentApi(aboutData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/about`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(aboutData),
  });
  return response.json();
}

export async function fetchHelpContentApi() {
  const response = await fetch(`${API_BASE_URL}/content/help`);
  return response.json();
}

export async function saveHelpFaqApi(faqData: { id?: string; category?: string; target?: string; q: string; a: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/faq`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(faqData),
  });
  return response.json();
}

export async function deleteHelpFaqApi(faqId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/faq/${faqId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function saveHelpContactApi(contactData: { email: string; phone: string; hours: string; responseTime: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(contactData),
  });
  return response.json();
}

export async function fetchSupportTicketsApi() {
  const response = await fetch(`${API_BASE_URL}/content/help/tickets`);
  return response.json();
}

export async function updateTicketStatusApi(ticketId: string, status?: string, replyText?: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/ticket/${ticketId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status, replyText }),
  });
  return response.json();
}

export async function deleteTicketApi(ticketId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/ticket/${ticketId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function fetchNotificationsApi(target?: string) {
  const query = target ? `?target=${encodeURIComponent(target)}` : '';
  const response = await fetch(`${API_BASE_URL}/content/notifications${query}`);
  return response.json();
}

export async function sendBroadcastNotificationApi(data: { title: string; message: string; target: string; type?: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteNotificationApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/notifications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function createTaxDocumentApi(data: { title: string; pdfUrl: string; fileSize?: string; category?: string; sellerId?: string | null }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function fetchAdminTaxDocumentsApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function deleteTaxDocumentApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

// === Buyer commerce (orders, payments, buyers, offer queue) ===
//
// Everything below goes through request(): the same authenticated base URL the
// rest of the panel uses. A screen that reached the API directly would break the
// moment the panel is served from anything other than localhost.

export interface ApiResult<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
  configurationError?: boolean;
}

export type Query = Record<string, string | number | undefined | null>;

export async function request<T = any>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; query?: Query } = {}
): Promise<ApiResult<T>> {
  const { method = 'GET', body, query } = options;
  const url = new URL(`${API_BASE_URL}${path}`);
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  });

  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getStoredToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return {
      success: false,
      message: `Unable to reach the backend at ${API_BASE_URL}. Check that the Node server is running.`,
    };
  }

  const payload = (await response.json().catch(() => null)) as ApiResult<T> | null;
  if (!response.ok || !payload || payload.success === false) {
    return {
      ...(payload || {}),
      success: false,
      message: (payload && payload.message) || `Request failed (${response.status})`,
    };
  }
  return payload;
}

export interface BuyerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  isBlocked: boolean;
  newsletterOptIn: boolean;
  addressCount: number;
  savedCount: number;
  cartCount: number;
  orderCount: number;
  totalSpentUsd: number;
  lastOrderAt: string | null;
  createdAt: string;
}

export interface CommerceAddress {
  label?: string;
  recipient?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface CommerceOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  items: Array<{
    artworkId: string;
    title: string;
    artistName: string;
    priceUsd: number;
    imageUrl?: string;
    certificateNumber?: string;
  }>;
  amounts: {
    subtotalUsd: number;
    shippingUsd: number;
    taxUsd: number;
    discountUsd: number;
    totalUsd: number;
    chargeMinor: number;
    currency: string;
    fxRate: number;
  };
  shippingAddress: CommerceAddress;
  billingAddress: CommerceAddress | null;
  timeline: Array<{ status: string; note?: string; at: string; by?: string }>;
  tracking: { carrier: string; awb: string; shippedAt: string | null; deliveredAt: string | null };
  refund: { status: string; gatewayRefundId: string; amountMinor: number; reason: string; at: string | null };
  cancelReason?: string;
  returnReason?: string;
  buyerNotes?: string;
  payment: { gateway: string; gatewayOrderId: string; gatewayPaymentId: string; paidAt: string | null };
  canPay: boolean;
  canCancel: boolean;
  canReturn: boolean;
  nextStatuses: string[];
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  buyer?: { id?: string; name: string; email: string; phone?: string } | null;
  payments?: AdminPaymentRow[];
  invoicePath?: string;
}

export interface AdminPaymentRow {
  id: string;
  orderId: string | null;
  orderStatus: string;
  orderNumber: string;
  buyer: { name: string; email: string } | null;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewayRefundId: string;
  amountMinor: number;
  currency: string;
  amountUsd: number;
  fxRate: number;
  method: string;
  status: string;
  capturedAt: string | null;
  refundedAt: string | null;
  failureReason: string;
  createdAt: string;
}

export interface ArtworkOfferRow {
  id: string;
  artworkId: string;
  artwork: { id: string; title: string; artistName: string; imageUrl: string; status: string } | null;
  askingPriceUsd: number;
  amountUsd: number;
  counterAmountUsd: number;
  acceptedPriceUsd: number;
  message: string;
  adminNote: string;
  status: string;
  expiresAt: string | null;
  acceptedExpiresAt: string | null;
  orderId: string | null;
  history: Array<{ from: string; status: string; amountUsd?: number; message?: string; at: string }>;
  createdAt: string;
  canWithdraw: boolean;
  canAcceptCounter: boolean;
  canPurchase: boolean;
  buyer?: { id: string; name: string; email: string; phone: string } | null;
}

export interface HeldArtworkRow {
  id: string;
  title: string;
  artistName: string;
  category: string;
  price: number;
  status: string;
  imageUrl: string;
  holder: { id: string; name: string; email: string } | null;
  reservedUntil: string | null;
  updatedAt: string;
}

export interface PromotionRow {
  _id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  isActive: boolean;
  createdAt: string;
}

export const fetchBuyersApi = (query: Query = {}) =>
  request<BuyerRow[]>('/admin/buyer/buyers', { query });

export const fetchBuyerByIdApi = (id: string) =>
  request<any>(`/admin/buyer/buyers/${encodeURIComponent(id)}`);

export const setBuyerBlockedApi = (id: string, isBlocked: boolean) =>
  request(`/admin/buyer/buyers/${encodeURIComponent(id)}/block`, { method: 'PUT', body: { isBlocked } });

export const fetchCommerceOrdersApi = (query: Query = {}) =>
  request<CommerceOrderRow[]>('/admin/buyer/orders', { query });

export const fetchCommerceOrderApi = (id: string) =>
  request<CommerceOrderRow>(`/admin/buyer/orders/${encodeURIComponent(id)}`);

export const updateCommerceOrderStatusApi = (
  id: string,
  body: { status: string; note?: string; carrier?: string; awb?: string }
) => request<CommerceOrderRow>(`/admin/buyer/orders/${encodeURIComponent(id)}/status`, { method: 'POST', body });

export const refundCommerceOrderApi = (id: string, body: { reason: string; amountUsd?: number }) =>
  request<CommerceOrderRow>(`/admin/buyer/orders/${encodeURIComponent(id)}/refund`, { method: 'POST', body });

export async function fetchCommerceOrderInvoiceApi(id: string): Promise<{ success: boolean; html?: string; message?: string }> {
  const token = getStoredToken();
  try {
    const response = await fetch(`${API_BASE_URL}/admin/buyer/orders/${encodeURIComponent(id)}/invoice`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const text = await response.text();
    if (!response.ok) return { success: false, message: text || `Request failed (${response.status})` };
    return { success: true, html: text };
  } catch {
    return { success: false, message: `Unable to reach the backend at ${API_BASE_URL}.` };
  }
}

export const fetchPaymentsLedgerApi = (query: Query = {}) =>
  request<AdminPaymentRow[]>('/admin/buyer/payments', { query });

export const fetchHeldArtworksApi = (query: Query = {}) =>
  request<HeldArtworkRow[]>('/admin/buyer/artworks', { query });

export const fetchArtworkOffersApi = (query: Query = {}) =>
  request<ArtworkOfferRow[]>('/admin/buyer/offers', { query });

export const acceptArtworkOfferApi = (id: string, note: string) =>
  request<ArtworkOfferRow>(`/admin/buyer/offers/${encodeURIComponent(id)}/accept`, { method: 'POST', body: { note } });

export const counterArtworkOfferApi = (id: string, counterAmountUsd: number, note: string) =>
  request<ArtworkOfferRow>(`/admin/buyer/offers/${encodeURIComponent(id)}/counter`, {
    method: 'POST',
    body: { counterAmountUsd, note },
  });

export const rejectArtworkOfferApi = (id: string, note: string) =>
  request<ArtworkOfferRow>(`/admin/buyer/offers/${encodeURIComponent(id)}/reject`, { method: 'POST', body: { note } });

export const fetchPromotionsApi = (query: Query = {}) =>
  request<PromotionRow[]>('/buyer-offers', { query });

export const createPromotionApi = (body: { title: string; description?: string; link?: string; imageUrl?: string; isActive?: boolean }) =>
  request<PromotionRow>('/buyer-offers', { method: 'POST', body });

export const updatePromotionApi = (id: string, body: Record<string, unknown>) =>
  request<PromotionRow>(`/buyer-offers/${encodeURIComponent(id)}`, { method: 'PUT', body });

export const deletePromotionApi = (id: string) =>
  request(`/buyer-offers/${encodeURIComponent(id)}`, { method: 'DELETE' });

/* ------------------------------------------------------------------ */
/* Site content: buyer enquiries, newsletter, static pages, journal    */
/* ------------------------------------------------------------------ */

export interface SiteContactRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  status: string;
  adminNote: string;
  handledBy: string;
  handledAt: string | null;
  createdAt: string;
}

export const fetchSiteContactsApi = async (query: Query = {}) => {
  const result = await request<SiteContactRow[]>('/site/admin/contacts', { query });
  return result as ApiResult<SiteContactRow[]> & { counts?: Record<string, number> };
};

export const updateSiteContactApi = (id: string, body: { status: string; note?: string }) =>
  request<SiteContactRow>(`/site/admin/contacts/${encodeURIComponent(id)}`, { method: 'PUT', body });

export interface NewsletterSubscriberRow {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

export const fetchNewsletterSubscribersApi = (query: Query = {}) =>
  request<NewsletterSubscriberRow[]>('/site/admin/newsletter', { query });

export interface SitePageBlock {
  _id?: string;
  type: 'paragraph' | 'heading' | 'list' | 'steps' | 'faq';
  heading?: string;
  body?: string;
  items?: Array<{ label: string; detail: string }>;
}

export interface SitePageRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  intro: string;
  metaDescription: string;
  published: boolean;
  updatedBy: string;
  updatedAt: string;
  blocks: SitePageBlock[];
}

export const fetchAdminSitePagesApi = () => request<SitePageRow[]>('/site/admin/pages');

export const fetchAdminSitePageApi = (slug: string) =>
  request<SitePageRow>(`/site/admin/pages/${encodeURIComponent(slug)}`);

export const saveSitePageApi = (
  slug: string,
  body: {
    title: string;
    subtitle?: string;
    intro?: string;
    metaDescription?: string;
    published?: boolean;
    blocks?: SitePageBlock[];
  }
) => request<SitePageRow>(`/site/admin/pages/${encodeURIComponent(slug)}`, { method: 'PUT', body });

export const deleteSitePageApi = (slug: string) =>
  request(`/site/admin/pages/${encodeURIComponent(slug)}`, { method: 'DELETE' });

export interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  coverImageUrl: string;
  author: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const fetchAdminArticlesApi = async (query: Query = {}) => {
  const result = await request<ArticleRow[]>('/site/admin/articles', { query });
  return result as ApiResult<ArticleRow[]> & { categories?: string[] };
};

export const createArticleApi = (body: Record<string, unknown>) =>
  request<ArticleRow>('/site/admin/articles', { method: 'POST', body });

export const updateArticleApi = (id: string, body: Record<string, unknown>) =>
  request<ArticleRow>(`/site/admin/articles/${encodeURIComponent(id)}`, { method: 'PUT', body });

export const deleteArticleApi = (id: string) =>
  request(`/site/admin/articles/${encodeURIComponent(id)}`, { method: 'DELETE' });



// ---------------------------------------------------------------------------
// Storefront administration: dashboard, coupons, store settings
// ---------------------------------------------------------------------------

export interface BuyerDashboardData {
  days: number;
  totals: {
    revenueUsd: number;
    paidOrders: number;
    averageOrderUsd: number;
    discountUsd: number;
    revenueWindowUsd: number;
    paidOrdersWindow: number;
    buyers: number;
    newBuyers: number;
    newsletter: number;
  };
  attention: {
    awaitingPayment: number;
    toDispatch: number;
    returnRequests: number;
    openOffers: number;
    newEnquiries: number;
    liveCoupons: number;
  };
  statusCounts: Record<string, number>;
  series: Array<{ date: string; orders: number; revenueUsd: number }>;
  topArtworks: Array<{ artworkId: string; title: string; artistName: string; imageUrl?: string; revenueUsd: number }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    totalUsd: number;
    promoCode: string;
    buyer: { name: string; email: string } | null;
    createdAt: string;
  }>;
}

export const fetchBuyerDashboardApi = (days = 30) =>
  request<BuyerDashboardData>('/admin/buyer/dashboard', { query: { days } });

export interface CouponRow {
  id: string;
  code: string;
  label: string;
  type: 'percent' | 'flat';
  value: number;
  minSubtotalUsd: number;
  maxDiscountUsd: number;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number;
  perBuyerLimit: number;
  isActive: boolean;
  isPublic: boolean;
  uses: number;
  state: 'live' | 'inactive' | 'scheduled' | 'expired' | 'used_up';
  discountGivenUsd: number;
  revenueUsd: number;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type CouponInput = Partial<
  Pick<
    CouponRow,
    | 'code'
    | 'label'
    | 'type'
    | 'value'
    | 'minSubtotalUsd'
    | 'maxDiscountUsd'
    | 'startsAt'
    | 'expiresAt'
    | 'usageLimit'
    | 'perBuyerLimit'
    | 'isActive'
    | 'isPublic'
  >
>;

export const fetchCouponsApi = (query: Query = {}) => request<CouponRow[]>('/admin/buyer/coupons', { query });

export const createCouponApi = (body: CouponInput) =>
  request<CouponRow>('/admin/buyer/coupons', { method: 'POST', body });

export const updateCouponApi = (id: string, body: CouponInput) =>
  request<CouponRow>(`/admin/buyer/coupons/${encodeURIComponent(id)}`, { method: 'PUT', body });

export const deleteCouponApi = (id: string) =>
  request(`/admin/buyer/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' });

export interface StoreAnnouncement {
  id?: string;
  text: string;
  link: string;
  isActive: boolean;
}

export interface StoreSettingsData {
  usdToInrRate: number | null;
  envUsdToInrRate: number | null;
  /** 'live' = market rate refreshed hourly (default); 'manual' = always usdToInrRate. */
  rateMode: 'live' | 'manual';
  liveUsdToInrRate: number | null;
  liveRateUpdatedAt: string | null;
  liveRateSource: string;
  /** The rate prices and checkout use right now, and where it came from. */
  effectiveRate: number | null;
  effectiveRateSource: string;
  paymentLimitInr: number;
  sellerCommissionPercent: number;
  currency: string;
  paymentsConfigured: boolean;
  liveKeys: boolean;
  announcements: StoreAnnouncement[];
  updatedBy: string;
  updatedAt: string | null;
}

export const fetchStoreSettingsApi = () => request<StoreSettingsData>('/admin/buyer/settings');

export const saveStoreSettingsApi = (body: {
  usdToInrRate?: number | null;
  rateMode?: 'live' | 'manual';
  paymentLimitInr?: number;
  sellerCommissionPercent?: number;
  announcements?: StoreAnnouncement[];
}) => request<StoreSettingsData>('/admin/buyer/settings', { method: 'PUT', body });

/** Fetch the market USD → INR rate now instead of waiting for the hourly refresh. */
export const refreshLiveRateApi = () =>
  request<StoreSettingsData>('/admin/buyer/settings/refresh-rate', { method: 'POST', body: {} });

// ---------------------------------------------------------------------------
// Buyer Admin sub-accounts (main admin only)
// ---------------------------------------------------------------------------

export interface SubAdminRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export const fetchSubAdminsApi = () => request<SubAdminRow[]>('/admin/sub-admins');

export const createSubAdminApi = (body: { name: string; email: string; password: string }) =>
  request<SubAdminRow>('/admin/sub-admins', { method: 'POST', body });

export const updateSubAdminApi = (id: string, body: { name?: string; isActive?: boolean; password?: string }) =>
  request<SubAdminRow>(`/admin/sub-admins/${encodeURIComponent(id)}`, { method: 'PUT', body });

export const deleteSubAdminApi = (id: string) =>
  request(`/admin/sub-admins/${encodeURIComponent(id)}`, { method: 'DELETE' });

// ---------------------------------------------------------------------------
// Storefront copy & imagery (SELL → Storefront → Storefront Content)
// ---------------------------------------------------------------------------

export interface LinkItem {
  label: string;
  href: string;
}

export interface CopyBlock {
  eyebrow: string;
  title: string;
  description: string;
}

export interface StorefrontContentData {
  navigation: { links: LinkItem[] };
  home: {
    assurances: Array<{ title: string; body: string }>;
    collection: CopyBlock;
    categories: CopyBlock;
    statement: CopyBlock;
    howItWorks: { eyebrow: string; title: string; steps: Array<{ title: string; body: string; href: string; hrefLabel: string }> };
    artists: CopyBlock;
    justIn: CopyBlock;
    closing: {
      eyebrow: string;
      title: string;
      body: string;
      primaryLabel: string;
      primaryLink: string;
      secondaryLabel: string;
      secondaryLink: string;
    };
  };
  advisor: { enabled: boolean; title: string; body: string; ctaLabel: string; ctaLink: string; imageUrl: string };
  auth: { eyebrow: string; heading: string; body: string; imageUrl: string };
  footer: {
    tagline: string;
    newsletterLabel: string;
    copyright: string;
    columns: Array<{ heading: string; links: LinkItem[] }>;
    legalLinks: LinkItem[];
  };
  contact: { topics: string[]; routes: Array<LinkItem & { detail: string }> };
}

export type StorefrontSection = keyof StorefrontContentData;

export const fetchStorefrontContentApi = () =>
  request<{ content: StorefrontContentData; defaults: StorefrontContentData; updatedAt: string | null; updatedBy: string }>(
    '/admin/buyer/content'
  );

export const saveStorefrontSectionApi = <S extends StorefrontSection>(section: S, body: StorefrontContentData[S] | { reset: true }) =>
  request<{ section: S; value: StorefrontContentData[S] }>(`/admin/buyer/content/${section}`, { method: 'PUT', body });

/** Uploads a picked file (data URL) to Cloudinary through the backend and returns its https URL. */
export const uploadImageApi = (image: string, folder = 'storefront') =>
  request<{ url: string }>('/admin/buyer/uploads', { method: 'POST', body: { image, folder } });

// ---------------------------------------------------------------------------
// Seller programme: exhibitions (main admin)
// ---------------------------------------------------------------------------

export interface AdminExhibition {
  id: string;
  title: string;
  theme: string;
  description: string;
  venue: string;
  curatorName: string;
  coverImageUrl: string;
  startsAt: string;
  endsAt: string;
  submissionDeadline: string | null;
  minPrice: number;
  maxEntriesPerSeller: number;
  isPublished: boolean;
  phase: 'upcoming' | 'live' | 'completed';
  acceptsEntries: boolean;
  entryCounts: { pending: number; accepted: number; rejected: number };
  createdAt: string;
}

export interface AdminExhibitionEntry {
  id: string;
  status: 'pending' | 'accepted' | 'rejected';
  note: string;
  submittedAt: string;
  decidedAt: string | null;
  artwork: { id: string; title: string; artistName: string; imageUrl: string; price: number; status: string; category: string } | null;
  seller: { id: string; name: string; email: string; city?: string; state?: string } | null;
}

export const fetchAdminExhibitionsApi = () => request<AdminExhibition[]>('/admin/seller-ops/exhibitions');

export const saveExhibitionApi = (id: string | null, body: Record<string, unknown>) =>
  id
    ? request<AdminExhibition>(`/admin/seller-ops/exhibitions/${encodeURIComponent(id)}`, { method: 'PUT', body })
    : request<AdminExhibition>('/admin/seller-ops/exhibitions', { method: 'POST', body });

export const deleteExhibitionApi = (id: string) =>
  request(`/admin/seller-ops/exhibitions/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const fetchExhibitionEntriesApi = (id: string) =>
  request<AdminExhibitionEntry[]>(`/admin/seller-ops/exhibitions/${encodeURIComponent(id)}/entries`);

export const decideExhibitionEntryApi = (id: string, entryId: string, status: string, note?: string) =>
  request(`/admin/seller-ops/exhibitions/${encodeURIComponent(id)}/entries/${encodeURIComponent(entryId)}`, {
    method: 'PUT',
    body: { status, note },
  });

// Seller withdrawals moved to services/opsApi.ts (WithdrawalRequest).
