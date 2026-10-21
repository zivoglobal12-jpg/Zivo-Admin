import { request } from './api';
import type { AdminWithdrawal } from './opsApi';

/** Products → Payout Appeals: seller unlock appeals and paying withdrawals. Amounts in rupees. */

export type AppealStatus = 'pending' | 'approved' | 'rejected' | 'info_requested';

export interface PayoutAppeal {
  id: string;
  appealNumber: string;
  status: AppealStatus;
  amount: number;
  seller: { id: string; name: string; phone: string; email: string } | null;
  artwork: { id: string; title: string; imageUrl: string; creditStatus: string } | null;
  bank: { accountHolder: string; accountMasked: string; ifsc: string; bankName: string } | null;
  notes: string;
  adminRemarks: string;
  history: { to: string; by: 'seller' | 'admin'; name: string; note: string; at: string }[];
  createdAt: string;
  updatedAt: string;
  decidedAt: string | null;
  decidedBy: string;
}

export interface PayoutAppealSummary {
  pending: number;
  infoRequested: number;
  approved: number;
  rejected: number;
  openWithdrawals: number;
  payoutsEnabled: boolean;
}

export type PayableWithdrawal = AdminWithdrawal & {
  payout: {
    provider: string;
    payoutId: string;
    status: string;
    utr: string;
    mode: string;
    failureReason: string;
    initiatedAt: string | null;
    lastSyncedAt: string | null;
  } | null;
};

const base = '/admin/payout-appeals';
const id = (v: string) => encodeURIComponent(v);

export const fetchPayoutAppealSummaryApi = () => request<PayoutAppealSummary>(`${base}/summary`);
export const fetchPayoutAppealsApi = (status?: AppealStatus | '') =>
  request<PayoutAppeal[]>(base, { query: status ? { status } : {} });
export const approveAppealApi = (appealId: string, note?: string) =>
  request(`${base}/${id(appealId)}/approve`, { method: 'POST', body: { note } });
export const rejectAppealApi = (appealId: string, reason: string) =>
  request(`${base}/${id(appealId)}/reject`, { method: 'POST', body: { reason } });
export const requestAppealInfoApi = (appealId: string, message: string) =>
  request(`${base}/${id(appealId)}/request-info`, { method: 'POST', body: { message } });

export const fetchOpenWithdrawalsApi = () =>
  request<PayableWithdrawal[]>('/admin/withdrawals', { query: { status: 'open', limit: 100 } });
export const payWithdrawalApi = (withdrawalId: string) =>
  request<{ status: string; payout: PayableWithdrawal['payout'] }>(`${base}/withdrawals/${id(withdrawalId)}/pay`, { method: 'POST', body: {} });
export const syncWithdrawalApi = (withdrawalId: string) =>
  request<{ status: string; payout: PayableWithdrawal['payout'] }>(`${base}/withdrawals/${id(withdrawalId)}/sync`, { method: 'POST', body: {} });
