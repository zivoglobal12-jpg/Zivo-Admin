import React, { useState, useEffect } from 'react';
import { 
  Artwork, 
  Seller, 
  Reviewer, 
  Offer, 
  Purchase, 
  Payment, 
  Pickup, 
  Warehouse, 
  InventoryItem, 
  SupportTicket, 
  Staff 
} from '../../types';
import { storageService } from '../../services/storageService';
import { 
  FormField, 
  TextInput, 
  NumberInput, 
  Select, 
  SearchableSelect, 
  MultiSelect, 
  DatePicker, 
  FileUpload, 
  ImageUpload, 
  Textarea, 
  Checkbox, 
  RadioGroup, 
  Toggle, 
  FormSection, 
  FormActions, 
  ValidationMessage, 
  SuccessMessage, 
  ConfirmationModal 
} from './FormComponents';
import { 
  X, 
  Palette, 
  ShieldCheck, 
  Filter, 
  Download, 
  Package, 
  Truck, 
  DollarSign, 
  Tag, 
  CreditCard, 
  Calculator, 
  ShoppingBag, 
  FileSpreadsheet, 
  Star, 
  UserCheck, 
  Building2, 
  UserPlus, 
  Settings as SettingsIcon, 
  Warehouse as WarehouseIcon,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Helper wrapper for modal dialogs
const FormModal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode; maxWidth?: string }> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidth = 'max-w-2xl'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
      <div className={`bg-white dark:bg-zinc-900 rounded-3xl ${maxWidth} w-full border border-neutral-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col`}>
        {/* Header */}
        <div className="p-5 border-b border-neutral-100 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-neutral-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-10 h-10 rounded-2xl bg-gold-500/10 text-gold-600 flex items-center justify-center font-bold">
                {icon}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h2>
              {subtitle && <p className="text-xs text-neutral-400">{subtitle}</p>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

// ====================================================
// 1. ARTWORK MANAGEMENT FORMS
// ====================================================
export const ArtworkFormModal: React.FC<ModalProps & { artwork?: Artwork | null; onSave: (art: Partial<Artwork>) => void }> = ({
  isOpen,
  onClose,
  artwork,
  onSave
}) => {
  const isEdit = !!artwork;

  const [title, setTitle] = useState(artwork?.title || '');
  const [artistName, setArtistName] = useState(artwork?.artistName || 'Meera Sharma');
  const [category, setCategory] = useState(artwork?.category || 'Miniature Painting');
  const [medium, setMedium] = useState(artwork?.medium || 'Natural Pigments on Wasli Paper');
  const [year, setYear] = useState<number | ''>(artwork?.year ? parseInt(artwork.year) : 2025);
  const [dimensions, setDimensions] = useState(artwork?.dimensions || '12 x 18 in');
  const [description, setDescription] = useState(artwork?.description || '');
  const [imageUrl, setImageUrl] = useState<string | File | null>(artwork?.imageUrl || null);
  const [videoUrl, setVideoUrl] = useState<string | File | null>(artwork?.videoUrl || null);
  const [provenance, setProvenance] = useState(artwork?.provenance || 'Acquired directly from Jaipur Royal Court Guild Artisan');
  const [authenticityCert, setAuthenticityCert] = useState<File | string | null>('Cert_Authenticity_Physical.pdf');
  const [condition, setCondition] = useState('Pristine Heritage Condition');
  const [location, setLocation] = useState('Jaipur Studio Vault A-14');
  const [currentOwner, setCurrentOwner] = useState(artwork?.artistName || 'Meera Sharma');
  const [expectedPrice, setExpectedPrice] = useState<number | ''>(artwork?.expectedPrice || 75000);
  const [sellingPrice, setSellingPrice] = useState<number | ''>(artwork?.sellOffer || artwork?.expectedPrice || 85000);
  const [status, setStatus] = useState<string>(artwork?.status || 'submitted');
  const [featured, setFeatured] = useState<boolean>(true);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (artwork) {
      setTitle(artwork.title);
      setArtistName(artwork.artistName);
      setCategory(artwork.category);
      setMedium(artwork.medium);
      setYear(parseInt(artwork.year) || 2025);
      setDimensions(artwork.dimensions);
      setDescription(artwork.description);
      setImageUrl(artwork.imageUrl);
      setVideoUrl(artwork.videoUrl || null);
      setExpectedPrice(artwork.expectedPrice);
      setSellingPrice(artwork.sellOffer || artwork.expectedPrice);
      setStatus(artwork.status);
    }
  }, [artwork]);

  const handleReset = () => {
    setTitle('');
    setArtistName('Meera Sharma');
    setCategory('Miniature Painting');
    setMedium('');
    setYear(2025);
    setDimensions('');
    setDescription('');
    setImageUrl(null);
    setVideoUrl(null);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Artwork title is required';
    if (!artistName.trim()) newErrors.artistName = 'Artist name is required';
    if (!category) newErrors.category = 'Category selection is required';
    if (!sellingPrice || Number(sellingPrice) <= 0) newErrors.sellingPrice = 'Valid selling price is required';
    if (!imageUrl) newErrors.imageUrl = 'Artwork image is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      onSave({
        title,
        artistName,
        category,
        medium,
        year: year ? year.toString() : '2025',
        dimensions,
        description,
        imageUrl: typeof imageUrl === 'string' ? imageUrl : 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
        videoUrl: typeof videoUrl === 'string' ? videoUrl : (videoUrl ? 'https://www.w3schools.com/html/mov_bbb.mp4' : undefined),
        expectedPrice: Number(expectedPrice) || 50000,
        sellOffer: Number(sellingPrice) || 60000,
        status: status as any,
        provenance
      });
      setLoading(false);
      onClose();
      toast.success(isEdit ? 'Artwork details updated!' : 'New artwork registered successfully!');
    }, 600);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Artwork: ${artwork.title}` : 'Add New Artwork'}
      subtitle="Register masterwork into physical inventory catalog"
      icon={<Palette size={20} />}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {Object.keys(errors).length > 0 && (
          <ValidationMessage message="Please resolve all highlighted fields before submitting." />
        )}

        <FormSection title="Artwork Basics" subtitle="General catalog title and creator info">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Artwork Title" required error={errors.title}>
              <TextInput
                value={title}
                onChange={setTitle}
                placeholder="e.g. Maharana Pratap Royal Procession"
                error={errors.title}
              />
            </FormField>

            <FormField label="Artist / Master Artisan" required error={errors.artistName}>
              <TextInput
                value={artistName}
                onChange={setArtistName}
                placeholder="e.g. Meera Sharma"
                error={errors.artistName}
              />
            </FormField>

            <FormField label="Artwork Category" required error={errors.category}>
              <Select
                value={category}
                onChange={setCategory}
                options={[
                  'Miniature Painting',
                  'Tanjore Art',
                  'Madhubani',
                  'Marble Sculpture',
                  'Pichwai',
                  'Contemporary Canvas',
                  'Kalamkari',
                  'Pattachitra'
                ]}
              />
            </FormField>

            <FormField label="Medium / Materials Used">
              <TextInput
                value={medium}
                onChange={setMedium}
                placeholder="e.g. 24K Gold Leaf & Stone Color on Teak"
              />
            </FormField>

            <FormField label="Year Created">
              <NumberInput
                value={year}
                onChange={setYear}
                min={1700}
                max={2026}
                placeholder="2025"
              />
            </FormField>

            <FormField label="Dimensions (H x W x D)">
              <TextInput
                value={dimensions}
                onChange={setDimensions}
                placeholder="e.g. 24 x 36 in"
              />
            </FormField>
          </div>

          <FormField label="Artwork Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe heritage lineage, color palettes, and artistic significance..."
              maxLength={500}
            />
          </FormField>
        </FormSection>

        <FormSection title="Media & Documentation" subtitle="Visual assets and physical authentication certificates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Artwork Image (Primary)" required error={errors.imageUrl}>
              <ImageUpload
                value={imageUrl}
                onChange={setImageUrl}
                error={errors.imageUrl}
              />
            </FormField>

            <FormField label="Artwork Video (Optional)">
              <FileUpload
                value={videoUrl}
                onChange={setVideoUrl}
                label="Upload Detail Video (MP4)"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Authenticity Certificate Document">
              <FileUpload
                value={authenticityCert}
                onChange={setAuthenticityCert}
                label="Upload Signed Certificate (PDF)"
              />
            </FormField>

            <FormField label="Physical Condition Status">
              <Select
                value={condition}
                onChange={setCondition}
                options={[
                  'Pristine Heritage Condition',
                  'Restored Masterpiece',
                  'Minor Surface Patina',
                  'Vault Inspected - Grade A+'
                ]}
              />
            </FormField>
          </div>

          <FormField label="Provenance & Ownership Lineage">
            <TextInput
              value={provenance}
              onChange={setProvenance}
              placeholder="e.g. Royal Guild Collection -> Studio Vault"
            />
          </FormField>
        </FormSection>

        <FormSection title="Pricing, Owner & Status" subtitle="Financial valuation and catalog status">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Estimated Valuation" prefix="₹">
              <NumberInput
                value={expectedPrice}
                onChange={setExpectedPrice}
                prefix="₹"
                step={5000}
              />
            </FormField>

            <FormField label="Selling Price" required prefix="₹" error={errors.sellingPrice}>
              <NumberInput
                value={sellingPrice}
                onChange={setSellingPrice}
                prefix="₹"
                step={5000}
                error={errors.sellingPrice}
              />
            </FormField>

            <FormField label="Physical Storage Location">
              <TextInput
                value={location}
                onChange={setLocation}
                placeholder="e.g. Jaipur Vault B-04"
              />
            </FormField>

            <FormField label="Current Owner / Seller">
              <TextInput
                value={currentOwner}
                onChange={setCurrentOwner}
                placeholder="e.g. Studio Heritage Trust"
              />
            </FormField>

            <FormField label="Artwork Status">
              <Select
                value={status}
                onChange={setStatus}
                options={[
                  { label: 'Submitted (Pending Review)', value: 'submitted' },
                  { label: 'Under Expert Review', value: 'reviewing' },
                  { label: 'In Negotiation', value: 'negotiation' },
                  { label: 'Approved for Sale', value: 'approved' },
                  { label: 'Rejected', value: 'rejected' },
                  { label: 'Purchased by Vault', value: 'purchased' }
                ]}
              />
            </FormField>

            <div className="flex items-center pt-6">
              <Toggle
                checked={featured}
                onChange={setFeatured}
                label="Featured Artwork"
                description="Highlight on homepage showcase"
              />
            </div>
          </div>
        </FormSection>

        <FormActions
          onCancel={onClose}
          onReset={handleReset}
          loading={loading}
          submitLabel={isEdit ? 'Update Artwork' : 'Add Artwork'}
        />
      </form>
    </FormModal>
  );
};

export const ArtworkStatusModal: React.FC<ModalProps & { artwork: Artwork; onUpdateStatus: (newStatus: string, notes: string) => void }> = ({
  isOpen,
  onClose,
  artwork,
  onUpdateStatus
}) => {
  const [status, setStatus] = useState(artwork.status);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Status: ${artwork.title}`}
      subtitle="Change physical artwork workflow status in pipeline"
      icon={<ShieldCheck size={20} />}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <FormField label="Select New Status">
          <Select
            value={status}
            onChange={(val: any) => setStatus(val)}
            options={[
              { label: 'Submitted', value: 'submitted' },
              { label: 'Under Review', value: 'reviewing' },
              { label: 'In Price Negotiation', value: 'negotiation' },
              { label: 'Approved Acquisition', value: 'approved' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'Purchased', value: 'purchased' }
            ]}
          />
        </FormField>

        <FormField label="Status Change Reason / Notes">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal curator comments or justification..."
            rows={3}
          />
        </FormField>

        <FormActions
          onCancel={onClose}
          submitLabel="Update Status"
          loading={loading}
          onSubmit={() => {
            setLoading(true);
            setTimeout(() => {
              onUpdateStatus(status, notes);
              setLoading(false);
              onClose();
              toast.success(`Artwork status changed to ${status.toUpperCase()}`);
            }, 400);
          }}
        />
      </div>
    </FormModal>
  );
};

