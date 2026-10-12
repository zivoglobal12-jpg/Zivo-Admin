import React from 'react';
import { NavigationTab, Payment } from '../types';
import { MOCK_PAYMENTS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatsCard } from '../components/common/StatsCard';
import { CreditCard, DollarSign, Download, CheckCircle2, FileText, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { RecordPaymentModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface PaymentPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedPayment: Payment;
  setSelectedPayment: (pay: Payment) => void;
}

export const PaymentsDashboardPage: React.FC<PaymentPagesProps> = ({ setCurrentTab, setSelectedPayment }) => {
  const [recordModalOpen, setRecordModalOpen] = React.useState(false);
  const [payments, setPayments] = React.useState<Payment[]>(() => storageService.getPayments());
  const [editingPayment, setEditingPayment] = React.useState<Payment | null>(null);
  const [deletingPayment, setDeletingPayment] = React.useState<Payment | null>(null);
  const columns: Column<Payment>[] = [
    {
      key: 'transactionId',
      header: 'Transaction Reference',
      sortable: true,
      sortValue: (p) => p.transactionId,
      accessor: (p) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{p.transactionId}</span>,
    },
    {
      key: 'artistName',
      header: 'Beneficiary Artist',
      sortable: true,
      sortValue: (p) => p.artistName,
      accessor: (p) => <span className="font-semibold">{p.artistName}</span>,
    },
    {
      key: 'artworkTitle',
      header: 'Acquired Artwork',
      sortable: true,
      sortValue: (p) => p.artworkTitle,
      accessor: (p) => <span className="text-neutral-600 dark:text-neutral-300 font-serif line-clamp-1">{p.artworkTitle}</span>,
    },
    {
      key: 'amount',
      header: 'Payout Amount',
      sortable: true,
      sortValue: (p) => p.amount,
      accessor: (p) => <span className="font-mono font-bold text-gold-600 dark:text-gold-400">₹{p.amount.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'paymentMethod',
      header: 'Payment Method',
      accessor: (p) => <span className="text-xs text-neutral-500">{p.paymentMethod}</span>,
    },
    {
      key: 'status',
      header: 'Settlement Status',
      filterValues: ['completed', 'pending', 'failed'],
      filterFn: (p, val) => p.status === val,
      accessor: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'date',
      header: 'Disbursement Date',
      sortable: true,
      sortValue: (p) => p.date,
      accessor: (p) => <span className="text-xs text-neutral-400">{p.date}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Financial Payments Dashboard</h1>
          <p className="text-xs text-neutral-500">Track 30 NEFT/RTGS and UPI artist payout disbursements across India.</p>
        </div>

        <button onClick={() => setRecordModalOpen(true)} className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
          <CreditCard size={16} /> Record Payment Form
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Paid" value="₹43.6 Lakh" change="+22%" isPositive={true} icon={DollarSign} subtitle="30 completed payouts" />
        <StatsCard title="Pending Disbursement" value="₹4.9 Lakh" change="5 Items" isPositive={true} icon={CreditCard} subtitle="Awaiting bank clearance" />
        <StatsCard title="Failed Transactions" value="₹45,000" change="1 Retry" isPositive={false} icon={CreditCard} subtitle="Incorrect IFSC / details" />
        <StatsCard title="Refunds & Reversals" value="₹0" change="0%" isPositive={true} icon={CreditCard} subtitle="Zero active dispute reversals" />
      </div>

      <DataTable
        data={payments}
        columns={columns}
        searchPlaceholder="Search transactions, ref IDs, artists..."
        searchField={(p) => `${p.transactionId} ${p.artistName} ${p.artworkTitle} ${p.bankRef}`}
        title="Artist Payout Transactions Ledger"
        onRowClick={(p) => {
          setSelectedPayment(p);
          setCurrentTab('payment-details');
        }}
        actions={(p) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedPayment(p);
                setCurrentTab('payment-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Payment Dossier"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingPayment(p)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Payment Record"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingPayment(p)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Payment Record"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={CreditCard}
            title="No payout transactions recorded yet"
            description="Log NEFT/RTGS wire and UPI artist payout disbursements to populate the ledger."
            actionLabel="Record Payment"
            onAction={() => setRecordModalOpen(true)}
          />
        }
      />

      <RecordPaymentModal
        isOpen={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        onRecord={(newPay) => {
          const created: Payment = {
            id: `PAY-${Math.floor(100 + Math.random() * 900)}`,
            transactionId: newPay.transactionId || newPay.txnId || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
            artistName: newPay.artistName || newPay.sellerName || 'Master Artist',
            artworkTitle: newPay.artworkTitle || 'Artwork',
            amount: Number(newPay.amount) || 100000,
            paymentMethod: newPay.paymentMethod || 'NEFT Wire',
            status: 'completed',
            date: new Date().toISOString().slice(0, 10),
            bankRef: `BNK-REF-${Math.floor(100000 + Math.random() * 900000)}`
          };
          const updated = storageService.addPayment(created);
          setPayments(updated);
          toast.success('Payment recorded successfully.');
        }}
      />

      <RecordPaymentModal
        isOpen={!!editingPayment}
        onClose={() => setEditingPayment(null)}
        payment={editingPayment}
        onRecord={(updated) => {
          if (!editingPayment) return;
          const updatedList = storageService.updatePayment({ id: editingPayment.id, ...updated });
          setPayments(updatedList);
          setEditingPayment(null);
          toast.success('Payment record updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingPayment}
        onClose={() => setDeletingPayment(null)}
        title="Delete Payment Record?"
        description={`Are you sure you want to delete payment ${deletingPayment?.transactionId || ''} (₹${deletingPayment?.amount.toLocaleString('en-IN') || 0})?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingPayment) return;
          const updatedList = storageService.deletePayment(deletingPayment.id);
          setPayments(updatedList);
          setDeletingPayment(null);
          toast.success('Payment record deleted successfully.');
        }}
      />
    </div>
  );
};

export const PaymentDetailsPage: React.FC<PaymentPagesProps> = ({ selectedPayment, setCurrentTab }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Payment Receipt #{selectedPayment.transactionId}</h1>
          <p className="text-xs text-neutral-500">Bank Ref: {selectedPayment.bankRef}</p>
        </div>

        <button onClick={() => setCurrentTab('payments-dashboard')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Payments Dashboard
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-zinc-800">
          <div>
            <p className="text-xs text-neutral-500">Beneficiary Artist</p>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">{selectedPayment.artistName}</h3>
          </div>
          <StatusBadge status={selectedPayment.status} size="md" />
        </div>

        <div className="p-6 rounded-2xl bg-gold-500/10 border border-gold-500/30 text-center space-y-1">
          <p className="text-xs font-bold text-gold-600 uppercase">Total Settled Disbursement</p>
          <p className="text-3xl font-bold font-mono text-gold-600">₹{selectedPayment.amount.toLocaleString('en-IN')}</p>
        </div>

        <div className="space-y-3 text-xs text-neutral-600 dark:text-neutral-300">
          <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-zinc-800">
            <span>Artwork Acquired:</span>
            <span className="font-bold text-neutral-900 dark:text-white font-serif">{selectedPayment.artworkTitle}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-zinc-800">
            <span>Payment Channel:</span>
            <span className="font-mono font-semibold">{selectedPayment.paymentMethod}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-zinc-800">
            <span>Bank Reference No:</span>
            <span className="font-mono font-bold text-gold-600">{selectedPayment.bankRef}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-neutral-100 dark:border-zinc-800">
            <span>Disbursement Date:</span>
            <span className="font-mono">{selectedPayment.date}</span>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button onClick={() => toast.success('Payment receipt PDF downloaded!')} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2">
            <Download size={14} /> Export Printable Official Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
