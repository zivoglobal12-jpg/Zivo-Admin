/** Every admin page. The URL path is /<tab>; anything else shows the 404 page. */
export const NAVIGATION_TABS = [
  'login',
  'forgot-password',
  'dashboard',
  'operations',
  'sellers',
  'seller-details',
  'seller-verification',
  'reviewers',
  'reviewer-details',
  'reviewer-appeals',
  'assign-reviewer',
  'artwork-gallery',
  'artwork-table',
  'artwork-details',
  'artwork-review',
  'reviews-dashboard',
  'review-details',
  'pricing-dashboard',
  'artwork-price-eval',
  'offers',
  'buyer-offers',
  'create-offer',
  'offer-details',
  'negotiation-center',
  'buyers',
  'buyer-details',
  'buyer-orders',
  'buyer-order-details',
  'buyer-payments',
  'buyer-holds',
  'buyer-enquiries',
  'buyer-offer-queue',
  'buyer-dashboard',
  'buyer-coupons',
  'buyer-returns',
  'buyer-newsletter',
  'store-settings',
  'site-pages',
  'site-articles',
  'buyer-login',
  'buyer-admins',
  'storefront-content',
  'seller-exhibitions',
  'delivery-management',
  'create-employee',
  'products',
  'payout-appeals',
  'product-verification',
  'withdrawal-requests',
  'purchases',
  'purchase-details',
  'purchase-approval',
  'payments-dashboard',
  'payment-details',
  'pickup-management',
  'pickup-details',
  'warehouse-dashboard',
  'warehouse-list',
  'warehouse-details',
  'inventory',
  'inventory-details',
  'reports',
  'analytics',
  'seller-analytics',
  'reviewer-analytics',
  'support-tickets',
  'ticket-details',
  'staff',
  'staff-details',
  'roles-permissions',
  'notifications',
  'create-notification',
  'app-content',
  'metadata-settings',
  'settings',
  'security-biometrics',
  'profile',
  'audit-log',
  'error-404',
  'error-403',
  'error-500',
  'error-network',
  'error-session',
  'not-found',
] as const;

export type NavigationTab = (typeof NAVIGATION_TABS)[number];

export interface Seller {
  id: string;
  name: string;
  avatar: string;
  location: string;
  city?: string;
  state?: string;
  category: string;
  artworkCount: number;
  soldCount: number;
  earnings: number; // in INR
  rating: number;
  kycStatus: 'verified' | 'pending' | 'rejected' | 'action_required';
  status: 'active' | 'suspended' | 'pending';
  email: string;
  phone: string;
  joinedDate: string;
  documents: {
    idProof: { name: string; url: string; status: 'approved' | 'pending' | 'rejected'; aadhaarNumber?: string };
    artCertificate: { name: string; url: string; status: 'approved' | 'pending' | 'rejected' };
    bankDetails: {
      bankName: string;
      accountName: string;
      accountNo: string;
      ifsc: string;
      status: 'pending' | 'verified' | 'rejected';
      verifiedAt?: string;
    };
  };
  bio?: string;
}

export interface Reviewer {
  id: string;
  name: string;
  avatar: string;
  employeeId: string;
  expertise: string[];
  assignedCount: number;
  completedCount: number;
  approvalRate: number; // percentage
  performanceScore: number; // out of 10
  status: 'active' | 'busy' | 'on_leave';
  email: string;
  phone: string;
  joinedDate: string;
  bio: string;
  city?: string;
  state?: string;
  address?: string;
}

export interface Artwork {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artistAvatar: string;
  category: string;
  expectedPrice: number; // INR
  reviewerValuation?: number; // INR
  sellOffer?: number; // INR
  finalPrice?: number; // INR
  status: 'submitted' | 'reviewing' | 'negotiation' | 'approved' | 'rejected' | 'purchased';
  reviewerId?: string;
  reviewerName?: string;
  dimensions: string;
  medium: string;
  year: string;
  imageUrl: string;
  videoUrl?: string;
  secondaryImages?: string[];
  description: string;
  provenance: string;
  submittedDate: string;
}

