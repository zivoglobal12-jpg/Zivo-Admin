import React, { useState } from 'react';
import { NavigationTab, Warehouse } from '../types';
import { MOCK_WAREHOUSES } from '../mock/sellData';
import { StatsCard } from '../components/common/StatsCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { Warehouse as WarehouseIcon, Package, MapPin, CheckCircle2, Layers, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { WarehouseFormModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface WarehousePagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedWarehouse: Warehouse;
  setSelectedWarehouse: (wh: Warehouse) => void;
}

export const WarehouseDashboardPage: React.FC<WarehousePagesProps> = ({ setCurrentTab, setSelectedWarehouse }) => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => storageService.getWarehouses());
  const [addWhModalOpen, setAddWhModalOpen] = useState(false);
  const [editingWh, setEditingWh] = useState<Warehouse | null>(null);
  const [deletingWh, setDeletingWh] = useState<Warehouse | null>(null);

  const totalCap = warehouses.reduce((acc, w) => acc + (w.capacity || 0), 0);
  const totalOcc = warehouses.reduce((acc, w) => acc + (w.occupied || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">SELL Vaults & Warehouse Network</h1>
          <p className="text-xs text-neutral-500">High-security climate-controlled physical art vaults across India.</p>
        </div>

        <button
          onClick={() => setAddWhModalOpen(true)}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
        >
          <WarehouseIcon size={16} /> Add Storage Warehouse Vault
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Warehouses" value={`${warehouses.length} Vaults`} change="Active Vaults" isPositive={true} icon={WarehouseIcon} subtitle="Storage facilities" />
        <StatsCard title="Total Capacity" value={`${totalCap.toLocaleString('en-IN')} Units`} change="Capacity" isPositive={true} icon={Package} subtitle="Climate-controlled shelving" />
        <StatsCard title="Occupied Space" value={`${totalOcc.toLocaleString('en-IN')} Units`} change="Occupied" isPositive={true} icon={Layers} subtitle="Cataloged physical items" />
        <StatsCard title="Available Capacity" value={`${(totalCap - totalOcc).toLocaleString('en-IN')} Slots`} change="Available" isPositive={true} icon={CheckCircle2} subtitle="Ready for incoming artwork" />
      </div>

      {/* Vault List Grid */}
      {warehouses.length === 0 ? (
        <EmptyState
          icon={WarehouseIcon}
          title="No warehouse vaults registered yet"
          description="Register climate-controlled physical art storage facilities to manage vault capacity."
          actionLabel="Add Warehouse Vault"
          onAction={() => setAddWhModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {warehouses.map((wh) => {
            const pct = Math.round((wh.occupied / wh.capacity) * 100) || 0;

            return (
              <div
                key={wh.id}
                onClick={() => {
                  setSelectedWarehouse(wh);
                  setCurrentTab('warehouse-details');
                }}
                className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft hover:shadow-card-hover cursor-pointer hover:border-gold-500 transition-all space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-neutral-400">{wh.id}</span>
                  <StatusBadge status={wh.status} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">{wh.name}</h3>
                  <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                    <MapPin size={12} className="text-gold-500" /> {wh.location}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-neutral-500">Vault Capacity</span>
                    <span className="font-mono text-gold-600 dark:text-gold-400">{wh.occupied} / {wh.capacity} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full gold-gradient-bg" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-100 dark:border-zinc-800 flex justify-between items-center text-xs text-neutral-500">
                  <span>Manager: <strong className="text-neutral-900 dark:text-white">{wh.manager}</strong></span>
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setEditingWh(wh)}
                      className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
                      title="Edit Vault"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => setDeletingWh(wh)}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
                      title="Delete Vault"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <WarehouseFormModal
        isOpen={addWhModalOpen}
        onClose={() => setAddWhModalOpen(false)}
        onSave={(newWh) => {
          const created: Warehouse = {
            id: newWh.code || `WH-${Math.floor(100 + Math.random() * 900)}`,
            name: newWh.name || 'New Vault',
            location: newWh.location || 'India',
            capacity: Number(newWh.capacity) || 200,
            occupied: 0,
            available: Number(newWh.capacity) || 200,
            status: 'active',
            manager: newWh.manager || 'Vault Director',
            contact: '+91 9800000000',
            shelves: [
              { code: 'A-01', capacity: 50, used: 0 },
              { code: 'B-01', capacity: 50, used: 0 }
            ]
          };
          const updated = storageService.addWarehouse(created);
          setWarehouses(updated);
          toast.success('Warehouse vault added successfully.');
        }}
      />

      <WarehouseFormModal
        isOpen={!!editingWh}
        onClose={() => setEditingWh(null)}
        wh={editingWh}
        onSave={(updated) => {
          if (!editingWh) return;
          const updatedList = storageService.updateWarehouse({ id: editingWh.id, ...updated });
          setWarehouses(updatedList);
          setEditingWh(null);
          toast.success('Warehouse vault updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingWh}
        onClose={() => setDeletingWh(null)}
        title="Delete Warehouse Vault?"
        description={`Are you sure you want to delete vault "${deletingWh?.name || ''}" (${deletingWh?.id || ''})?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingWh) return;
          const updatedList = storageService.deleteWarehouse(deletingWh.id);
          setWarehouses(updatedList);
          setDeletingWh(null);
          toast.success('Warehouse vault deleted successfully.');
        }}
      />
    </div>
  );
};

export const WarehouseListPage: React.FC<WarehousePagesProps> = ({ setCurrentTab, setSelectedWarehouse }) => {
  return <WarehouseDashboardPage setCurrentTab={setCurrentTab} selectedWarehouse={MOCK_WAREHOUSES[0]} setSelectedWarehouse={setSelectedWarehouse} />;
};

export const WarehouseDetailsPage: React.FC<WarehousePagesProps> = ({ selectedWarehouse, setCurrentTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">{selectedWarehouse.name}</h1>
          <p className="text-xs text-neutral-500">{selectedWarehouse.location} • Manager: {selectedWarehouse.manager}</p>
        </div>

        <button onClick={() => setCurrentTab('warehouse-dashboard')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Vaults List
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">Vault Shelving & Section Matrix</h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {selectedWarehouse.shelves.map((sh) => (
            <div key={sh.code} className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 space-y-2">
              <span className="text-xs font-mono font-bold text-gold-600">{sh.code}</span>
              <p className="text-sm font-bold text-neutral-900 dark:text-white font-mono">{sh.used} / {sh.capacity}</p>
              <div className="w-full h-1.5 rounded-full bg-neutral-200 dark:bg-zinc-700 overflow-hidden">
                <div className="h-full gold-gradient-bg" style={{ width: `${(sh.used / sh.capacity) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