// ====================================================
// 2. AUTHENTICATION FORMS
// ====================================================
export const CreateAdminUserModal: React.FC<ModalProps & { onCreate: (user: any) => void }> = ({
  isOpen,
  onClose,
  onCreate
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Senior Curator');
  const [accountStatus, setAccountStatus] = useState('active');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!name) errs.name = 'Full name is required';
    if (!email || !email.includes('@')) errs.email = 'Valid email address is required';
    if (!password || password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      onCreate({ name, email, role, status: accountStatus });
      setLoading(false);
      onClose();
      toast.success(`Admin user ${name} created successfully!`);
    }, 500);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Admin User"
      subtitle="Grant administrative portal access permissions"
      icon={<UserPlus size={20} />}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {Object.keys(errors).length > 0 && <ValidationMessage message="Please fix the errors below." />}

        <FormField label="Full Name" required error={errors.name}>
          <TextInput value={name} onChange={setName} placeholder="e.g. Vikramaditya Singh" error={errors.name} />
        </FormField>

        <FormField label="Work Email Address" required error={errors.email}>
          <TextInput type="email" value={email} onChange={setEmail} placeholder="admin@sellart.in" error={errors.email} />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Password" required error={errors.password}>
            <TextInput type="password" value={password} onChange={setPassword} placeholder="••••••••" error={errors.password} />
          </FormField>

          <FormField label="Confirm Password" required error={errors.confirmPassword}>
            <TextInput type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="••••••••" error={errors.confirmPassword} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Admin Role">
            <Select
              value={role}
              onChange={setRole}
              options={['Super Admin', 'Senior Curator', 'Logistics Director', 'Finance Manager', 'Support Supervisor']}
            />
          </FormField>

          <FormField label="Account Status">
            <Select
              value={accountStatus}
              onChange={setAccountStatus}
              options={[
                { label: 'Active', value: 'active' },
                { label: 'Pending Verification', value: 'pending' },
                { label: 'Suspended', value: 'suspended' }
              ]}
            />
          </FormField>
        </div>

        <FormActions onCancel={onClose} submitLabel="Create Admin" loading={loading} />
      </form>
    </FormModal>
  );
};