export interface Review {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  qualityScore: number; // 1-10
  authenticityScore: number;
  craftsmanshipScore: number;
  creativityScore: number;
  conditionScore: number;
  overallScore: number;
  recommendedPrice: number;
  aiEstimatedPrice: number;
  comments: string;
  date: string;
  status: 'pending' | 'in_review' | 'completed' | 'approved' | 'rejected';
}

export interface Offer {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  offerAmount: number;
  expectedPrice: number;
  differencePercentage: number;
  status: 'pending' | 'accepted' | 'countered' | 'rejected' | 'expired';
  expiryDate: string;
  createdDate: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  sender: 'artist' | 'admin' | 'reviewer';
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  offerAmount?: number;
}

export interface Negotiation {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  artistAvatar: string;
  expectedPrice: number;
  sellOffer: number;
  counterOffer?: number;
  recommendedPrice: number;
  maxPrice: number;
  status: 'active' | 'closed_accepted' | 'closed_rejected';
  messages: ChatMessage[];
}

export interface Purchase {
  id: string;
  purchaseId: string; // e.g. PUR-2026-089
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  amount: number;
  paymentStatus: 'paid' | 'pending' | 'refunded';
  pickupStatus: 'unscheduled' | 'scheduled' | 'picked_up' | 'in_transit';
  warehouseStatus: 'pending' | 'received' | 'inventoried';
  status: 'approved' | 'pending_approval' | 'rejected';
  date: string;
}

export interface Payment {
  id: string;
  transactionId: string;
  artistName: string;
  artworkTitle: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  date: string;
  paymentMethod: string;
  bankRef: string;
}

export interface Pickup {
  id: string;
  pickupId: string;
  artistName: string;
  artworkTitle: string;
  artworkImage: string;
  address: string;
  scheduledDate: string;
  driverName: string;
  driverPhone: string;
  vehicleNo: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'delayed';
  coordinates: { lat: number; lng: number };
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number; // total items
  occupied: number;
  available: number;
  status: 'active' | 'full' | 'maintenance';
  manager: string;
  contact: string;
  shelves: { code: string; capacity: number; used: number }[];
}

export interface InventoryItem {
  id: string;
  sku: string;
  artworkId: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  warehouseName: string;
  shelfCode: string;
  condition: 'pristine' | 'good' | 'minor_wear';
  purchasePrice: number;
  currentValue: number;
  status: 'in_stock' | 'allocated' | 'dispatched' | 'sold';
  dateAdded: string;
  qrCodeUrl: string;
}

export interface SupportTicket {
  id: string;
  ticketId: string;
  userName: string;
  userRole: 'seller' | 'reviewer';
  userAvatar: string;
  issue: string;
  priority: 'high' | 'medium' | 'low';
  assignedTo: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  date: string;
  messages: { id: string; sender: 'user' | 'admin'; text: string; timestamp: string; attachment?: string }[];
}

export interface Staff {
  id: string;
  name: string;
  avatar: string;
  role: 'Super Admin' | 'Operations' | 'Reviewer Manager' | 'Finance' | 'Logistics' | 'Support';
  department: string;
  email: string;
  status: 'active' | 'inactive';
  lastActive: string;
  phone: string;
}

export interface Permission {
  module: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  approve: boolean;
}

export interface RolePermissions {
  role: string;
  permissions: Permission[];
}

export interface AuditLog {
  id: string;
  adminName: string;
  adminAvatar: string;
  action: string;
  module: string;
  description: string;
  date: string;
  time: string;
  status: 'success' | 'warning' | 'error';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'artwork' | 'review' | 'offer' | 'payment' | 'pickup' | 'warehouse' | 'system';
  date: string;
  read: boolean;
  timeAgo: string;
}

export interface MetadataOption {
  _id: string;
  type: 'category' | 'medium' | 'condition';
  label: string;
  value: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
