import React from 'react';
import { NavigationTab, InventoryItem } from '../types';
import { MOCK_INVENTORY } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { Package, QrCode, Warehouse, Layers, DollarSign, Download, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { InventoryItemModal, StockAdjustmentModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface InventoryPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedInventory: InventoryItem;
  setSelectedInventory: (item: InventoryItem) => void;
}

export const InventoryPage: React.FC<InventoryPagesProps> = ({ setCurrentTab, setSelectedInventory }) => {
  const [items, setItems] = React.useState<InventoryItem[]>(() => storageService.getInventory());
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = React.useState<InventoryItem | null>(null);

  const columns: Column<InventoryItem>[] = [
    {
      key: 'sku',
      header: 'Vault SKU Code',
      sortable: true,
      sortValue: (i) => i.sku,
      accessor: (i) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{i.sku}</span>,
    },
    {
      key: 'artworkTitle',
      header: 'Stored Masterwork',
      sortable: true,
      sortValue: (i) => i.artworkTitle,
      accessor: (i) => (
        <div className="flex items-center gap-3">
          <SafeImage src={i.artworkImage} alt={i.artworkTitle} fallbackType="artwork" className="w-8 h-8 rounded-lg object-cover" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white font-serif line-clamp-1">{i.artworkTitle}</p>
            <p className="text-[11px] text-neutral-400">{i.artistName}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'warehouseName',
      header: 'Warehouse Vault',
      sortable: true,
      sortValue: (i) => i.warehouseName,
      accessor: (i) => <span className="text-xs text-neutral-600 dark:text-neutral-300">{i.warehouseName}</span>,
    },
    {
      key: 'shelfCode',
      header: 'Shelf Unit',
      sortable: true,
      sortValue: (i) => i.shelfCode,
      accessor: (i) => <span className="font-mono font-semibold text-gold-600 dark:text-gold-400">{i.shelfCode}</span>,
    },
    {
      key: 'condition',
      header: 'Physical Condition',
      accessor: (i) => <span className="text-xs capitalize font-semibold text-emerald-600">{i.condition.replace(/_/g, ' ')}</span>,
    },
    {
      key: 'purchasePrice',
      header: 'Acquisition Cost',
      sortable: true,
      sortValue: (i) => i.purchasePrice,
      accessor: (i) => <span className="font-mono">₹{i.purchasePrice.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'currentValue',
      header: 'Current Valuation',
      sortable: true,
      sortValue: (i) => i.currentValue,
      accessor: (i) => <span className="font-mono font-bold text-gold-600">₹{i.currentValue.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'status',
      header: 'Inventory Status',
      filterValues: ['in_stock', 'allocated', 'dispatched', 'sold'],
      filterFn: (i, val) => i.status === val,
      accessor: (i) => <StatusBadge status={i.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Vault Inventory (SKUs)</h1>
          <p className="text-xs text-neutral-500">100 cataloged physical artwork inventory items stored in SELL vaults.</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setIsAddOpen(true)} className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
            <Package size={16} /> Add Inventory Item
          </button>
          <button onClick={() => toast.success('Barcode scan ready!')} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2">
            <QrCode size={16} /> Scan Tag
          </button>
        </div>
      </div>

      <DataTable
        data={items}
        columns={columns}
        searchPlaceholder="Search SKUs, titles, shelves, warehouses..."
        searchField={(i) => `${i.sku} ${i.artworkTitle} ${i.warehouseName} ${i.shelfCode}`}
        title="Vault Inventory Register"
        onRowClick={(i) => {
          setSelectedInventory(i);
          setCurrentTab('inventory-details');
        }}
        actions={(i) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedInventory(i);
                setCurrentTab('inventory-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Item Dossier"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingItem(i)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Inventory Item"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingItem(i)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Inventory Item"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Package}
            title="No vault inventory items logged yet"
            description="Catalog physical artworks in climate-controlled storage vaults with unique SKU barcodes."
            actionLabel="Add Inventory Item"
            onAction={() => setIsAddOpen(true)}
          />
        }
      />

      <InventoryItemModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={(newItem) => {
          const created: InventoryItem = {
            id: `INV-${Math.floor(100 + Math.random() * 900)}`,
            sku: newItem.sku || 'SKU-NEW',
            artworkId: 'ART-1001',
            artworkTitle: newItem.artworkTitle || 'Untitled',
            artworkImage: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            artistName: 'Master Artisan',
            warehouseName: newItem.warehouse || 'Jaipur Hub',
            shelfCode: newItem.location || 'Vault A',
            condition: 'pristine',
            purchasePrice: 45000,
            currentValue: 60000,
            status: newItem.status as any || 'in_stock',
            dateAdded: new Date().toISOString().slice(0, 10),
            qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SELL-SKU'
          };
          const updated = storageService.addInventoryItem(created);
          setItems(updated);
          toast.success('Inventory item added successfully.');
        }}
      />

      <InventoryItemModal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        item={editingItem}
        onSave={(updated) => {
          if (!editingItem) return;
          const updatedList = storageService.updateInventoryItem({ id: editingItem.id, ...updated });
          setItems(updatedList);
          setEditingItem(null);
          toast.success('Inventory item updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        title="Delete Inventory Item?"
        description={`Are you sure you want to delete SKU ${deletingItem?.sku || ''} ("${deletingItem?.artworkTitle || ''}")?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingItem) return;
          const updatedList = storageService.deleteInventoryItem(deletingItem.id);
          setItems(updatedList);
          setDeletingItem(null);
          toast.success('Inventory item deleted successfully.');
        }}
      />
    </div>
  );
};

export const InventoryDetailsPage: React.FC<InventoryPagesProps> = ({ selectedInventory, setCurrentTab }) => {
  const [adjustOpen, setAdjustOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl font-mono text-neutral-900 dark:text-white">{selectedInventory.sku}</h1>
          <p className="text-xs text-neutral-500">Vault Location: {selectedInventory.warehouseName} ({selectedInventory.shelfCode})</p>
        </div>

        <button onClick={() => setCurrentTab('inventory')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Inventory SKUs
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-neutral-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <SafeImage src={selectedInventory.artworkImage} alt={selectedInventory.artworkTitle} fallbackType="artwork" className="w-20 h-20 rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">{selectedInventory.artworkTitle}</h3>
              <p className="text-xs text-neutral-500">Artist: {selectedInventory.artistName}</p>
              <div className="mt-2">
                <StatusBadge status={selectedInventory.status} />
              </div>
            </div>
          </div>

          {/* Generated QR Code Visualizer */}
          <div className="p-3 bg-white rounded-2xl border border-neutral-200 shadow-sm flex flex-col items-center">
            <img src={selectedInventory.qrCodeUrl} alt="QR Code" className="w-24 h-24 object-contain" />
            <span className="text-[9px] font-mono font-bold text-neutral-600 mt-1">SELL QR TAG</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <p className="text-xs text-neutral-500">Original Acquisition Cost</p>
            <p className="text-xl font-bold font-mono text-neutral-900 dark:text-white mt-1">₹{selectedInventory.purchasePrice.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-4 rounded-2xl bg-gold-500/10 border border-gold-500/30">
            <p className="text-xs text-gold-600 font-bold">Current Market Valuation</p>
            <p className="text-xl font-bold font-mono text-gold-600 mt-1">₹{selectedInventory.currentValue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => setAdjustOpen(true)}
            className="flex-1 py-2.5 rounded-xl border border-gold-500 text-gold-600 font-bold text-xs hover:bg-gold-500 hover:text-white transition-colors"
          >
            Adjust Stock Qty (+/-)
          </button>
          <button
            onClick={() => setEditOpen(true)}
            className="flex-1 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium"
          >
            Edit Inventory Item
          </button>
        </div>
      </div>

      <StockAdjustmentModal
        isOpen={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        item={selectedInventory}
        onAdjust={(qty) => {
          selectedInventory.currentValue = qty;
        }}
      />

      <InventoryItemModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        item={selectedInventory}
        onSave={(data) => {
          Object.assign(selectedInventory, data);
        }}
      />
    </div>
  );
};