// ====================================================
// 3. INVENTORY MANAGEMENT FORMS
// ====================================================
export const InventoryItemModal: React.FC<ModalProps & { item?: InventoryItem | null; onSave: (item: any) => void }> = ({
  isOpen,
  onClose,
  item,
  onSave
}) => {
  const isEdit = !!item;

  const [title, setTitle] = useState(item?.artworkTitle || '');
  const [sku, setSku] = useState(item?.sku || `SKU-ART-${Math.floor(1000 + Math.random() * 9000)}`);
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [warehouse, setWarehouse] = useState(item?.warehouseName || 'Jaipur Central Hub');
  const [location, setLocation] = useState(item?.shelfCode || 'Vault A - Shelf 04');
  const [condition, setCondition] = useState(item?.condition || 'pristine');
  const [status, setStatus] = useState<string>(item?.status || 'in_stock');
  const [minStock, setMinStock] = useState<number | ''>(2);
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setErrors({ title: 'Item title is required' });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      onSave({
        artworkTitle: title,
        sku,
        quantity: Number(quantity) || 1,
        warehouse,
        location,
        condition,
        status,
        minStock,
        notes
      });
      setLoading(false);
      onClose();
      toast.success(isEdit ? 'Inventory item updated!' : 'New item added to inventory!');
    }, 500);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Inventory Item: ${item.sku}` : 'Add Inventory Item'}
      subtitle="Register or update vault item stock"
      icon={<Package size={20} />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormSection title="Item & SKU Info">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Artwork / Item Name" required error={errors.title}>
              <TextInput value={title} onChange={setTitle} placeholder="e.g. Royal Tanjore Gold Canvas" error={errors.title} />
            </FormField>

            <FormField label="SKU Code" required>
              <TextInput value={sku} onChange={setSku} placeholder="SKU-1002" />
            </FormField>

            <FormField label="Quantity in Stock">
              <NumberInput value={quantity} onChange={setQuantity} min={0} />
            </FormField>

            <FormField label="Minimum Stock Level">
              <NumberInput value={minStock} onChange={setMinStock} min={1} />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Warehouse & Storage Location">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Warehouse Location">
              <Select
                value={warehouse}
                onChange={setWarehouse}
                options={
                  storageService.getWarehouses().length > 0
                    ? storageService.getWarehouses().map(w => w.name)
                    : ['Jaipur Central Hub', 'Mumbai Studio Vault', 'New Delhi Gallery Depot', 'Kolkata Heritage Storage']
                }
              />
            </FormField>

            <FormField label="Storage Rack / Vault Shelf">
              <TextInput value={location} onChange={setLocation} placeholder="Vault B - Bay 12" />
            </FormField>

            <FormField label="Item Condition">
              <Select
                value={condition}
                onChange={(val) => setCondition(val as any)}
                options={['Mint Heritage', 'Good', 'Requires Restoration', 'Vault Climate Controlled']}
              />
            </FormField>

            <FormField label="Stock Status">
              <Select
                value={status}
                onChange={(val) => setStatus(val)}
                options={[
                  { label: 'In Stock', value: 'in_stock' },
                  { label: 'Low Stock Alert', value: 'low_stock' },
                  { label: 'Reserved for Buyer', value: 'reserved' },
                  { label: 'Out of Stock', value: 'out_of_stock' }
                ]}
              />
            </FormField>
          </div>

          <FormField label="Storage Notes">
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Special handling requirements..." />
          </FormField>
        </FormSection>

        <FormActions onCancel={onClose} submitLabel={isEdit ? 'Save Inventory' : 'Add Item'} loading={loading} />
      </form>
    </FormModal>
  );
};

export const StockAdjustmentModal: React.FC<ModalProps & { item: InventoryItem; onAdjust: (newQty: number, reason: string) => void }> = ({
  isOpen,
  onClose,
  item,
  onAdjust
}) => {
  const [qty, setQty] = useState<number | ''>(1);
  const [reason, setReason] = useState('Routine Stock Audit');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Adjust Stock Level: ${item.artworkTitle}`}
      subtitle={`SKU: ${item.sku} • Location: ${item.warehouseName}`}
      icon={<Package size={20} />}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <FormField label="Adjusted Quantity">
          <NumberInput value={qty} onChange={setQty} min={0} />
        </FormField>

        <FormField label="Reason for Stock Adjustment">
          <Select
            value={reason}
            onChange={setReason}
            options={[
              'Routine Stock Audit',
              'Damage / Restoration Shift',
              'Physical Inventory Audit Variance',
              'Consignment Return'
            ]}
          />
        </FormField>

        <FormActions
          onCancel={onClose}
          submitLabel="Save Adjustment"
          onSubmit={() => {
            onAdjust(Number(qty) || 0, reason);
            onClose();
            toast.success(`Stock level updated to ${qty}`);
          }}
        />
      </div>
    </FormModal>
  );
};

