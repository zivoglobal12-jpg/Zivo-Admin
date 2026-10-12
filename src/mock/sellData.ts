import {
  Seller,
  Reviewer,
  Artwork,
  Review,
  Offer,
  Negotiation,
  Purchase,
  Payment,
  Pickup,
  Warehouse,
  InventoryItem,
  SupportTicket,
  Staff,
  AuditLog,
  NotificationItem,
  RolePermissions
} from '../types';

// High quality artwork images curated from Unsplash
const ART_IMAGES = [
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1578926375605-eaf7559b1458?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1576014131795-d440191a8e8b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1580136579312-94651dfd596d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=800&q=80',
];

const ARTIST_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
];

export const MOCK_SELLERS: Seller[] = Array.from({ length: 50 }).map((_, i) => {
  const names = [
    'Meera Sharma', 'Rajesh Verma', 'Ananya Roy', 'Kabir Mehta', 'Priya Patel',
    'Rahul Kapoor', 'Sunita Devi', 'Vikram Singh', 'Deepika Nair', 'Amitabh Roy',
    'Aarav Joshi', 'Kavita Chawla', 'Sanjay Dutt', 'Nisha Banerji', 'Tarun Khanna'
  ];
  const cities = ['Jaipur', 'Udaipur', 'Varanasi', 'Mumbai', 'Kolkata', 'New Delhi', 'Bengaluru', 'Chennai'];
  const categories = ['Miniature Painting', 'Tanjore Art', 'Madhubani', 'Marble Sculpture', 'Pichwai', 'Contemporary Canvas', 'Kalamkari', 'Pattachitra'];
  
  const name = names[i % names.length] + (i > 14 ? ` ${i + 1}` : '');
  const location = cities[i % cities.length];
  const category = categories[i % categories.length];
  
  return {
    id: `SEL-${1000 + i}`,
    name,
    avatar: ARTIST_AVATARS[i % ARTIST_AVATARS.length],
    location,
    category,
    artworkCount: Math.floor(Math.random() * 25) + 3,
    soldCount: Math.floor(Math.random() * 15) + 1,
    earnings: Math.floor(Math.random() * 450000) + 50000,
    rating: Number((4.0 + Math.random() * 1.0).toFixed(1)),
    kycStatus: i % 7 === 0 ? 'pending' : (i % 11 === 0 ? 'action_required' : 'verified'),
    status: i % 13 === 0 ? 'suspended' : 'active',
    email: `${name.toLowerCase().replace(/[^a-z]/g, '')}@artisanstudio.in`,
    phone: `+91 98${Math.floor(10000000 + Math.random() * 90000000)}`,
    joinedDate: `2025-${(i % 12 + 1).toString().padStart(2, '0')}-15`,
    bio: `Master artisan specializing in traditional ${category} with over ${5 + (i % 15)} years of physical studio heritage.`,
    documents: {
      idProof: { name: 'Aadhaar_Card_Verified.pdf', url: '#', status: 'approved' },
      artCertificate: { name: 'Heritage_Artisan_Guild_Cert.pdf', url: '#', status: 'approved' },
      bankDetails: { bankName: 'HDFC Bank', accountName: name, accountNo: `****${1234 + i}`, ifsc: 'HDFC0001092', status: 'verified' }
    }
  };
});

export const MOCK_REVIEWERS: Reviewer[] = Array.from({ length: 20 }).map((_, i) => {
  const names = [
    'Dr. Alok Nath', 'Prof. Sunita Rao', 'Devika Merchant', 'Karan Singhania', 'Dr. Meenakshi Sundaram',
    'Rohan Bose', 'Shalini Mathur', 'Arjun Saxena', 'Pooja Iyer', 'Vineet Agarwal'
  ];
  const name = names[i % names.length] + (i > 9 ? ` II` : '');
  
  return {
    id: `REV-${200 + i}`,
    name,
    avatar: ARTIST_AVATARS[(i + 2) % ARTIST_AVATARS.length],
    employeeId: `EMP-REV-${800 + i}`,
    expertise: ['Miniature Painting', 'Tanjore Art', 'Heritage Sculptures', 'Pichwai', 'Contemporary Acrylic'],
    assignedCount: Math.floor(Math.random() * 12) + 2,
    completedCount: Math.floor(Math.random() * 85) + 20,
    approvalRate: Math.floor(Math.random() * 25) + 70, // 70-95%
    performanceScore: Number((8.2 + Math.random() * 1.7).toFixed(1)),
    status: i % 6 === 0 ? 'busy' : (i % 9 === 0 ? 'on_leave' : 'active'),
    email: `${name.toLowerCase().replace(/[^a-z]/g, '')}@sellart.in`,
    phone: `+91 97${Math.floor(10000000 + Math.random() * 90000000)}`,
    joinedDate: `2024-03-10`,
    bio: `Senior Art Curator and certified authenticator for physical Indian masterworks.`
  };
});

