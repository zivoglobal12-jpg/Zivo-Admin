import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Banknote, CheckCircle2, Eye, HandCoins, Info, RefreshCw, Send, X, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SafeImage } from '../components/common/SafeImage';
import { ErrorNotice, formatDateTime } from './BuyerCommercePages';
import {
  AppealStatus,
  PayableWithdrawal,
  PayoutAppeal,
  PayoutAppealSummary,
  approveAppealApi,
  fetchOpenWithdrawalsApi,
  fetchPayoutAppealSummaryApi,
  fetchPayoutAppealsApi,
  payWithdrawalApi,
  rejectAppealApi,
  requestAppealInfoApi,
  syncWithdrawalApi,
} from '../services/payoutAppealsApi';
import { actOnWithdrawalApi, revealWithdrawalBankApi } from '../services/opsApi';
import { useRoute } from '../services/router';
import { SkeletonList } from '../components/common/Skeleton';

/**
 * @route /payout-appeals (opened from Products)
 * 1. Unlock appeals: a seller asks to release the amount locked when the artwork went live.
 *    Approve → it moves to the seller's available balance.
 * 2. Withdrawal requests: the seller withdrew from the available balance (now reserved).
 *    Pay → RazorpayX sends the money to the seller's bank in one click.
 */

const PRIMARY =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-1.5 disabled:opacity-50';
const SECONDARY =
  'px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center justify-center gap-1.5 disabled:opacity-50';
const DANGER =
  'px-3 py-2 rounded-xl border border-rose-500/40 text-xs font-semibold text-rose-600 hover:bg-rose-500/5 flex items-center justify-center gap-1.5 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';
const CARD = 'rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4';