// ====================================================
// 4. LOGISTICS FORMS
// ====================================================
export const ShipmentFormModal: React.FC<ModalProps & { pickup?: Pickup | null; onSave: (data: any) => void }> = ({
  isOpen,
  onClose,
  pickup,
  onSave
}) => {
  const [artworkTitle, setArtworkTitle] = useState(pickup?.artworkTitle || '');
  const [sellerName, setSellerName] = useState(pickup?.artistName || '');
  const [buyerName, setBuyerName] = useState('Heritage Collector');
  const [pickupAddress, setPickupAddress] = useState(pickup?.address || '');
  const [deliveryAddress, setDeliveryAddress] = useState('Flat 402, Royal Residency, Worli, Mumbai');
  const [pickupDate, setPickupDate] = useState(pickup?.scheduledDate || '2026-08-25');
  const [deliveryDate, setDeliveryDate] = useState('2026-08-28');
  const [courier, setCourier] = useState(pickup?.driverName || 'Blue Dart Secure Art Express');
  const [trackingNo, setTrackingNo] = useState(pickup?.pickupId || `TRK-ART-${Math.floor(100000 + Math.random() * 900000)}`);
  const [shippingMethod, setShippingMethod] = useState('Armored Climate Express');
  const [insuranceValue, setInsuranceValue] = useState<number | ''>(100000);
  const [status, setStatus] = useState(pickup?.status || 'scheduled');
  const [instructions, setInstructions] = useState('Handle with extreme care. Temperature controlled 20°C.');

  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onSave({
        artworkTitle,
        sellerName,
        buyerName,
        pickupAddress,
        deliveryAddress,
        pickupDate,
        deliveryDate,
        courier,
        trackingNo,
        shippingMethod,
        insuranceValue,
        status,
        instructions
      });
      setLoading(false);
      onClose();
      toast.success('Shipment order saved successfully!');
    }, 500);
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Create / Update Shipment Order"
      subtitle="Schedule physical logistics pickup and transit"
      icon={<Truck size={20} />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormSection title="Artwork & Parties">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField label="Artwork" required>
              <TextInput value={artworkTitle} onChange={setArtworkTitle} placeholder="Artwork Name" />
            </FormField>
            <FormField label="Seller / Artist">
              <TextInput value={sellerName} onChange={setSellerName} placeholder="Seller Name" />
            </FormField>
            <FormField label="Buyer Name">
              <TextInput value={buyerName} onChange={setBuyerName} placeholder="Buyer Name" />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Addresses & Timeline">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Pickup Studio Address">
              <Textarea value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} rows={2} />
            </FormField>
            <FormField label="Delivery Destination Address">
              <Textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} rows={2} />
            </FormField>
            <FormField label="Pickup Scheduled Date">
              <DatePicker value={pickupDate} onChange={setPickupDate} />
            </FormField>
            <FormField label="Expected Delivery Date">
              <DatePicker value={deliveryDate} onChange={setDeliveryDate} />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Courier & Protection">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <FormField label="Assigned Courier">
              <Select
                value={courier}
                onChange={setCourier}
                options={['Blue Dart Secure Art Express', 'DTDC Art Logistics', 'FedEx Vault Courier', 'Private Armored Transit']}
              />
            </FormField>
            <FormField label="Tracking Number">
              <TextInput value={trackingNo} onChange={setTrackingNo} />
            </FormField>
            <FormField label="Insurance Valuation" prefix="₹">
              <NumberInput value={insuranceValue} onChange={setInsuranceValue} prefix="₹" />
            </FormField>
          </div>
          <FormField label="Special Handling Instructions">
            <TextInput value={instructions} onChange={setInstructions} />
          </FormField>
        </FormSection>

        <FormActions onCancel={onClose} submitLabel="Save Shipment" loading={loading} />
      </form>
    </FormModal>
  );
};

