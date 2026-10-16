import { request, ApiResult, API_BASE_URL } from './api';

/**
 * Pickups, physical verification and seller withdrawals (main admin), plus
 * the development courier client. Amounts arrive in rupees; the backend keeps
 * them in paise.
 */

export interface HistoryEntry {
  from?: string;
  to: string;
  actorType?: string;
  actorName?: string;
  note?: string;
  at: string;
}

export interface AuditEntry {
  _id: string;
  action: string;
  fromStatus: string;
  toStatus: string;
  actorType: string;
  actorName: string;
  reason: string;
  createdAt: string;
}

export interface PickupAddress {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  pincode: string;
}

export type TaskStatus = 'pending_assignment' | 'assigned' | 'accepted' | 'arrived' | 'picked_up' | 'delivered' | 'cancelled';

export interface DeliveryTask {
  id: string;
  taskNumber: string;
  status: TaskStatus;
  artworkId: string;
  sellerId: string;
  artwork: { title: string; artistName: string; imageUrl: string; priceInr: number };
  seller: { name: string; phone: string; email: string };
  deliveryPerson: { id: string; name: string; phone: string; vehicle: string } | null;
  deliveryPersonId: string | null;
  pickupAddress: PickupAddress;
  instructions: string;
  adminNotes: string;
  scheduledFor: string | null;
  acceptedAt: string | null;
  arrivedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string;
  credit: number;
  commissionPercent: number;
  pickupProof: { url: string; note: string; uploadedAt: string }[];
  history: HistoryEntry[];
  createdBy: string;
  createdAt: string;
  audit?: AuditEntry[];
}

export interface DeliveryPerson {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  zone: string;
  isActive: boolean;
  isMock: boolean;
  activeTasks: number;
}

export interface DeliverySummary {
  total: number;
  pendingAssignment: number;
  assigned: number;
  inProgress: number;
  pickedUp: number;
  delivered: number;
  cancelled: number;
  deliveredToday: number;
  activeDeliveryPeople: number;
}

export interface EligibleSeller {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
}

export interface EligibleArtwork {
  id: string;
  title: string;
  artistName: string;
  imageUrl: string;
  priceInr: number;
  status: string;
  location: string;
  resubmission: boolean;
}

export const fetchDeliverySummaryApi = () => request<DeliverySummary>('/admin/delivery/summary');
export const fetchDeliveryTasksApi = (query: { status?: string; search?: string; page?: number; limit?: number; deliveryPersonId?: string; from?: string; to?: string }) =>
  request<DeliveryTask[]>('/admin/delivery/tasks', { query });
export const fetchDeliveryTaskApi = (id: string) => request<DeliveryTask>(`/admin/delivery/tasks/${encodeURIComponent(id)}`);
export const createDeliveryTaskApi = (body: {
  sellerId: string;
  artworkId: string;
  pickupAddress: PickupAddress;
  deliveryPersonId?: string;
  instructions?: string;
  adminNotes?: string;
  scheduledFor?: string;
}) => request<DeliveryTask>('/admin/delivery/tasks', { method: 'POST', body });
export const assignDeliveryTaskApi = (id: string, deliveryPersonId: string) =>
  request<DeliveryTask>(`/admin/delivery/tasks/${encodeURIComponent(id)}/assign`, { method: 'POST', body: { deliveryPersonId } });
export const cancelDeliveryTaskApi = (id: string, reason: string) =>
  request<DeliveryTask>(`/admin/delivery/tasks/${encodeURIComponent(id)}/cancel`, { method: 'POST', body: { reason } });
export const fetchEligibleSellersApi = () => request<EligibleSeller[]>('/admin/delivery/eligible-sellers');
export const fetchEligibleArtworksApi = (sellerId: string) =>
  request<{ artworks: EligibleArtwork[]; suggestedAddress: Partial<PickupAddress> }>('/admin/delivery/eligible-artworks', { query: { sellerId } });
export const fetchDeliveryPeopleApi = () => request<DeliveryPerson[]>('/admin/delivery/people');
export const saveDeliveryPersonApi = (body: Partial<DeliveryPerson>, id?: string) =>
  id
    ? request<DeliveryPerson>(`/admin/delivery/people/${encodeURIComponent(id)}`, { method: 'PUT', body })
    : request<DeliveryPerson>('/admin/delivery/people', { method: 'POST', body });