const inr = (v: number | null | undefined) => `₹${(Number(v) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const APPEAL_TONE: Record<AppealStatus, string> = {
  pending: 'bg-sky-500/10 text-sky-700',
  info_requested: 'bg-amber-500/10 text-amber-700',
  approved: 'bg-emerald-500/10 text-emerald-700',
  rejected: 'bg-rose-500/10 text-rose-700',
};
const APPEAL_LABEL: Record<AppealStatus, string> = {
  pending: 'Pending',
  info_requested: 'Info requested',
  approved: 'Approved',
  rejected: 'Rejected',
};
const WD_LABEL: Record<string, string> = {
  pending: 'Requested',
  under_review: 'Under review',
  approved: 'Approved',
  processing: 'Processing',
};

type Decision = { appeal: PayoutAppeal; kind: 'approve' | 'reject' | 'info' };

export const PayoutAppealsPage: React.FC<{ back?: () => void; title?: string }> = ({ back, title = 'Payout Appeals' }) => {
  // URL: ?view=withdrawals, ?status=approved (status=all shows every appeal; default pending).
  const route = useRoute();
  const tab: 'appeals' | 'withdrawals' = route.get('view') === 'withdrawals' ? 'withdrawals' : 'appeals';
  const setTab = (v: 'appeals' | 'withdrawals') => route.setQuery({ view: v === 'withdrawals' ? v : null });
  const statusParam = route.get('status', 'pending');
  const filter = (statusParam === 'all' ? '' : ['pending', 'approved', 'rejected', 'info_requested'].includes(statusParam) ? statusParam : 'pending') as AppealStatus | '';
  const setFilter = (v: AppealStatus | '') => route.setQuery({ status: v === 'pending' ? null : v || 'all' });
  const [summary, setSummary] = useState<PayoutAppealSummary | null>(null);
  const [appeals, setAppeals] = useState<PayoutAppeal[]>([]);
  const [withdrawals, setWithdrawals] = useState<PayableWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [paying, setPaying] = useState<PayableWithdrawal | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [s, a, w] = await Promise.all([fetchPayoutAppealSummaryApi(), fetchPayoutAppealsApi(filter), fetchOpenWithdrawalsApi()]);
    if (!s.success) setError(s.message || 'Payout appeals could not be loaded');
    if (s.success && s.data) setSummary(s.data);
    if (a.success) setAppeals(a.data || []);
    if (w.success) setWithdrawals(w.data || []);
    setLoading(false);
  }, [filter]);
  useEffect(() => {
    load();
  }, [load]);

  const sync = async (w: PayableWithdrawal) => {
    const res = await syncWithdrawalApi(w.id);
    if (!res.success) return toast.error(res.message || 'Could not read the payout status');
    toast.success(res.message || 'Status updated');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          {back ? (
            <button onClick={back} className="text-xs font-semibold text-neutral-500 hover:text-gold-600 flex items-center gap-1 mb-2">
              <ArrowLeft size={14} /> Products
            </button>
          ) : null}
          <h1 className="text-2xl font-serif font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <HandCoins className="text-gold-600" /> {title}
          </h1>
          <p className="text-sm text-neutral-500 mt-1 max-w-2xl">
            Sellers ask to unlock the amount credited when their artwork went live. Approved amounts move to their available balance; when they withdraw it,
            the request shows here to pay.
          </p>
        </div>
        <button onClick={load} className={SECONDARY}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Pending appeals" value={summary?.pending} onClick={() => (setTab('appeals'), setFilter('pending'))} active={tab === 'appeals' && filter === 'pending'} />
        <Stat label="Waiting for seller" value={summary?.infoRequested} onClick={() => (setTab('appeals'), setFilter('info_requested'))} active={tab === 'appeals' && filter === 'info_requested'} />
        <Stat label="Approved" value={summary?.approved} onClick={() => (setTab('appeals'), setFilter('approved'))} active={tab === 'appeals' && filter === 'approved'} />
        <Stat label="Withdrawal requests" value={summary?.openWithdrawals} onClick={() => setTab('withdrawals')} active={tab === 'withdrawals'} highlight />
      </div>

      {summary && !summary.payoutsEnabled ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-300 flex gap-2">
          <Info size={16} className="shrink-0" />
          <span>
            One-click RazorpayX payouts are not switched on yet (the server needs RAZORPAYX_ACCOUNT_NUMBER). Until then, pay from your bank and use “Mark
            as paid” with the bank UTR.
          </span>
        </div>
      ) : null}

      {error ? <ErrorNotice message={error} onRetry={load} /> : null}

      {tab === 'appeals' ? (
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {(['pending', 'info_requested', 'approved', 'rejected', ''] as const).map((s) => (
              <button
                key={s || 'all'}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  filter === s ? 'border-gold-500 bg-gold-500/10 text-gold-700' : 'border-neutral-200 dark:border-zinc-800 text-neutral-600'
                }`}
              >
                {s ? APPEAL_LABEL[s] : 'All'}
              </button>
            ))}
          </div>
          {loading && !appeals.length ? (
            <SkeletonList count={4} actions />
          ) : appeals.length ? (
            appeals.map((a) => <AppealCard key={a.id} appeal={a} decide={(kind) => setDecision({ appeal: a, kind })} />)
          ) : (
            <p className="py-12 text-center text-sm text-neutral-500">No appeals here.</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {loading && !withdrawals.length ? (
            <SkeletonList count={4} thumb={false} actions />
          ) : withdrawals.length ? (
            withdrawals.map((w) => (
              <WithdrawalCard key={w.id} w={w} payoutsEnabled={!!summary?.payoutsEnabled} pay={() => setPaying(w)} sync={() => sync(w)} />
            ))
          ) : (
            <p className="py-12 text-center text-sm text-neutral-500">No open withdrawal requests.</p>
          )}
        </div>
      )}

      {decision ? (
        <DecisionModal
          decision={decision}
          close={() => setDecision(null)}
          done={() => {
            setDecision(null);
            load();
          }}
        />
      ) : null}
      {paying ? (
        <PayModal
          w={paying}
          payoutsEnabled={!!summary?.payoutsEnabled}
          close={() => setPaying(null)}
          done={() => {
            setPaying(null);
            load();
          }}
        />
      ) : null}
    </div>
  );
};