// ====================================================
// 5. NEGOTIATION CENTER FORMS
// ====================================================
export const NegotiationOfferModal: React.FC<ModalProps & { onSubmitOffer: (amount: number, msg: string) => void }> = ({
  isOpen,
  onClose,
  onSubmitOffer
}) => {
  const [offerPrice, setOfferPrice] = useState<number | ''>(85000);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Counter Offer"
      subtitle="Send counter price offer to physical studio artist"
      icon={<DollarSign size={20} />}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <FormField label="Counter Offer Amount" prefix="₹">
          <NumberInput value={offerPrice} onChange={setOfferPrice} prefix="₹" step={2500} />
        </FormField>

        <FormField label="Message to Artist">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Justify offer based on curator valuation & historical sales..."
          />
        </FormField>

        <FormActions
          onCancel={onClose}
          submitLabel="Send Counter Offer"
          loading={loading}
          onSubmit={() => {
            setLoading(true);
            setTimeout(() => {
              onSubmitOffer(Number(offerPrice) || 0, message);
              setLoading(false);
              onClose();
              toast.success(`Counter offer of ₹${offerPrice.toLocaleString()} sent!`);
            }, 400);
          }}
        />
      </div>
    </FormModal>
  );
};

// ====================================================
// 6. OFFERS & DISCOUNTS FORMS
// ====================================================
export const OfferFormModal: React.FC<ModalProps & { offer?: Offer | null; onSave: (data: any) => void }> = ({
  isOpen,
  onClose,
  offer,
  onSave
}) => {
  const [offerName, setOfferName] = useState(offer ? offer.artworkTitle : 'Diwali Royal Heritage Sale');
  const [offerType, setOfferType] = useState('Promotional Offer');
  const [discountType, setDiscountType] = useState('Percentage (%)');
  const [discountValue, setDiscountValue] = useState<number | ''>(15);
  const [startDate, setStartDate] = useState('2026-08-20');
  const [endDate, setEndDate] = useState('2026-09-05');
  const [minPurchase, setMinPurchase] = useState<number | ''>(50000);
  const [maxDiscount, setMaxDiscount] = useState<number | ''>(20000);
  const [status, setStatus] = useState('active');

  const [loading, setLoading] = useState(false);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={offer ? 'Edit Promotional Offer' : 'Create Special Discount Offer'}
      subtitle="Configure buyer discounts & seasonal promotions"
      icon={<Tag size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          setTimeout(() => {
            onSave({ offerName, offerType, discountType, discountValue, startDate, endDate, status });
            setLoading(false);
            onClose();
            toast.success('Promotional offer saved!');
          }, 400);
        }}
        className="space-y-4"
      >
        <FormSection title="Offer Configuration">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Offer Name" required>
              <TextInput value={offerName} onChange={setOfferName} />
            </FormField>
            <FormField label="Offer Type">
              <Select
                value={offerType}
                onChange={setOfferType}
                options={['Promotional Offer', 'Category Discount', 'First Time Buyer', 'VIP Gallery Club']}
              />
            </FormField>
            <FormField label="Discount Type">
              <Select
                value={discountType}
                onChange={setDiscountType}
                options={['Percentage (%)', 'Fixed Cash Rebate (₹)']}
              />
            </FormField>

            <FormField label="Discount Value">
              <NumberInput value={discountValue} onChange={setDiscountValue} prefix={discountType.includes('Fixed') ? '₹' : ''} suffix={discountType.includes('%') ? '%' : ''} />
            </FormField>

            <FormField label="Start Date">
              <DatePicker value={startDate} onChange={setStartDate} />
            </FormField>

            <FormField label="End Date">
              <DatePicker value={endDate} onChange={setEndDate} />
            </FormField>

            <FormField label="Minimum Purchase Threshold" prefix="₹">
              <NumberInput value={minPurchase} onChange={setMinPurchase} prefix="₹" />
            </FormField>

            <FormField label="Maximum Discount Cap" prefix="₹">
              <NumberInput value={maxDiscount} onChange={setMaxDiscount} prefix="₹" />
            </FormField>
          </div>
        </FormSection>

        <FormActions onCancel={onClose} submitLabel="Save Offer" loading={loading} />
      </form>
    </FormModal>
  );
};