export const MOCK_ARTWORKS: Artwork[] = Array.from({ length: 100 }).map((_, i) => {
  const titles = [
    'Royal Rajasthan — Miniature Painting',
    'Tanjore Gold Leaf Ganesha',
    'Banaras Ghats at Sunset — Oil on Canvas',
    'Pichwai Shrinathji Heritage Panel',
    'Kalamkari Tree of Life Tapestry',
    'Channapatna Craft Wooden Ensemble',
    'Bengal Pattachitra Ramayana Scroll',
    'Udaipur Royal Court Procession',
    'Jaipur Blue Pottery Vessel Antique',
    'Modern Madhubani Tree of Wisdom',
    'Varanasi Silk Weaver Abstract',
    'Hampi Stone Sculpture Replica'
  ];
  
  const statuses: Artwork['status'][] = ['submitted', 'reviewing', 'negotiation', 'approved', 'rejected', 'purchased'];
  const status = statuses[i % statuses.length];
  const expectedPrice = Math.floor(Math.random() * 75000) + 12000;
  const reviewerValuation = Math.floor(expectedPrice * (0.85 + Math.random() * 0.2));
  const sellOffer = Math.floor(reviewerValuation * 1.05);
  const seller = MOCK_SELLERS[i % MOCK_SELLERS.length];
  const reviewer = MOCK_REVIEWERS[i % MOCK_REVIEWERS.length];

  return {
    id: `ART-${1000 + i}`,
    title: `${titles[i % titles.length]} #${Math.floor(i / 10) + 1}`,
    artistId: seller.id,
    artistName: seller.name,
    artistAvatar: seller.avatar,
    category: seller.category,
    expectedPrice,
    reviewerValuation,
    sellOffer,
    finalPrice: status === 'purchased' ? sellOffer : undefined,
    status,
    reviewerId: reviewer.id,
    reviewerName: reviewer.name,
    dimensions: `${24 + (i % 12)}" x ${36 + (i % 10)}"`,
    medium: i % 2 === 0 ? 'Natural Pigments on Silk & Gold Leaf' : 'Oil on Hand-spun Cotton Canvas',
    year: '2025',
    imageUrl: ART_IMAGES[i % ART_IMAGES.length],
    secondaryImages: [ART_IMAGES[(i + 1) % ART_IMAGES.length], ART_IMAGES[(i + 2) % ART_IMAGES.length]],
    description: `Authentic handcrafted masterpiece executed with traditional technique. Features intricate gold foil application and natural vegetable dye pigmentation.`,
    provenance: `Directly from artist's family atelier in ${seller.location}. Certified hand-carved teak wood frame included.`,
    submittedDate: `2026-08-${(i % 12 + 1).toString().padStart(2, '0')}`
  };
});

export const MOCK_REVIEWS: Review[] = Array.from({ length: 30 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  const reviewer = MOCK_REVIEWERS[i % MOCK_REVIEWERS.length];
  const quality = Math.floor(Math.random() * 3) + 8;
  const authenticity = Math.floor(Math.random() * 2) + 9;
  const craftsmanship = Math.floor(Math.random() * 3) + 7;
  const creativity = Math.floor(Math.random() * 3) + 8;
  const condition = Math.floor(Math.random() * 2) + 9;
  const overall = Number(((quality + authenticity + craftsmanship + creativity + condition) / 5).toFixed(1));

  return {
    id: `REV-EVAL-${500 + i}`,
    artworkId: artwork.id,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    artistName: artwork.artistName,
    reviewerId: reviewer.id,
    reviewerName: reviewer.name,
    reviewerAvatar: reviewer.avatar,
    qualityScore: quality,
    authenticityScore: authenticity,
    craftsmanshipScore: craftsmanship,
    creativityScore: creativity,
    conditionScore: condition,
    overallScore: overall,
    recommendedPrice: artwork.reviewerValuation || 18500,
    aiEstimatedPrice: Math.floor((artwork.reviewerValuation || 18500) * 1.03),
    comments: `Exceptional pigment intensity and structural integrity. Verification of 24k gold leaf authenticity completed under magnifying spectrum analysis. Highly recommended for physical acquisition.`,
    date: `2026-08-10`,
    status: i % 4 === 0 ? 'in_review' : 'completed'
  };
});