const Stat: React.FC<{ label: string; value?: number; onClick: () => void; active: boolean; highlight?: boolean }> = ({ label, value, onClick, active, highlight }) => (
  <button
    onClick={onClick}
    className={`text-left p-3 rounded-2xl border transition-colors ${
      active ? 'border-gold-500 bg-gold-500/5' : 'border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-gold-500'
    }`}
  >
    <p className={LABEL}>{label}</p>
    <p className={`mt-1 text-xl font-bold ${highlight && value ? 'text-gold-600' : 'text-neutral-900 dark:text-white'}`}>{value ?? '—'}</p>
  </button>
);

const AppealCard: React.FC<{ appeal: PayoutAppeal; decide: (kind: Decision['kind']) => void }> = ({ appeal: a, decide }) => (
  <div className={`${CARD} flex flex-col md:flex-row gap-4`}>
    <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 dark:bg-zinc-800 shrink-0">
      {a.artwork?.imageUrl ? <SafeImage src={a.artwork.imageUrl} alt="" className="w-full h-full object-cover" /> : null}
    </div>
    <div className="flex-1 min-w-0 space-y-1">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">{a.artwork?.title || 'Artwork'}</p>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${APPEAL_TONE[a.status]}`}>{APPEAL_LABEL[a.status]}</span>
        <span className="text-[11px] text-neutral-400">{a.appealNumber}</span>
      </div>
      <p className="text-lg font-bold text-amber-600">{inr(a.amount)}</p>
      <p className="text-xs text-neutral-600 dark:text-neutral-300">
        {a.seller?.name || 'Seller'} · {a.seller?.phone || '—'}
      </p>
      {a.bank ? (
        <p className="text-xs text-neutral-500">
          {a.bank.accountHolder} · {a.bank.accountMasked} · {a.bank.ifsc}
          {a.bank.bankName ? ` · ${a.bank.bankName}` : ''}
        </p>
      ) : null}
      <p className="text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-line">
        <span className="font-semibold">Seller note:</span> {a.notes}
      </p>
      {a.adminRemarks ? (
        <p className="text-xs text-neutral-500">
          <span className="font-semibold">HandiMade:</span> {a.adminRemarks}
          {a.decidedBy ? ` — ${a.decidedBy}` : ''}
        </p>
      ) : null}
      <p className="text-[11px] text-neutral-400">
        Submitted {formatDateTime(a.createdAt)}
        {a.decidedAt ? ` · decided ${formatDateTime(a.decidedAt)}` : ''}
      </p>
    </div>
    {a.status === 'pending' ? (
      <div className="flex md:flex-col gap-2 md:w-40">
        <button className={PRIMARY} onClick={() => decide('approve')}>
          <CheckCircle2 size={14} /> Approve
        </button>
        <button className={SECONDARY} onClick={() => decide('info')}>
          <Info size={14} /> Request info
        </button>
        <button className={DANGER} onClick={() => decide('reject')}>
          <XCircle size={14} /> Reject
        </button>
      </div>
    ) : null}
  </div>
);

