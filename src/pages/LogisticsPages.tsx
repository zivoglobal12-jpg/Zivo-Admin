import React from 'react';
import { NavigationTab, Pickup } from '../types';
import { MOCK_PICKUPS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { Truck, MapPin, Phone, Calendar, User, Navigation, ShieldCheck, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { ShipmentFormModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface LogisticsPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedPickup: Pickup;
  setSelectedPickup: (pkp: Pickup) => void;
}

export const PickupManagementPage: React.FC<LogisticsPagesProps> = ({ setCurrentTab, setSelectedPickup }) => {
  const [pickups, setPickups] = React.useState<Pickup[]>(() => storageService.getLogistics());
  const [shipmentModalOpen, setShipmentModalOpen] = React.useState(false);
  const [editingPickup, setEditingPickup] = React.useState<Pickup | null>(null);
  const [deletingPickup, setDeletingPickup] = React.useState<Pickup | null>(null);

  const columns: Column<Pickup>[] = [
    {
      key: 'pickupId',
      header: 'Pickup ID',
      sortable: true,
      sortValue: (p) => p.pickupId,
      accessor: (p) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{p.pickupId}</span>,
    },
    {
      key: 'artistName',
      header: 'Artist Atelier',
      sortable: true,
      sortValue: (p) => p.artistName,
      accessor: (p) => <span className="font-semibold">{p.artistName}</span>,
    },
    {
      key: 'artworkTitle',
      header: 'Artwork Masterwork',
      sortable: true,
      sortValue: (p) => p.artworkTitle,
      accessor: (p) => (
        <div className="flex items-center gap-2">
          <SafeImage src={p.artworkImage} alt={p.artworkTitle} fallbackType="artwork" className="w-8 h-8 rounded-lg object-cover" />
          <span className="font-serif line-clamp-1">{p.artworkTitle}</span>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Studio Pickup Address',
      accessor: (p) => <span className="text-xs text-neutral-500 line-clamp-1">{p.address}</span>,
    },
    {
      key: 'driverName',
      header: 'Assigned Driver',
      accessor: (p) => <span className="font-semibold text-gold-600 dark:text-gold-400">{p.driverName}</span>,
    },
    {
      key: 'scheduledDate',
      header: 'Scheduled Date',
      sortable: true,
      sortValue: (p) => p.scheduledDate,
      accessor: (p) => <span className="font-mono text-xs">{p.scheduledDate}</span>,
    },
    {
      key: 'status',
      header: 'Transit Status',
      filterValues: ['assigned', 'in_progress', 'completed'],
      filterFn: (p, val) => p.status === val,
      accessor: (p) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Studio Pickup Logistics</h1>
          <p className="text-xs text-neutral-500">Coordinate climate-controlled physical artwork transportation across India.</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShipmentModalOpen(true)} className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
            <Truck size={16} /> Create Shipment / Schedule Pickup
          </button>
          <button onClick={() => toast.info('Logistics dispatch manifest generated!')} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2">
            Manifest PDF
          </button>
        </div>
      </div>

      <DataTable
        data={pickups}
        columns={columns}
        searchPlaceholder="Search pickups, drivers, studio addresses..."
        searchField={(p) => `${p.pickupId} ${p.artistName} ${p.artworkTitle} ${p.driverName}`}
        title="Physical Logistics Schedule"
        onRowClick={(p) => {
          setSelectedPickup(p);
          setCurrentTab('pickup-details');
        }}
        actions={(p) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedPickup(p);
                setCurrentTab('pickup-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Tracking Dossier"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingPickup(p)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Shipment"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingPickup(p)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Shipment"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Truck}
            title="No studio pickups scheduled yet"
            description="Schedule climate-controlled physical artwork transportation across India."
            actionLabel="Schedule Pickup"
            onAction={() => setShipmentModalOpen(true)}
          />
        }
      />

      <ShipmentFormModal
        isOpen={shipmentModalOpen}
        onClose={() => setShipmentModalOpen(false)}
        onSave={(data) => {
          const created: Pickup = {
            id: `PKP-${Math.floor(100 + Math.random() * 900)}`,
            pickupId: `PKP-2026-${Math.floor(10 + Math.random() * 90)}`,
            artworkTitle: data.artworkTitle || 'Artwork',
            artworkImage: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
            artistName: data.sellerName || 'Master Artist',
            address: data.pickupAddress || 'Jaipur Studio',
            driverName: data.courier || 'Blue Dart Secure',
            driverPhone: '+91 9823456789',
            vehicleNo: 'RJ-14-GA-8821',
            scheduledDate: data.pickupDate || '2026-08-25',
            status: data.status || 'pending',
            coordinates: { lat: 26.9124, lng: 75.7873 }
          };
          const updated = storageService.addPickup(created);
          setPickups(updated);
          toast.success('Shipment scheduled successfully.');
        }}
      />

      <ShipmentFormModal
        isOpen={!!editingPickup}
        onClose={() => setEditingPickup(null)}
        pickup={editingPickup}
        onSave={(updated) => {
          if (!editingPickup) return;
          const updatedList = storageService.updatePickup({ id: editingPickup.id, ...updated });
          setPickups(updatedList);
          setEditingPickup(null);
          toast.success('Shipment updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingPickup}
        onClose={() => setDeletingPickup(null)}
        title="Delete Shipment Pickup?"
        description={`Are you sure you want to delete pickup ${deletingPickup?.pickupId || ''} ("${deletingPickup?.artworkTitle || ''}")?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingPickup) return;
          const updatedList = storageService.deletePickup(deletingPickup.id);
          setPickups(updatedList);
          setDeletingPickup(null);
          toast.success('Shipment deleted successfully.');
        }}
      />
    </div>
  );
};

export const PickupDetailsPage: React.FC<LogisticsPagesProps> = ({ selectedPickup, setCurrentTab }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Pickup Tracking #{selectedPickup.pickupId}</h1>
          <p className="text-xs text-neutral-500">Driver: {selectedPickup.driverName} ({selectedPickup.vehicleNo})</p>
        </div>

        <button onClick={() => setCurrentTab('pickup-management')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Logistics Schedule
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <SafeImage src={selectedPickup.artworkImage} alt={selectedPickup.artworkTitle} fallbackType="artwork" className="w-16 h-16 rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-serif">{selectedPickup.artworkTitle}</h3>
              <p className="text-xs text-neutral-500">Artist Atelier: {selectedPickup.artistName}</p>
            </div>
          </div>
          <StatusBadge status={selectedPickup.status} size="md" />
        </div>

        {/* Interactive SVG Visual Map Placeholder */}
        <div className="relative aspect-[16/7] rounded-2xl bg-brand-50 dark:bg-neutral-900 overflow-hidden border border-neutral-200 dark:border-zinc-800 p-4 flex flex-col justify-between">
          {/* Simulated Map SVG graphic */}
          <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#4F46E5" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <path d="M 100 150 Q 300 50 600 200 T 900 100" fill="none" stroke="#4F46E5" strokeWidth="3" strokeDasharray="6,6" />
          </svg>

          <div className="relative z-10 flex justify-between items-start text-neutral-900 dark:text-white">
            <div className="p-3 rounded-xl bg-white/90 dark:bg-zinc-950/80 backdrop-blur border border-neutral-200 dark:border-zinc-800">
              <p className="text-[10px] text-neutral-500 dark:text-zinc-400 font-bold uppercase">Pickup Address</p>
              <p className="text-xs font-semibold mt-0.5">{selectedPickup.address}</p>
            </div>
            <span className="px-3 py-1 rounded-full gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
              <Navigation size={14} /> Vehicle En Route (GPS Live)
            </span>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-neutral-600 dark:text-zinc-300">
            <span>Vehicle No: <strong className="text-gold-600 dark:text-gold-400 font-mono">{selectedPickup.vehicleNo}</strong></span>
            <span>Driver Contact: <strong className="text-neutral-900 dark:text-white">{selectedPickup.driverPhone}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