/* ── Product verification ── */

export type ReviewStatus = 'awaiting_review' | 'under_inspection' | 'approved' | 'rejected';
export type Checklist = {
  matchesListing: boolean;
  conditionAsDeclared: boolean;
  dimensionsMatch: boolean;
  certificatePresent: boolean;
  packagingIntact: boolean;
};

export interface PhysicalReview {
  id: string;
  status: ReviewStatus;
  attempt: number;
  artworkId: string;
  sellerId: string;
  taskId: string;
  amount: number;
  commissionPercent: number;
  checklist: Checklist;
  conditionGrade: string;
  inspectionNotes: string;
  decisionNote: string;
  rejectionReason: string;
  nextStep: string;
  reviewerEmail: string;
  decidedAt: string | null;
  createdAt: string;
  artwork: {
    title: string;
    artistName: string;
    imageUrl: string;
    additionalImages: string[];
    category: string;
    medium: string;
    dimensions: string;
    year: string;
    condition: string;
    certificateNumber: string;
    certificateUrl: string;
    declaredPriceInr: number;
    estimatedValue: number;
    listingStatus: string;
  } | null;
  seller: { name: string; phone: string; email: string; city: string; state: string } | null;
  task: { taskNumber: string; pickedUpAt: string; deliveredAt: string; pickupProof: { url: string; note: string }[]; pickupAddress: PickupAddress } | null;
  previousAttempts?: { _id: string; status: string; attempt: number; rejectionReason: string; nextStep: string; decidedAt: string }[];
  audit?: AuditEntry[];
  taskHistory?: HistoryEntry[];
}

export interface VerificationSummary {
  awaitingReview: number;
  underInspection: number;
  approved: number;
  rejected: number;
  inTransit: number;
  lockedAmount: number;
}

export const fetchVerificationSummaryApi = () => request<VerificationSummary>('/admin/product-verification/summary');
export const fetchVerificationsApi = (query: { status?: string; search?: string; page?: number; limit?: number }) =>
  request<PhysicalReview[]>('/admin/product-verification', { query });
export const fetchVerificationApi = (id: string) => request<PhysicalReview>(`/admin/product-verification/${encodeURIComponent(id)}`);
export const saveInspectionApi = (id: string, body: { checklist?: Partial<Checklist>; conditionGrade?: string; inspectionNotes?: string }) =>
  request<PhysicalReview>(`/admin/product-verification/${encodeURIComponent(id)}/inspection`, { method: 'PUT', body });
export const approveVerificationApi = (id: string, body: { note?: string; checklist?: Partial<Checklist>; conditionGrade?: string; inspectionNotes?: string }) =>
  request<PhysicalReview>(`/admin/product-verification/${encodeURIComponent(id)}/approve`, { method: 'POST', body });
export const rejectVerificationApi = (
  id: string,
  body: { reason: string; nextStep: string; checklist?: Partial<Checklist>; conditionGrade?: string; inspectionNotes?: string }
) => request<PhysicalReview>(`/admin/product-verification/${encodeURIComponent(id)}/reject`, { method: 'POST', body });

/* ── Withdrawals ── */

export type WithdrawalStatus = 'pending' | 'under_review' | 'approved' | 'processing' | 'paid' | 'rejected' | 'failed' | 'cancelled';

export interface AdminWithdrawal {
  id: string;
  requestNumber: string;
  sellerId: string;
  seller: { name: string; phone: string; email: string } | null;
  amount: number;
  fee: number;
  payable: number;
  status: WithdrawalStatus;
  settlementStatus: string;
  bank: { accountHolder: string; accountMasked: string; ifsc: string; bankName: string };
  sellerRemarks: string;
  adminRemarks: string;
  paymentReference: string;
  failureReason: string;
  expectedBy: string | null;
  history: HistoryEntry[];
  createdAt: string;
  approvedAt: string | null;
  paidAt: string | null;
  sellerBalances?: { locked: number; available: number; reserved: number; withdrawn: number };
  ledger?: { txnId: string; type: string; amount: number; remarks: string; createdAt: string }[];
  audit?: AuditEntry[];
}