const WithdrawalCard: React.FC<{ w: PayableWithdrawal; payoutsEnabled: boolean; pay: () => void; sync: () => void }> = ({ w, payoutsEnabled, pay, sync }) => {
  const started = !!w.payout?.payoutId;
  return (
    <div className={`${CARD} flex flex-col md:flex-row gap-4 md:items-center`}>
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-bold text-neutral-900 dark:text-white">{w.seller?.name || 'Seller'}</p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700">{WD_LABEL[w.status] || w.status}</span>
          <span className="text-[11px] text-neutral-400">{w.requestNumber}</span>
        </div>
        <p className="text-lg font-bold text-neutral-900 dark:text-white">
          {inr(w.payable)} <span className="text-xs font-normal text-neutral-500">{w.fee ? `(requested ${inr(w.amount)}, fee ${inr(w.fee)})` : ''}</span>
        </p>
        <p className="text-xs text-neutral-500">
          {w.bank?.accountHolder} · {w.bank?.accountMasked} · {w.bank?.ifsc}
          {w.bank?.bankName ? ` · ${w.bank.bankName}` : ''} · {w.seller?.phone}
        </p>
        <p className="text-[11px] text-neutral-400">Requested {formatDateTime(w.createdAt)}</p>
        {started ? (
          <p className="text-[11px] text-neutral-500">
            RazorpayX {w.payout!.payoutId} · {w.payout!.status}
            {w.payout!.mode ? ` · ${w.payout!.mode}` : ''}
            {w.payout!.utr ? ` · UTR ${w.payout!.utr}` : ''}
            {w.payout!.failureReason ? ` · ${w.payout!.failureReason}` : ''}
          </p>
        ) : null}
      </div>
      <div className="flex md:flex-col gap-2 md:w-40">
        {started ? (
          <button className={SECONDARY} onClick={sync}>
            <RefreshCw size={14} /> Sync status
          </button>
        ) : (
          <button className={PRIMARY} onClick={pay}>
            <Send size={14} /> {payoutsEnabled ? 'Pay' : 'Pay / mark paid'}
          </button>
        )}
      </div>
    </div>
  );
};

const Modal: React.FC<{ title: string; close: () => void; children: React.ReactNode }> = ({ title, close, children }) => (
  <div className="fixed inset-0 z-50 bg-neutral-900/30 dark:bg-black/50 flex items-center justify-center p-4" onClick={close}>
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 p-5 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">{title}</h2>
        <button onClick={close} className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white" aria-label="Close">
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const DecisionModal: React.FC<{ decision: Decision; close: () => void; done: () => void }> = ({ decision, close, done }) => {
  const { appeal, kind } = decision;
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const required = kind !== 'approve';
  const valid = !required || note.trim().length >= 5;
  const title = kind === 'approve' ? 'Approve unlock' : kind === 'reject' ? 'Reject appeal' : 'Ask the seller for details';

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    const res =
      kind === 'approve'
        ? await approveAppealApi(appeal.id, note.trim() || undefined)
        : kind === 'reject'
          ? await rejectAppealApi(appeal.id, note.trim())
          : await requestAppealInfoApi(appeal.id, note.trim());
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'That did not work');
    toast.success(res.message || 'Done');
    done();
  };

  return (
    <Modal title={title} close={close}>
      <p className="text-sm text-neutral-600 dark:text-neutral-300">
        {appeal.artwork?.title} · <b>{inr(appeal.amount)}</b> · {appeal.seller?.name}
      </p>
      <p className="text-xs text-neutral-500">
        {kind === 'approve'
          ? 'The amount moves from locked to the seller’s available balance. They can then withdraw it.'
          : kind === 'reject'
            ? 'The amount stays locked. The seller sees your reason and can send a new request.'
            : 'The seller sees your message and can update and resubmit the request.'}
      </p>
      <div>
        <label className={LABEL}>
          {kind === 'approve' ? 'Note to seller (optional)' : kind === 'reject' ? 'Reason (required)' : 'What should the seller fix? (required)'}
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 500))}
          rows={3}
          className="mt-1 w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:border-gold-500"
        />
        {required && note.trim().length > 0 && !valid ? <p className="text-[11px] text-rose-600">At least 5 characters.</p> : null}
      </div>
      <div className="flex gap-2 justify-end">
        <button className={SECONDARY} onClick={close}>
          Cancel
        </button>
        <button className={kind === 'reject' ? DANGER : PRIMARY} onClick={submit} disabled={!valid || busy}>
          {busy ? 'Saving…' : title}
        </button>
      </div>
    </Modal>
  );
};