// ====================================================
// 7. PAYMENT & PAYOUT FORMS
// ====================================================
export const RecordPaymentModal: React.FC<ModalProps & { payment?: Payment | null; onRecord: (payment: any) => void }> = ({
  isOpen,
  onClose,
  onRecord,
  payment
}) => {
  const [txnId, setTxnId] = useState(`TXN-${Math.floor(1000000 + Math.random() * 9000000)}`);
  const [buyerName, setBuyerName] = useState('Anand Mahindra');
  const [sellerName, setSellerName] = useState('Meera Sharma');
  const [artworkTitle, setArtworkTitle] = useState('Vintage Pichwai Canvas');
  const [amount, setAmount] = useState<number | ''>(125000);
  const [paymentMethod, setPaymentMethod] = useState('NEFT / RTGS Wire');

  useEffect(() => {
    if (payment) {
      setTxnId(payment.transactionId || '');
      setSellerName(payment.artistName || '');
      setArtworkTitle(payment.artworkTitle || '');
      setAmount(payment.amount || 100000);
      setPaymentMethod(payment.paymentMethod || 'NEFT / RTGS Wire');
    } else {
      setTxnId(`TXN-${Math.floor(1000000 + Math.random() * 9000000)}`);
      setBuyerName('Anand Mahindra');
      setSellerName('Meera Sharma');
      setArtworkTitle('Vintage Pichwai Canvas');
      setAmount(125000);
      setPaymentMethod('NEFT / RTGS Wire');
    }
  }, [payment, isOpen]);

  const netAmount = (Number(amount) || 0);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={payment ? "Edit Payment Record" : "Record Financial Transaction"}
      subtitle="Log physical gallery payment or payout entry"
      icon={<CreditCard size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRecord({ transactionId: txnId, artistName: sellerName, artworkTitle, amount: Number(amount), netAmount, paymentMethod });
          onClose();
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Transaction ID" required>
            <TextInput value={txnId} onChange={setTxnId} />
          </FormField>
          <FormField label="Artwork Title">
            <TextInput value={artworkTitle} onChange={setArtworkTitle} />
          </FormField>
          <FormField label="Buyer Name">
            <TextInput value={buyerName} onChange={setBuyerName} />
          </FormField>
          <FormField label="Seller Name">
            <TextInput value={sellerName} onChange={setSellerName} />
          </FormField>
          <FormField label="Total Gross Amount" prefix="₹">
            <NumberInput value={amount} onChange={setAmount} prefix="₹" />
          </FormField>
          <FormField label="Payment Method">
            <Select
              value={paymentMethod}
              onChange={setPaymentMethod}
              options={['NEFT / RTGS Wire', 'UPI Direct', 'HDFC Escrow Gateway', 'Bank Demand Draft']}
            />
          </FormField>
        </div>

        <div className="p-4 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 flex justify-between items-center text-xs font-bold">
          <span>Net Payout Amount:</span>
          <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
            ₹{netAmount.toLocaleString('en-IN')}
          </span>
        </div>

        <FormActions onCancel={onClose} submitLabel="Record Payment" />
      </form>
    </FormModal>
  );
};