export const MOCK_OFFERS: Offer[] = Array.from({ length: 25 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  const offerAmount = Math.floor(artwork.expectedPrice * 0.9);
  const diffPct = Number((((offerAmount - artwork.expectedPrice) / artwork.expectedPrice) * 100).toFixed(1));

  return {
    id: `OFF-${700 + i}`,
    artworkId: artwork.id,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    artistName: artwork.artistName,
    offerAmount,
    expectedPrice: artwork.expectedPrice,
    differencePercentage: diffPct,
    status: i % 5 === 0 ? 'accepted' : (i % 7 === 0 ? 'countered' : 'pending'),
    expiryDate: '2026-08-20',
    createdDate: `2026-08-${(i % 10 + 1).toString().padStart(2, '0')}`,
    message: `Official SELL Acquisition offer based on senior curator evaluation and current heritage art market indices.`
  };
});

export const MOCK_NEGOTIATIONS: Negotiation[] = Array.from({ length: 15 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  
  return {
    id: `NEG-${300 + i}`,
    artworkId: artwork.id,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    artistName: artwork.artistName,
    artistAvatar: artwork.artistAvatar,
    expectedPrice: artwork.expectedPrice,
    sellOffer: artwork.sellOffer || Math.floor(artwork.expectedPrice * 0.88),
    counterOffer: Math.floor(artwork.expectedPrice * 0.94),
    recommendedPrice: artwork.reviewerValuation || Math.floor(artwork.expectedPrice * 0.9),
    maxPrice: Math.floor(artwork.expectedPrice * 0.98),
    status: 'active',
    messages: [
      {
        id: 'm1',
        sender: 'admin',
        senderName: 'SELL Operations Team',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        text: `Greetings ${artwork.artistName}! Based on curator review, SELL would like to present an official acquisition offer of ₹${(artwork.sellOffer || 16500).toLocaleString('en-IN')}.`,
        timestamp: 'Yesterday at 2:30 PM',
        offerAmount: artwork.sellOffer || 16500
      },
      {
        id: 'm2',
        sender: 'artist',
        senderName: artwork.artistName,
        senderAvatar: artwork.artistAvatar,
        text: `Thank you for the evaluation. Given the 24k gold leaf materials and 80 hours of hand detailing, could we settle at ₹${(Math.floor(artwork.expectedPrice * 0.94)).toLocaleString('en-IN')}?`,
        timestamp: 'Yesterday at 5:15 PM',
        offerAmount: Math.floor(artwork.expectedPrice * 0.94)
      },
      {
        id: 'm3',
        sender: 'admin',
        senderName: 'SELL Operations Team',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        text: `We appreciate the craftsmanship detail. Let us review the budget with our acquisition committee.`,
        timestamp: 'Today at 10:00 AM'
      }
    ]
  };
});

export const MOCK_PURCHASES: Purchase[] = Array.from({ length: 20 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  
  return {
    id: `PUR-REC-${900 + i}`,
    purchaseId: `PUR-2026-${100 + i}`,
    artworkId: artwork.id,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    artistName: artwork.artistName,
    amount: artwork.expectedPrice * 0.9,
    paymentStatus: i % 4 === 0 ? 'pending' : 'paid',
    pickupStatus: i % 3 === 0 ? 'scheduled' : 'picked_up',
    warehouseStatus: i % 2 === 0 ? 'received' : 'inventoried',
    status: i % 6 === 0 ? 'pending_approval' : 'approved',
    date: `2026-08-${(i % 12 + 1).toString().padStart(2, '0')}`
  };
});