/** Pay: RazorpayX sends the payout with the seller's bank filled in. Without RazorpayX: pay from the bank, then enter the UTR. */
const PayModal: React.FC<{ w: PayableWithdrawal; payoutsEnabled: boolean; close: () => void; done: () => void }> = ({ w, payoutsEnabled, close, done }) => {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [full, setFull] = useState<{ accountHolder: string; accountNumber: string; ifsc: string; bankName: string } | null>(null);
  const [utr, setUtr] = useState('');

  const pay = async () => {
    if (!confirm || busy) return;
    setBusy(true);
    const res = await payWithdrawalApi(w.id);
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'The payout could not be started');
    toast.success(res.message || 'Payout started');
    done();
  };

  const reveal = async () => {
    const res = await revealWithdrawalBankApi(w.id);
    if (!res.success || !res.data) return toast.error(res.message || 'Bank details could not be shown');
    setFull(res.data);
  };

  const markPaid = async () => {
    const reference = utr.trim();
    if (reference.length < 6 || !confirm || busy) return;
    setBusy(true);
    if (w.status === 'pending' || w.status === 'under_review') {
      const ok = await actOnWithdrawalApi(w.id, 'approve', { remarks: 'Approved for payout' });
      if (!ok.success) {
        setBusy(false);
        return toast.error(ok.message || 'Could not approve the request');
      }
    }
    const res = await actOnWithdrawalApi(w.id, 'paid', { paymentReference: reference });
    setBusy(false);
    if (!res.success) return toast.error(res.message || 'Could not mark it paid');
    toast.success('Marked as paid');
    done();
  };

  return (
    <Modal title={payoutsEnabled ? 'Pay seller' : 'Pay seller from your bank'} close={close}>
      <div className="rounded-xl bg-neutral-50 dark:bg-zinc-950 p-3 space-y-1.5 text-sm">
        <Row label="Amount" value={<b className="text-lg">{inr(w.payable)}</b>} />
        <Row label="To" value={full?.accountHolder || w.bank?.accountHolder} />
        <Row label="Account" value={full?.accountNumber || w.bank?.accountMasked} />
        <Row label="IFSC" value={full?.ifsc || w.bank?.ifsc} />
        {w.bank?.bankName ? <Row label="Bank" value={w.bank.bankName} /> : null}
        <Row label="Mode" value={w.payable > 500000 ? 'NEFT' : 'IMPS'} />
        <Row label="Request" value={w.requestNumber} />
      </div>

      {payoutsEnabled ? (
        <p className="text-xs text-neutral-500">
          RazorpayX sends this from HandiMade’s RazorpayX account. The seller’s details are filled in automatically. The request is marked paid only after the bank
          confirms it (UTR); if the transfer fails the amount goes back to the seller’s wallet.
        </p>
      ) : (
        <>
          <p className="text-xs text-neutral-500">Transfer this amount from HandiMade’s bank, then enter the UTR the bank gives you.</p>
          {!full ? (
            <button className={SECONDARY} onClick={reveal}>
              <Eye size={14} /> Show full account number
            </button>
          ) : null}
          <div>
            <label className={LABEL}>Bank UTR / reference</label>
            <input
              value={utr}
              onChange={(e) => setUtr(e.target.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 30))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:border-gold-500"
            />
          </div>
        </>
      )}

      <label className="flex items-start gap-2 text-xs cursor-pointer">
        <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-0.5 accent-amber-600" />
        {payoutsEnabled
          ? `Send ${inr(w.payable)} to ${w.bank?.accountHolder} now.`
          : `I have transferred ${inr(w.payable)} to ${w.bank?.accountHolder} and the UTR above is correct.`}
      </label>

      <div className="flex gap-2 justify-end">
        <button className={SECONDARY} onClick={close}>
          Cancel
        </button>
        {payoutsEnabled ? (
          <button className={PRIMARY} onClick={pay} disabled={!confirm || busy}>
            <Banknote size={14} /> {busy ? 'Sending…' : `Pay ${inr(w.payable)}`}
          </button>
        ) : (
          <button className={PRIMARY} onClick={markPaid} disabled={!confirm || busy || utr.trim().length < 6}>
            <CheckCircle2 size={14} /> {busy ? 'Saving…' : 'Mark as paid'}
          </button>
        )}
      </div>
    </Modal>
  );
};

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between gap-3">
    <span className="text-neutral-500 text-xs">{label}</span>
    <span className="font-semibold text-neutral-900 dark:text-white text-right break-all">{value || '—'}</span>
  </div>
);