export type WithdrawalSummary = Record<
  'pending' | 'underReview' | 'approved' | 'processing' | 'paid' | 'rejected' | 'failed' | 'cancelled',
  { count: number; amount: number }
>;

export type WithdrawalAction = 'review' | 'approve' | 'processing' | 'paid' | 'reject' | 'failed';

export const fetchWithdrawalSummaryApi = () => request<WithdrawalSummary>('/admin/withdrawals/summary');
export const fetchWithdrawalsApi = (query: { status?: string; search?: string; page?: number; limit?: number }) =>
  request<AdminWithdrawal[]>('/admin/withdrawals', { query });
export const fetchWithdrawalApi = (id: string) => request<AdminWithdrawal>(`/admin/withdrawals/${encodeURIComponent(id)}`);
export const revealWithdrawalBankApi = (id: string) =>
  request<{ accountHolder: string; accountNumber: string; ifsc: string; bankName: string }>(`/admin/withdrawals/${encodeURIComponent(id)}/bank-details`, {
    method: 'POST',
  });
export const actOnWithdrawalApi = (
  id: string,
  action: WithdrawalAction,
  body: { remarks?: string; reason?: string; paymentReference?: string; confirmNoTransfer?: boolean } = {}
) => request<AdminWithdrawal>(`/admin/withdrawals/${encodeURIComponent(id)}/${action}`, { method: 'POST', body });

/* ── Development courier (separate token, never the admin's) ── */

const COURIER_TOKEN = 'kalivo_courier_token';

export interface CourierTask {
  id: string;
  taskNumber: string;
  status: TaskStatus;
  artwork: { title: string; artistName: string; imageUrl: string };
  seller: { name: string; phone: string };
  pickupAddress: PickupAddress;
  instructions: string;
  scheduledFor: string | null;
  pickupProof: { url: string; note: string; uploadedAt: string }[];
  history: { to: string; note: string; at: string }[];
  createdAt: string;
}

export const courierSession = {
  get: () => {
    try {
      return localStorage.getItem(COURIER_TOKEN);
    } catch {
      return null;
    }
  },
  set: (token: string) => {
    try {
      localStorage.setItem(COURIER_TOKEN, token);
    } catch {
      /* private mode: the session lasts for this tab only */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(COURIER_TOKEN);
    } catch {
      /* nothing stored */
    }
  },
};

async function courierRequest<T>(path: string, method: 'GET' | 'POST' = 'GET', body?: unknown): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = courierSession.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  try {
    const res = await fetch(`${API_BASE_URL}/delivery${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const payload = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (!res.ok || !payload || payload.success === false) {
      return { ...(payload || {}), success: false, message: payload?.message || `Request failed (${res.status})` };
    }
    return payload;
  } catch {
    return { success: false, message: `Unable to reach the backend at ${API_BASE_URL}` };
  }
}

export const courierApi = {
  status: () => courierRequest<{ mockEnabled: boolean }>('/mock/status'),
  people: () => courierRequest<{ id: string; name: string; phone: string; vehicle: string; zone: string }[]>('/mock/people'),
  login: (deliveryPersonId: string) =>
    courierRequest<{ token: string; person: { id: string; name: string; phone: string } }>('/mock/login', 'POST', { deliveryPersonId }),
  me: () => courierRequest<{ id: string; name: string; phone: string; vehicle: string; zone: string }>('/me'),
  tasks: (scope: 'active' | 'done') => courierRequest<CourierTask[]>(`/tasks?scope=${scope}`),
  task: (id: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}`),
  accept: (id: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}/accept`, 'POST', {}),
  arrived: (id: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}/arrived`, 'POST', {}),
  proof: (id: string, image: string, note: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}/proof`, 'POST', { image, note }),
  pickup: (id: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}/pickup`, 'POST', {}),
  delivered: (id: string) => courierRequest<CourierTask>(`/tasks/${encodeURIComponent(id)}/delivered`, 'POST', {}),
};