// ====================================================
// 8. PRICING & EVALUATION FORMS
// ====================================================
export const PricingCalculatorModal: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const [category, setCategory] = useState('Miniature Painting');
  const [medium, setMedium] = useState('Gold Leaf on Wasli');
  const [sizeSqInches, setSizeSqInches] = useState<number | ''>(216); // 12x18
  const [year, setYear] = useState<number | ''>(2020);
  const [condition, setCondition] = useState('Mint');
  const [basePrice, setBasePrice] = useState<number | ''>(50000);
  const [adjustmentPct, setAdjustmentPct] = useState<number | ''>(15);

  // Live calculated final price formula
  const finalPrice = Math.round((Number(basePrice) || 0) * (1 + (Number(adjustmentPct) || 0) / 100));

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Live Artwork Price Estimator Calculator"
      subtitle="Interactive algorithm for estimating physical masterwork value"
      icon={<Calculator size={20} />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Artwork Category">
            <Select
              value={category}
              onChange={setCategory}
              options={['Miniature Painting', 'Tanjore Art', 'Marble Sculpture', 'Pichwai', 'Contemporary Canvas']}
            />
          </FormField>
          <FormField label="Medium / Materials">
            <TextInput value={medium} onChange={setMedium} />
          </FormField>
          <FormField label="Surface Area (Sq Inches)">
            <NumberInput value={sizeSqInches} onChange={setSizeSqInches} suffix="sq in" />
          </FormField>
          <FormField label="Creation Year">
            <NumberInput value={year} onChange={setYear} />
          </FormField>
          <FormField label="Base Valuation" prefix="₹">
            <NumberInput value={basePrice} onChange={setBasePrice} prefix="₹" step={5000} />
          </FormField>
          <FormField label="Market Demand Adjustment (%)">
            <NumberInput value={adjustmentPct} onChange={setAdjustmentPct} suffix="%" min={-50} max={100} />
          </FormField>
        </div>

        {/* Live Calculation Preview Banner */}
        <div className="p-5 rounded-2xl gold-gradient-bg text-white shadow-premium flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold opacity-90">Live Valuation Preview</p>
            <h4 className="text-2xl font-extrabold font-serif mt-1">₹{finalPrice.toLocaleString('en-IN')}</h4>
            <p className="text-[11px] opacity-80 mt-0.5">Base: ₹{Number(basePrice).toLocaleString()} + {adjustmentPct}% Market Factor</p>
          </div>
          <button
            type="button"
            onClick={() => {
              toast.success(`Valuation ₹${finalPrice.toLocaleString('en-IN')} saved to pricing rule sheet!`);
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-white text-neutral-900 text-xs font-bold shadow-md hover:bg-neutral-100"
          >
            Apply Valuation
          </button>
        </div>
      </div>
    </FormModal>
  );
};

// ====================================================
// 9. PURCHASE ORDER FORMS
// ====================================================
export const PurchaseOrderModal: React.FC<ModalProps & { po?: Purchase | null; onSave: (po: any) => void }> = ({
  isOpen,
  onClose,
  onSave,
  po
}) => {
  const [poNumber, setPoNumber] = useState(`PO-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [supplier, setSupplier] = useState('Jaipur Heritage Guild');
  const [artworkTitle, setArtworkTitle] = useState('Royal Heritage Pichwai Canvas');
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [unitPrice, setUnitPrice] = useState<number | ''>(95000);
  const [expectedDelivery, setExpectedDelivery] = useState('2026-08-30');
  const [paymentTerms, setPaymentTerms] = useState('Net 30 Days via Escrow');

  useEffect(() => {
    if (po) {
      setPoNumber(po.purchaseId || '');
      setSupplier(po.artistName || '');
      setArtworkTitle(po.artworkTitle || '');
      setQuantity(1);
      setUnitPrice(po.amount || 95000);
    } else {
      setPoNumber(`PO-2026-${Math.floor(100 + Math.random() * 900)}`);
      setSupplier('Jaipur Heritage Guild');
      setArtworkTitle('Royal Heritage Pichwai Canvas');
      setQuantity(1);
      setUnitPrice(95000);
    }
  }, [po, isOpen]);

  // Auto total calculation
  const totalAmount = (Number(quantity) || 0) * (Number(unitPrice) || 0);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={po ? "Edit Purchase Order" : "Create Physical Acquisition Purchase Order"}
      subtitle="Purchase masterwork directly from studio artisan"
      icon={<ShoppingBag size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ purchaseId: poNumber, artistName: supplier, artworkTitle, amount: totalAmount, totalAmount });
          onClose();
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Purchase Order #">
            <TextInput value={poNumber} onChange={setPoNumber} />
          </FormField>
          <FormField label="Supplier / Artisan Guild">
            <TextInput value={supplier} onChange={setSupplier} />
          </FormField>
          <FormField label="Artwork Item Title" required>
            <TextInput value={artworkTitle} onChange={setArtworkTitle} />
          </FormField>
          <FormField label="Quantity">
            <NumberInput value={quantity} onChange={setQuantity} min={1} />
          </FormField>
          <FormField label="Unit Valuation Price" prefix="₹">
            <NumberInput value={unitPrice} onChange={setUnitPrice} prefix="₹" step={5000} />
          </FormField>
          <FormField label="Expected Delivery Date">
            <DatePicker value={expectedDelivery} onChange={setExpectedDelivery} />
          </FormField>
        </div>

        <div className="p-4 rounded-xl bg-neutral-50 dark:bg-zinc-800 border flex justify-between items-center text-xs font-bold">
          <span>Auto Calculated Total PO Amount:</span>
          <span className="text-base font-extrabold text-gold-600 dark:text-gold-400">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>

        <FormActions onCancel={onClose} submitLabel="Generate Purchase Order" />
      </form>
    </FormModal>
  );
};

// ====================================================
// 10. REVIEWS & MODERATION FORMS
// ====================================================
export const ReviewModerationModal: React.FC<ModalProps & { onModerate: (status: string, reason: string) => void }> = ({
  isOpen,
  onClose,
  onModerate
}) => {
  const [action, setAction] = useState('approved');
  const [reason, setReason] = useState('Verified physical authenticity score');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Moderate Curator Review"
      subtitle="Approve or reject expert evaluation report"
      icon={<Star size={20} />}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <FormField label="Moderation Action">
          <Select
            value={action}
            onChange={setAction}
            options={[
              { label: 'Approve & Publish Review', value: 'approved' },
              { label: 'Reject Review (Requires Revision)', value: 'rejected' },
              { label: 'Flag for Lead Authenticator', value: 'flagged' }
            ]}
          />
        </FormField>

        <FormField label="Moderation Reason / Remarks">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Add remarks for reviewer..." />
        </FormField>

        <FormActions
          onCancel={onClose}
          submitLabel="Save Decision"
          onSubmit={() => {
            onModerate(action, reason);
            onClose();
            toast.success('Review moderation updated');
          }}
        />
      </div>
    </FormModal>
  );
};

// ====================================================
// 11. REVIEWER MANAGEMENT FORMS
// ====================================================
export const ReviewerFormModal: React.FC<ModalProps & { reviewer?: Reviewer | null; onSave: (rev: any) => void }> = ({
  isOpen,
  onClose,
  reviewer,
  onSave
}) => {
  const [name, setName] = useState(reviewer?.name || '');
  const [email, setEmail] = useState(reviewer?.email || '');
  const [phone, setPhone] = useState(reviewer?.phone || '');
  const [expertise, setExpertise] = useState<string[]>(reviewer?.expertise || ['Miniature Painting']);
  const [status, setStatus] = useState(reviewer?.status || 'active');

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={reviewer ? `Edit Curator: ${reviewer.name}` : 'Add Expert Curator'}
      subtitle="Register senior artwork authenticators and reviewers"
      icon={<UserCheck size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name, email, phone, expertise, status });
          onClose();
          toast.success('Reviewer profile saved!');
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Full Name" required>
            <TextInput value={name} onChange={setName} placeholder="Dr. Alok Nath" />
          </FormField>
          <FormField label="Email" required>
            <TextInput type="email" value={email} onChange={setEmail} placeholder="alok@sellart.in" />
          </FormField>
          <FormField label="Phone Number">
            <TextInput value={phone} onChange={setPhone} placeholder="+91 9823456789" />
          </FormField>

          <FormField label="Specialization Domains">
            <MultiSelect
              value={expertise}
              onChange={setExpertise}
              options={[
                { label: 'Miniature Painting', value: 'Miniature Painting' },
                { label: 'Tanjore Art', value: 'Tanjore Art' },
                { label: 'Heritage Sculptures', value: 'Heritage Sculptures' },
                { label: 'Pichwai', value: 'Pichwai' },
                { label: 'Contemporary Acrylic', value: 'Contemporary Acrylic' }
              ]}
            />
          </FormField>
        </div>

        <FormActions onCancel={onClose} submitLabel="Save Reviewer" />
      </form>
    </FormModal>
  );
};

// ====================================================
// 12. SELLERS & VENDORS FORMS
// ====================================================
export const SellerFormModal: React.FC<ModalProps & { seller?: Seller | null; onSave: (seller: any) => void }> = ({
  isOpen,
  onClose,
  seller,
  onSave
}) => {
  const [name, setName] = useState(seller?.name || '');
  const [email, setEmail] = useState(seller?.email || '');
  const [phone, setPhone] = useState(seller?.phone || '');
  const [location, setLocation] = useState(seller?.location || 'Jaipur');
  const [category, setCategory] = useState(seller?.category || 'Miniature Painting');
  const [bankAcc, setBankAcc] = useState('9182374659102');
  const [ifsc, setIfsc] = useState('HDFC0001092');
  const [showSensitive, setShowSensitive] = useState(false);

  React.useEffect(() => {
    if (seller) {
      setName(seller.name || '');
      setEmail(seller.email || '');
      setPhone(seller.phone || '');
      setLocation(seller.location || '');
      setCategory(seller.category || 'Miniature Painting');
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setLocation('Jaipur');
      setCategory('Miniature Painting');
    }
  }, [seller, isOpen]);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={seller ? 'Edit Seller' : 'Add Seller'}
      subtitle={seller ? `Updating master artisan studio record: ${seller.name}` : 'Register a new physical art studio'}
      icon={<Building2 size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name, email, phone, location, category });
          onClose();
          toast.success(seller ? 'Seller updated successfully.' : 'Seller added successfully.');
        }}
        className="space-y-4"
      >
        <FormSection title="Studio Contact Info">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Artisan / Studio Name" required>
              <TextInput value={name} onChange={setName} />
            </FormField>
            <FormField label="Email Address">
              <TextInput type="email" value={email} onChange={setEmail} />
            </FormField>
            <FormField label="Phone Number">
              <TextInput value={phone} onChange={setPhone} />
            </FormField>
            <FormField label="City / Region">
              <TextInput value={location} onChange={setLocation} />
            </FormField>
          </div>
        </FormSection>

        <FormSection title="Protected Bank & Payout Details">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-neutral-500">Sensitive Financial Credentials</span>
            <button
              type="button"
              onClick={() => setShowSensitive(!showSensitive)}
              className="text-xs font-bold text-gold-600 dark:text-gold-400 flex items-center gap-1"
            >
              {showSensitive ? <EyeOff size={13} /> : <Eye size={13} />}
              <span>{showSensitive ? 'Hide Account Numbers' : 'Reveal Account Numbers'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Bank Account Number">
              <TextInput
                value={showSensitive ? bankAcc : '••••••••' + bankAcc.slice(-4)}
                onChange={setBankAcc}
                disabled={!showSensitive}
              />
            </FormField>

            <FormField label="Bank IFSC Code">
              <TextInput
                value={showSensitive ? ifsc : '••••••••'}
                onChange={setIfsc}
                disabled={!showSensitive}
              />
            </FormField>
          </div>
        </FormSection>

        <FormActions onCancel={onClose} submitLabel={seller ? 'Update Seller' : 'Add Seller'} />
      </form>
    </FormModal>
  );
};

// ====================================================
// 13. WAREHOUSE TRACKING FORMS
// ====================================================
export const WarehouseFormModal: React.FC<ModalProps & { warehouse?: Warehouse | null; wh?: Warehouse | null; onSave: (wh: any) => void }> = ({
  isOpen,
  onClose,
  warehouse,
  wh,
  onSave
}) => {
  const activeWh = warehouse || wh;
  const [name, setName] = useState('Jaipur Central Vault Depot');
  const [code, setCode] = useState('WH-JPR-01');
  const [location, setLocation] = useState('Jaipur, Rajasthan');
  const [manager, setManager] = useState('Vikramaditya Rathore');
  const [capacity, setCapacity] = useState<number | ''>(250);
  const [climateControl, setClimateControl] = useState(true);

  useEffect(() => {
    if (activeWh) {
      setName(activeWh.name || '');
      setCode(activeWh.id || '');
      setLocation(activeWh.location || '');
      setManager(activeWh.manager || '');
      setCapacity(activeWh.capacity || 250);
    } else {
      setName('Jaipur Central Vault Depot');
      setCode('WH-JPR-01');
      setLocation('Jaipur, Rajasthan');
      setManager('Vikramaditya Rathore');
      setCapacity(250);
    }
  }, [activeWh, isOpen]);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={activeWh ? `Edit Warehouse: ${activeWh.name}` : 'Add Storage Warehouse Vault'}
      subtitle="Manage physical climate-controlled art storage facility"
      icon={<WarehouseIcon size={20} />}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ name, code, location, manager, capacity });
          onClose();
          toast.success('Warehouse details saved!');
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Warehouse Name" required>
            <TextInput value={name} onChange={setName} />
          </FormField>
          <FormField label="Facility Code">
            <TextInput value={code} onChange={setCode} />
          </FormField>
          <FormField label="Location / City">
            <TextInput value={location} onChange={setLocation} />
          </FormField>
          <FormField label="Vault Manager Name">
            <TextInput value={manager} onChange={setManager} />
          </FormField>
          <FormField label="Storage Capacity (Artworks Count)">
            <NumberInput value={capacity} onChange={setCapacity} min={10} />
          </FormField>

          <div className="flex items-center pt-6">
            <Toggle
              checked={climateControl}
              onChange={setClimateControl}
              label="24/7 Climate & Humidity Control"
              description="Monitored temperature (18-22°C)"
            />
          </div>
        </div>

        <FormActions onCancel={onClose} submitLabel="Save Warehouse" />
      </form>
    </FormModal>
  );
};