export const MOCK_PAYMENTS: Payment[] = Array.from({ length: 30 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  
  return {
    id: `PAY-${400 + i}`,
    transactionId: `TXN-IN-9874${i}`,
    artistName: artwork.artistName,
    artworkTitle: artwork.title,
    amount: artwork.expectedPrice * 0.9,
    status: i % 6 === 0 ? 'pending' : (i % 11 === 0 ? 'failed' : 'completed'),
    date: `2026-08-${(i % 12 + 1).toString().padStart(2, '0')}`,
    paymentMethod: i % 2 === 0 ? 'NEFT / RTGS Bank Transfer' : 'UPI Direct Settlement',
    bankRef: `HDFCR520260812${100 + i}`
  };
});

export const MOCK_PICKUPS: Pickup[] = Array.from({ length: 28 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  
  return {
    id: `PIC-${600 + i}`,
    pickupId: `PKP-2026-${10 + i}`,
    artistName: artwork.artistName,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    address: `${12 + i}, Crafts Village Studio, ${MOCK_SELLERS[i % MOCK_SELLERS.length].location}`,
    scheduledDate: `2026-08-${(i % 10 + 12).toString().padStart(2, '0')}`,
    driverName: ['Ramesh Kumar', 'Suresh Yadav', 'Vikram Express Logistics', 'Mahesh Rathore'][i % 4],
    driverPhone: `+91 99${Math.floor(10000000 + Math.random() * 90000000)}`,
    vehicleNo: `RJ-${14 + (i % 10)} GA ${1000 + i}`,
    status: i % 4 === 0 ? 'assigned' : (i % 5 === 0 ? 'in_progress' : 'completed'),
    coordinates: { lat: 26.9124 + (i * 0.01), lng: 75.7873 + (i * 0.01) }
  };
});

export const MOCK_WAREHOUSES: Warehouse[] = [
  {
    id: 'WH-01',
    name: 'Mumbai Central Art Vault',
    location: 'Bandra-Kurla Complex, Mumbai',
    capacity: 500,
    occupied: 340,
    available: 160,
    status: 'active',
    manager: 'Rajesh Gopinath',
    contact: '+91 9820011223',
    shelves: [
      { code: 'A-101', capacity: 50, used: 45 },
      { code: 'A-102', capacity: 50, used: 48 },
      { code: 'B-201', capacity: 100, used: 80 },
      { code: 'C-301', capacity: 150, used: 110 }
    ]
  },
  {
    id: 'WH-02',
    name: 'Delhi NCR Heritage Depot',
    location: 'Okhla Industrial Area Phase III, New Delhi',
    capacity: 600,
    occupied: 480,
    available: 120,
    status: 'active',
    manager: 'Sunil Malhotra',
    contact: '+91 9811099887',
    shelves: [
      { code: 'DL-1', capacity: 150, used: 140 },
      { code: 'DL-2', capacity: 150, used: 130 }
    ]
  },
  {
    id: 'WH-03',
    name: 'Jaipur Crafts & Miniature Hub',
    location: 'Sitapura Industrial Area, Jaipur',
    capacity: 400,
    occupied: 310,
    available: 90,
    status: 'active',
    manager: 'Hanuman Singh Shekhawat',
    contact: '+91 9414012345',
    shelves: [
      { code: 'JPR-A', capacity: 100, used: 95 }
    ]
  },
  {
    id: 'WH-04',
    name: 'Bengaluru West Logistics Center',
    location: 'Peenya Industrial Area, Bengaluru',
    capacity: 450,
    occupied: 200,
    available: 250,
    status: 'active',
    manager: 'Karthik Raja',
    contact: '+91 9900112233',
    shelves: [
      { code: 'BLR-01', capacity: 200, used: 90 }
    ]
  },
  {
    id: 'WH-05',
    name: 'Kolkata Portside Vault',
    location: 'Strand Road, Kolkata',
    capacity: 350,
    occupied: 180,
    available: 170,
    status: 'active',
    manager: 'Debabrata Sen',
    contact: '+91 9830055443',
    shelves: [
      { code: 'CCU-1', capacity: 150, used: 80 }
    ]
  }
];

