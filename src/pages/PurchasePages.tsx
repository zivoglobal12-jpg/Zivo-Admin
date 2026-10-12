import React, { useState } from 'react';
import { NavigationTab, Purchase } from '../types';
import { MOCK_PURCHASES } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { ShoppingBag, DollarSign, CheckCircle2, ShieldAlert, Truck, Warehouse, Eye, FileCheck, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { PurchaseOrderModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface PurchasePagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedPurchase: Purchase;
  setSelectedPurchase: (pur: Purchase) => void;
}

export const PurchasesPage: React.FC<PurchasePagesProps> = ({ setCurrentTab, setSelectedPurchase }) => {
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [purchases, setPurchases] = useState<Purchase[]>(() => storageService.getPurchases());
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [deletingPurchase, setDeletingPurchase] = useState<Purchase | null>(null);

  const columns: Column<Purchase>[] = [
    {
      key: 'purchaseId',
      header: 'Purchase ID',
      sortable: true,
      sortValue: (p) => p.purchaseId,
      accessor: (p) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{p.purchaseId}</span>,
    },
    {
      key: 'artworkTitle',
      header: 'Acquired Artwork',
      sortable: true,
      sortValue: (p) => p.artworkTitle,
      accessor: (p) => (
        <div className="flex items-center gap-3">
          <SafeImage src={p.artworkImage} alt={p.artworkTitle} fallbackType="artwork" className="w-9 h-9 rounded-lg object-cover" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white font-serif">{p.artworkTitle}</p>
            <p className="text-[11px] text-neutral-400">{p.artistName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Settled Amount',
      sortable: true,
      sortValue: (p) => p.amount,
      accessor: (p) => <span className="font-mono font-bold text-gold-600 dark:text-gold-400">₹{p.amount.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      filterValues: ['paid', 'pending', 'refunded'],
      filterFn: (p, val) => p.paymentStatus === val,
      accessor: (p) => <StatusBadge status={p.paymentStatus} />,
    },
    {
      key: 'pickupStatus',
      header: 'Logistics Pickup',
      filterValues: ['scheduled', 'picked_up', 'in_transit'],
      filterFn: (p, val) => p.pickupStatus === val,
      accessor: (p) => <StatusBadge status={p.pickupStatus} />,
    },
    {
      key: 'warehouseStatus',
      header: 'Vault Entry',
      filterValues: ['pending', 'received', 'inventoried'],
      filterFn: (p, val) => p.warehouseStatus === val,
      accessor: (p) => <StatusBadge status={p.warehouseStatus} />,
    },
    {
      key: 'status',
      header: 'Executive Status',
      filterValues: ['approved', 'pending_approval'],
      filterFn: (p, val) => p.status === val,
      accessor: (p) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Artwork Acquisition Purchases</h1>
          <p className="text-xs text-neutral-500">Track 20 settled physical art purchases and executive approval gates.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPoModalOpen(true)}
            className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
          >
            <ShoppingBag size={16} /> Create Purchase Order Form
          </button>
          <button
            onClick={() => setCurrentTab('purchase-approval')}
            className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2"
          >
            <FileCheck size={16} /> Approval Gate
          </button>
        </div>
      </div>

      <DataTable
        data={purchases}
        columns={columns}
        searchPlaceholder="Search purchases, IDs, artworks..."
        searchField={(p) => `${p.purchaseId} ${p.artworkTitle} ${p.artistName}`}
        title="Physical Acquisitions Ledger"
        onRowClick={(p) => {
          setSelectedPurchase(p);
          setCurrentTab('purchase-details');
        }}
        actions={(p) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedPurchase(p);
                setCurrentTab('purchase-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Purchase Order"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingPurchase(p)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Purchase Order"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingPurchase(p)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Purchase Order"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={ShoppingBag}
            title="No purchase orders created yet"
            description="Issue official purchase orders to acquire traditional masterworks directly from artisan guilds."
            actionLabel="Create Purchase Order"
            onAction={() => setPoModalOpen(true)}
          />
        }
      />

      <PurchaseOrderModal
        isOpen={poModalOpen}
        onClose={() => setPoModalOpen(false)}
        onSave={(newPo) => {
          const created: Purchase = {
            id: `PUR-${Math.floor(100 + Math.random() * 900)}`,
            purchaseId: newPo.purchaseId || newPo.poNumber || 'PO-2026-99',
            artworkId: 'ART-1001',
            artworkTitle: newPo.artworkTitle || 'Artwork',
            artworkImage: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            artistName: newPo.artistName || newPo.supplier || 'Master Guild',
            amount: Number(newPo.amount || newPo.totalAmount) || 95000,
            paymentStatus: 'pending',
            pickupStatus: 'unscheduled',
            warehouseStatus: 'pending',
            status: 'pending_approval',
            date: new Date().toISOString().slice(0, 10)
          };
          const updated = storageService.addPurchase(created);
          setPurchases(updated);
          toast.success('Purchase order created successfully.');
        }}
      />

      <PurchaseOrderModal
        isOpen={!!editingPurchase}
        onClose={() => setEditingPurchase(null)}
        po={editingPurchase}
        onSave={(updated) => {
          if (!editingPurchase) return;
          const updatedList = storageService.updatePurchase({ id: editingPurchase.id, ...updated });
          setPurchases(updatedList);
          setEditingPurchase(null);
          toast.success('Purchase order updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingPurchase}
        onClose={() => setDeletingPurchase(null)}
        title="Delete Purchase Order?"
        description={`Are you sure you want to delete PO ${deletingPurchase?.purchaseId || ''} ("${deletingPurchase?.artworkTitle || ''}")?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingPurchase) return;
          const updatedList = storageService.deletePurchase(deletingPurchase.id);
          setPurchases(updatedList);
          setDeletingPurchase(null);
          toast.success('Purchase order deleted successfully.');
        }}
      />
    </div>
  );
};

export const PurchaseDetailsPage: React.FC<PurchasePagesProps> = ({ selectedPurchase, setCurrentTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Purchase Dossier #{selectedPurchase.purchaseId}</h1>
          <p className="text-xs text-neutral-500">Acquired from {selectedPurchase.artistName}</p>
        </div>

        <button onClick={() => setCurrentTab('purchases')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Purchases Ledger
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <SafeImage src={selectedPurchase.artworkImage} alt={selectedPurchase.artworkTitle} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">{selectedPurchase.artworkTitle}</h3>
              <p className="text-xs text-neutral-500">Purchase Date: {selectedPurchase.date}</p>
            </div>
          </div>
          <StatusBadge status={selectedPurchase.status} size="md" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30">
            <p className="text-xs text-gold-600 font-bold">Settled Amount</p>
            <p className="text-xl font-bold font-mono text-gold-600 mt-1">₹{selectedPurchase.amount.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500 font-semibold">Payment Status</p>
            <StatusBadge status={selectedPurchase.paymentStatus} size="sm" />
          </div>
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500 font-semibold">Logistics Status</p>
            <StatusBadge status={selectedPurchase.pickupStatus} size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PurchaseApprovalPage: React.FC<PurchasePagesProps> = ({ setCurrentTab }) => {
  const pendingPurchases = MOCK_PURCHASES.filter(p => p.status === 'pending_approval');

  const handleApprove = (id: string) => {
    toast.success(`Purchase ${id} approved by Super Admin! Funds disbursed.`);
    setCurrentTab('purchases');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Executive Acquisition Approval Gate</h1>
        <p className="text-xs text-neutral-500">Authorize capital disbursement for negotiated physical artwork purchases.</p>
      </div>

      <div className="space-y-4">
        {pendingPurchases.length > 0 ? (
          pendingPurchases.map(p => (
            <div key={p.id} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <SafeImage src={p.artworkImage} alt={p.artworkTitle} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
                <div>
                  <span className="text-[10px] font-mono text-neutral-400">{p.purchaseId}</span>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">{p.artworkTitle}</h3>
                  <p className="text-xs text-neutral-500">Artist: {p.artistName} • Settled Price: <span className="font-mono font-bold text-gold-600">₹{p.amount.toLocaleString('en-IN')}</span></p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={() => toast.error('Purchase rejected')} className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-600 text-xs font-semibold hover:bg-rose-500 hover:text-white">
                  Reject Purchase
                </button>
                <button onClick={() => handleApprove(p.purchaseId)} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
                  <CheckCircle2 size={16} /> Authorize & Pay Artist
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-xs text-neutral-500">No purchases pending executive approval.</p>
        )}
      </div>
    </div>
  );
};
