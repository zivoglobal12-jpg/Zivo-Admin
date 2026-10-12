import { 
  Seller, 
  Artwork, 
  InventoryItem, 
  Pickup, 
  Negotiation, 
  Offer, 
  Payment, 
  Purchase, 
  Review, 
  Reviewer, 
  Staff, 
  Warehouse, 
  SupportTicket, 
  AuditLog, 
  NotificationItem 
} from '../types';

const STORAGE_KEYS = {
  SELLERS: 'sell_admin_sellers',
  ARTWORKS: 'sell_admin_artworks',
  INVENTORY: 'sell_admin_inventory',
  LOGISTICS: 'sell_admin_logistics',
  NEGOTIATIONS: 'sell_admin_negotiations',
  OFFERS: 'sell_admin_offers',
  PAYMENTS: 'sell_admin_payments',
  PRICING_RULES: 'sell_admin_pricing_rules',
  PURCHASE_ORDERS: 'sell_admin_purchases',
  REVIEWS: 'sell_admin_reviews',
  REVIEWERS: 'sell_admin_reviewers',
  STAFF: 'sell_admin_staff',
  WAREHOUSES: 'sell_admin_warehouses',
  TICKETS: 'sell_admin_tickets',
  AUDIT_LOGS: 'sell_admin_audit_logs',
  NOTIFICATIONS: 'sell_admin_notifications'
};

// Generic LocalStorage Helper Methods
export function getCollection<T>(key: string, defaultValue: T[] = []): T[] {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading key "${key}" from localStorage:`, error);
    return defaultValue;
  }
}

export function saveCollection<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving key "${key}" to localStorage:`, error);
  }
}

export function addItem<T extends { id: string }>(key: string, item: T): T[] {
  const collection = getCollection<T>(key);
  const updated = [item, ...collection];
  saveCollection(key, updated);
  return updated;
}

export function updateItem<T extends { id: string }>(key: string, item: Partial<T> & { id: string }): T[] {
  const collection = getCollection<T>(key);
  const updated = collection.map(existing => existing.id === item.id ? { ...existing, ...item } : existing);
  saveCollection(key, updated);
  return updated;
}

export function deleteItem<T extends { id: string }>(key: string, id: string): T[] {
  const collection = getCollection<T>(key);
  const updated = collection.filter(existing => existing.id !== id);
  saveCollection(key, updated);
  return updated;
}