export const MOCK_INVENTORY: InventoryItem[] = Array.from({ length: 100 }).map((_, i) => {
  const artwork = MOCK_ARTWORKS[i % MOCK_ARTWORKS.length];
  const warehouse = MOCK_WAREHOUSES[i % MOCK_WAREHOUSES.length];
  
  return {
    id: `INV-${1000 + i}`,
    sku: `SELL-ART-${2026}-${100 + i}`,
    artworkId: artwork.id,
    artworkTitle: artwork.title,
    artworkImage: artwork.imageUrl,
    artistName: artwork.artistName,
    warehouseName: warehouse.name,
    shelfCode: `${warehouse.name.substring(0, 3).toUpperCase()}-SHELF-${(i % 12) + 1}`,
    condition: i % 7 === 0 ? 'good' : 'pristine',
    purchasePrice: artwork.expectedPrice * 0.9,
    currentValue: artwork.expectedPrice * 1.15,
    status: i % 6 === 0 ? 'allocated' : (i % 8 === 0 ? 'dispatched' : 'in_stock'),
    dateAdded: `2026-08-01`,
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SELL-SKU-${2026}-${100 + i}`
  };
});

export const MOCK_SUPPORT_TICKETS: SupportTicket[] = Array.from({ length: 20 }).map((_, i) => {
  const seller = MOCK_SELLERS[i % MOCK_SELLERS.length];
  
  return {
    id: `TIC-${800 + i}`,
    ticketId: `TCK-2026-${100 + i}`,
    userName: seller.name,
    userRole: 'seller',
    userAvatar: seller.avatar,
    issue: i % 2 === 0 ? 'Pickup vehicle delay query' : 'Bank IFSC verification for payout',
    priority: i % 4 === 0 ? 'high' : 'medium',
    assignedTo: 'Super Admin',
    status: i % 3 === 0 ? 'resolved' : 'in_progress',
    date: `2026-08-${(i % 10 + 1).toString().padStart(2, '0')}`,
    messages: [
      {
        id: 'tm1',
        sender: 'user',
        text: 'Hello, the pickup driver scheduled for yesterday afternoon has not arrived at my studio yet. Could you please check the vehicle location?',
        timestamp: '10:30 AM'
      },
      {
        id: 'tm2',
        sender: 'admin',
        text: 'Hi Meera! We have notified our Jaipur logistics coordinator. Driver Ramesh Kumar is currently 15 mins away in transit.',
        timestamp: '10:45 AM'
      }
    ]
  };
});

export const MOCK_STAFF: Staff[] = [
  {
    id: 'STF-01',
    name: 'Rahul Kapoor',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    role: 'Super Admin',
    department: 'Executive Management',
    email: 'rahul.kapoor@sellart.in',
    status: 'active',
    lastActive: 'Just now',
    phone: '+91 98200 99887'
  },
  {
    id: 'STF-02',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    role: 'Operations',
    department: 'Art Acquisition Ops',
    email: 'priya.sharma@sellart.in',
    status: 'active',
    lastActive: '5 mins ago',
    phone: '+91 98111 22334'
  },
  {
    id: 'STF-03',
    name: 'Dr. Vikramaditya Roy',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    role: 'Reviewer Manager',
    department: 'Curation & Authentication',
    email: 'vikram.roy@sellart.in',
    status: 'active',
    lastActive: '1 hour ago',
    phone: '+91 97110 55443'
  },
  {
    id: 'STF-04',
    name: 'Neha Agarwal',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
    role: 'Finance',
    department: 'Treasury & Accounts',
    email: 'neha.agarwal@sellart.in',
    status: 'active',
    lastActive: '2 hours ago',
    phone: '+91 98330 66778'
  },
  {
    id: 'STF-05',
    name: 'Siddharth Varma',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    role: 'Logistics',
    department: 'Supply Chain & Vaults',
    email: 'siddharth.v@sellart.in',
    status: 'active',
    lastActive: 'Active 10m ago',
    phone: '+91 99009 88776'
  }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = Array.from({ length: 40 }).map((_, i) => {
  const staff = MOCK_STAFF[i % MOCK_STAFF.length];
  const actions = [
    { action: 'Approved Artwork', module: 'Artwork', desc: `Approved physical acquisition for ART-${1000 + i} ("Miniature Painting").` },
    { action: 'Assigned Reviewer', module: 'Reviewers', desc: `Assigned ART-${1005 + i} to Senior Curator Dr. Alok Nath.` },
    { action: 'Created Offer', module: 'Offers', desc: `Sent official SELL purchase offer of ₹18,500 for ART-${1010 + i}.` },
    { action: 'Approved Payout', module: 'Payments', desc: `Authorized NEFT disbursement TXN-IN-9874${i} to Meera Sharma.` },
    { action: 'Dispatched Driver', module: 'Logistics', desc: `Dispatched vehicle RJ-14 GA 1024 for studio pickup in Jaipur.` },
    { action: 'Inventoried Artwork', module: 'Inventory', desc: `Cataloged SKU SELL-ART-2026-${100 + i} into Vault Shelf A-101.` }
  ];
  const item = actions[i % actions.length];

  return {
    id: `LOG-${1000 + i}`,
    adminName: staff.name,
    adminAvatar: staff.avatar,
    action: item.action,
    module: item.module,
    description: item.desc,
    date: `2026-08-${(12 - Math.floor(i / 4)).toString().padStart(2, '0')}`,
    time: `${(10 + (i % 8)).toString().padStart(2, '0')}:${(15 + (i * 3) % 45).toString().padStart(2, '0')} IST`,
    status: i % 9 === 0 ? 'warning' : 'success'
  };
});

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'New Artwork Submitted',
    message: 'Artist Meera Sharma submitted "Royal Rajasthan Miniature Painting" for review.',
    category: 'artwork',
    date: '2026-08-12',
    timeAgo: '10m ago',
    read: false
  },
  {
    id: 'n2',
    title: 'Review Completed',
    message: 'Dr. Alok Nath completed score valuation (9.4/10) for ART-1002.',
    category: 'review',
    date: '2026-08-12',
    timeAgo: '45m ago',
    read: false
  },
  {
    id: 'n3',
    title: 'Counter Offer Received',
    message: 'Artist Rajesh Verma responded with counter offer of ₹24,000.',
    category: 'offer',
    date: '2026-08-12',
    timeAgo: '2h ago',
    read: false
  },
  {
    id: 'n4',
    title: 'Pickup Confirmed',
    message: 'Driver Ramesh Kumar completed physical pickup in Jaipur.',
    category: 'pickup',
    date: '2026-08-11',
    timeAgo: '1d ago',
    read: true
  },
  {
    id: 'n5',
    title: 'Payout Disbursement Successful',
    message: 'NEFT Transfer of ₹45,000 settled to HDFC account ending 1234.',
    category: 'payment',
    date: '2026-08-11',
    timeAgo: '1d ago',
    read: true
  }
];

export const INITIAL_ROLE_PERMISSIONS: RolePermissions[] = [
  {
    role: 'Super Admin',
    permissions: [
      { module: 'Sellers', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Reviewers', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Artworks', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Pricing & Offers', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Payments', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Logistics & Vaults', create: true, read: true, update: true, delete: true, approve: true }
    ]
  },
  {
    role: 'Operations',
    permissions: [
      { module: 'Sellers', create: true, read: true, update: true, delete: false, approve: true },
      { module: 'Reviewers', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Artworks', create: true, read: true, update: true, delete: false, approve: true },
      { module: 'Pricing & Offers', create: true, read: true, update: true, delete: false, approve: true },
      { module: 'Payments', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Logistics & Vaults', create: true, read: true, update: true, delete: false, approve: true }
    ]
  },
  {
    role: 'Reviewer Manager',
    permissions: [
      { module: 'Sellers', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Reviewers', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Artworks', create: false, read: true, update: true, delete: false, approve: true },
      { module: 'Pricing & Offers', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Payments', create: false, read: false, update: false, delete: false, approve: false },
      { module: 'Logistics & Vaults', create: false, read: true, update: false, delete: false, approve: false }
    ]
  },
  {
    role: 'Finance',
    permissions: [
      { module: 'Sellers', create: false, read: true, update: true, delete: false, approve: false },
      { module: 'Reviewers', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Artworks', create: false, read: true, update: false, delete: false, approve: false },
      { module: 'Pricing & Offers', create: false, read: true, update: true, delete: false, approve: true },
      { module: 'Payments', create: true, read: true, update: true, delete: true, approve: true },
      { module: 'Logistics & Vaults', create: false, read: true, update: false, delete: false, approve: false }
    ]
  }
];