// Entity-Specific Storage Service Methods
export const storageService = {
  // Sellers
  getSellers: (): Seller[] => getCollection<Seller>(STORAGE_KEYS.SELLERS),
  saveSellers: (data: Seller[]) => saveCollection(STORAGE_KEYS.SELLERS, data),
  addSeller: (seller: Seller): Seller[] => addItem<Seller>(STORAGE_KEYS.SELLERS, seller),
  updateSeller: (seller: Partial<Seller> & { id: string }): Seller[] => updateItem<Seller>(STORAGE_KEYS.SELLERS, seller),
  deleteSeller: (id: string): Seller[] => deleteItem<Seller>(STORAGE_KEYS.SELLERS, id),

  // Artworks
  getArtworks: (): Artwork[] => getCollection<Artwork>(STORAGE_KEYS.ARTWORKS),
  saveArtworks: (data: Artwork[]) => saveCollection(STORAGE_KEYS.ARTWORKS, data),
  addArtwork: (art: Artwork): Artwork[] => addItem<Artwork>(STORAGE_KEYS.ARTWORKS, art),
  updateArtwork: (art: Partial<Artwork> & { id: string }): Artwork[] => updateItem<Artwork>(STORAGE_KEYS.ARTWORKS, art),
  deleteArtwork: (id: string): Artwork[] => deleteItem<Artwork>(STORAGE_KEYS.ARTWORKS, id),

  // Inventory
  getInventory: (): InventoryItem[] => getCollection<InventoryItem>(STORAGE_KEYS.INVENTORY),
  saveInventory: (data: InventoryItem[]) => saveCollection(STORAGE_KEYS.INVENTORY, data),
  addInventoryItem: (item: InventoryItem): InventoryItem[] => addItem<InventoryItem>(STORAGE_KEYS.INVENTORY, item),
  updateInventoryItem: (item: Partial<InventoryItem> & { id: string }): InventoryItem[] => updateItem<InventoryItem>(STORAGE_KEYS.INVENTORY, item),
  deleteInventoryItem: (id: string): InventoryItem[] => deleteItem<InventoryItem>(STORAGE_KEYS.INVENTORY, id),

  // Logistics / Pickups
  getLogistics: (): Pickup[] => getCollection<Pickup>(STORAGE_KEYS.LOGISTICS),
  saveLogistics: (data: Pickup[]) => saveCollection(STORAGE_KEYS.LOGISTICS, data),
  addPickup: (pickup: Pickup): Pickup[] => addItem<Pickup>(STORAGE_KEYS.LOGISTICS, pickup),
  updatePickup: (pickup: Partial<Pickup> & { id: string }): Pickup[] => updateItem<Pickup>(STORAGE_KEYS.LOGISTICS, pickup),
  deletePickup: (id: string): Pickup[] => deleteItem<Pickup>(STORAGE_KEYS.LOGISTICS, id),

  // Negotiations
  getNegotiations: (): Negotiation[] => getCollection<Negotiation>(STORAGE_KEYS.NEGOTIATIONS),
  saveNegotiations: (data: Negotiation[]) => saveCollection(STORAGE_KEYS.NEGOTIATIONS, data),
  addNegotiation: (neg: Negotiation): Negotiation[] => addItem<Negotiation>(STORAGE_KEYS.NEGOTIATIONS, neg),
  updateNegotiation: (neg: Partial<Negotiation> & { id: string }): Negotiation[] => updateItem<Negotiation>(STORAGE_KEYS.NEGOTIATIONS, neg),
  deleteNegotiation: (id: string): Negotiation[] => deleteItem<Negotiation>(STORAGE_KEYS.NEGOTIATIONS, id),

  // Offers
  getOffers: (): Offer[] => getCollection<Offer>(STORAGE_KEYS.OFFERS),
  saveOffers: (data: Offer[]) => saveCollection(STORAGE_KEYS.OFFERS, data),
  addOffer: (offer: Offer): Offer[] => addItem<Offer>(STORAGE_KEYS.OFFERS, offer),
  updateOffer: (offer: Partial<Offer> & { id: string }): Offer[] => updateItem<Offer>(STORAGE_KEYS.OFFERS, offer),
  deleteOffer: (id: string): Offer[] => deleteItem<Offer>(STORAGE_KEYS.OFFERS, id),

  // Payments
  getPayments: (): Payment[] => getCollection<Payment>(STORAGE_KEYS.PAYMENTS),
  savePayments: (data: Payment[]) => saveCollection(STORAGE_KEYS.PAYMENTS, data),
  addPayment: (payment: Payment): Payment[] => addItem<Payment>(STORAGE_KEYS.PAYMENTS, payment),
  updatePayment: (payment: Partial<Payment> & { id: string }): Payment[] => updateItem<Payment>(STORAGE_KEYS.PAYMENTS, payment),
  deletePayment: (id: string): Payment[] => deleteItem<Payment>(STORAGE_KEYS.PAYMENTS, id),

  // Purchase Orders
  getPurchases: (): Purchase[] => getCollection<Purchase>(STORAGE_KEYS.PURCHASE_ORDERS),
  savePurchases: (data: Purchase[]) => saveCollection(STORAGE_KEYS.PURCHASE_ORDERS, data),
  addPurchase: (po: Purchase): Purchase[] => addItem<Purchase>(STORAGE_KEYS.PURCHASE_ORDERS, po),
  updatePurchase: (po: Partial<Purchase> & { id: string }): Purchase[] => updateItem<Purchase>(STORAGE_KEYS.PURCHASE_ORDERS, po),
  deletePurchase: (id: string): Purchase[] => deleteItem<Purchase>(STORAGE_KEYS.PURCHASE_ORDERS, id),

  // Reviews
  getReviews: (): Review[] => getCollection<Review>(STORAGE_KEYS.REVIEWS),
  saveReviews: (data: Review[]) => saveCollection(STORAGE_KEYS.REVIEWS, data),
  addReview: (review: Review): Review[] => addItem<Review>(STORAGE_KEYS.REVIEWS, review),
  updateReview: (review: Partial<Review> & { id: string }): Review[] => updateItem<Review>(STORAGE_KEYS.REVIEWS, review),
  deleteReview: (id: string): Review[] => deleteItem<Review>(STORAGE_KEYS.REVIEWS, id),

  // Reviewers / Curators
  getReviewers: (): Reviewer[] => getCollection<Reviewer>(STORAGE_KEYS.REVIEWERS),
  saveReviewers: (data: Reviewer[]) => saveCollection(STORAGE_KEYS.REVIEWERS, data),
  addReviewer: (reviewer: Reviewer): Reviewer[] => addItem<Reviewer>(STORAGE_KEYS.REVIEWERS, reviewer),
  updateReviewer: (reviewer: Partial<Reviewer> & { id: string }): Reviewer[] => updateItem<Reviewer>(STORAGE_KEYS.REVIEWERS, reviewer),
  deleteReviewer: (id: string): Reviewer[] => deleteItem<Reviewer>(STORAGE_KEYS.REVIEWERS, id),

  // Staff
  getStaff: (): Staff[] => getCollection<Staff>(STORAGE_KEYS.STAFF),
  saveStaff: (data: Staff[]) => saveCollection(STORAGE_KEYS.STAFF, data),
  addStaff: (staff: Staff): Staff[] => addItem<Staff>(STORAGE_KEYS.STAFF, staff),
  updateStaff: (staff: Partial<Staff> & { id: string }): Staff[] => updateItem<Staff>(STORAGE_KEYS.STAFF, staff),
  deleteStaff: (id: string): Staff[] => deleteItem<Staff>(STORAGE_KEYS.STAFF, id),

  // Warehouses
  getWarehouses: (): Warehouse[] => getCollection<Warehouse>(STORAGE_KEYS.WAREHOUSES),
  saveWarehouses: (data: Warehouse[]) => saveCollection(STORAGE_KEYS.WAREHOUSES, data),
  addWarehouse: (wh: Warehouse): Warehouse[] => addItem<Warehouse>(STORAGE_KEYS.WAREHOUSES, wh),
  updateWarehouse: (wh: Partial<Warehouse> & { id: string }): Warehouse[] => updateItem<Warehouse>(STORAGE_KEYS.WAREHOUSES, wh),
  deleteWarehouse: (id: string): Warehouse[] => deleteItem<Warehouse>(STORAGE_KEYS.WAREHOUSES, id),

  // Support Tickets
  getTickets: (): SupportTicket[] => getCollection<SupportTicket>(STORAGE_KEYS.TICKETS),
  saveTickets: (data: SupportTicket[]) => saveCollection(STORAGE_KEYS.TICKETS, data),
  addTicket: (ticket: SupportTicket): SupportTicket[] => addItem<SupportTicket>(STORAGE_KEYS.TICKETS, ticket),
  updateTicket: (ticket: Partial<SupportTicket> & { id: string }): SupportTicket[] => updateItem<SupportTicket>(STORAGE_KEYS.TICKETS, ticket),
  deleteTicket: (id: string): SupportTicket[] => deleteItem<SupportTicket>(STORAGE_KEYS.TICKETS, id),

  // Clear all data
  clearAll: () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};
