import React, { useState, useEffect, useRef } from 'react';
import { NavigationTab, Seller, Reviewer, Artwork, Review, Offer, Purchase, Payment, Pickup, Warehouse, InventoryItem, SupportTicket, Staff } from './types';
import {
  MOCK_SELLERS,
  MOCK_REVIEWERS,
  MOCK_ARTWORKS,
  MOCK_REVIEWS,
  MOCK_OFFERS,
  MOCK_PURCHASES,
  MOCK_PAYMENTS,
  MOCK_PICKUPS,
  MOCK_WAREHOUSES,
  MOCK_INVENTORY,
  MOCK_SUPPORT_TICKETS,
  MOCK_STAFF
} from './mock/sellData';

// Layout & Common Components
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { Toaster } from 'sonner';

// Pages
import { LoginPage, ForgotPasswordPage, BuyerLoginPage } from './pages/AuthPages';
import { SubAdminsPage } from './pages/SubAdminsPage';
import { BUYER_TABS, OWNER_TABS, employeeCanOpen, employeeHome, getWorkspace, isEmployee, setWorkspace, type Workspace } from './services/workspace';
import { EmployeesPage } from './pages/EmployeesPage';
import { ProductsPage } from './pages/ProductsPage';
import { PayoutAppealsPage } from './pages/PayoutAppealsPage';
import { DashboardPage, OperationsDashboardPage, AnalyticsPage, AuditLogPage, CounterOffersPage, NegotiationsPage } from './pages/InsightsPages';
import { AdminProfilePage, readIdleMinutes } from './pages/AdminProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { routeUrl, tabFromLocation } from './services/router';
import { SellersPage, SellerDetailsPage, SellerVerificationPage } from './pages/SellerPages';
import { ReviewersPage, ReviewerDetailsPage, AssignmentsHistoryPage, ReviewerAppealsPage } from './pages/ReviewerPages';
import { ArtworkGalleryPage, ArtworkTablePage, ArtworkDetailsPage, ArtworkReviewPage } from './pages/ArtworkPages';
import { ReviewsDashboardPage, ReviewDetailsPage } from './pages/ReviewPages';
import { PricingDashboardPage, ArtworkPriceEvalPage } from './pages/PricingPages';
import { OffersPage, CreateOfferPage, OfferDetailsPage } from './pages/OffersPages';
import { BuyerOffersPage } from './pages/BuyerOffersPage';
import { NegotiationCenterPage } from './pages/NegotiationCenterPage';
import { PurchasesPage, PurchaseDetailsPage, PurchaseApprovalPage } from './pages/PurchasePages';
import { PaymentsDashboardPage, PaymentDetailsPage } from './pages/PaymentPages';
import {
  BuyersPage,
  BuyerDetailsPage,
  BuyerOrdersPage,
  BuyerOrderDetailsPage,
  BuyerPaymentsPage,
  BuyerHoldsPage,
} from './pages/BuyerCommercePages';
import { ArtworkOfferQueuePage } from './pages/ArtworkOfferQueuePage';
import { BuyerEnquiriesPage } from './pages/BuyerEnquiriesPage';
import {
  BuyerDashboardPage,
  CouponsPage,
  NewsletterPage,
  ReturnsPage,
  StoreSettingsPage,
} from './pages/BuyerStorePages';
import { ArticlesPage, SitePagesPage } from './pages/SiteContentPages';
import { StorefrontContentPage } from './pages/StorefrontContentPage';
import { SellerExhibitionsPage } from './pages/SellerProgramPages';
import { DeliveryManagementPage, ProductVerificationPage, WithdrawalRequestsPage } from './pages/OpsPages';
import { PickupManagementPage, PickupDetailsPage } from './pages/LogisticsPages';
import { WarehouseDashboardPage, WarehouseListPage, WarehouseDetailsPage } from './pages/WarehousePages';
import { InventoryPage, InventoryDetailsPage } from './pages/InventoryPages';
import { ReportsDashboardPage, SellerAnalyticsPage, ReviewerAnalyticsPage } from './pages/ReportsAnalyticsPages';
import { SupportTicketsPage, TicketDetailsPage, StaffPage, StaffDetailsPage, RolesPermissionsPage } from './pages/SupportStaffPages';
import { NotificationsPage, CreateNotificationPage, ErrorPages, AppContentPage } from './pages/SystemPages';
import { MetadataSettingsPage } from './pages/SystemPages/MetadataSettingsPage';
import { getStoredUser, fetchAdminProfileApi, AdminUser, removeAuthToken, logoutAdminApi } from './services/api';




export function App() {
  const [currentTab, setCurrentTab] = useState<NavigationTab>(() => {
    // Unknown paths (e.g. /dashboardxyz) open the 404 page.
    return tabFromLocation(getStoredUser() ? 'dashboard' : 'login');
  });


  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('sell_admin_theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });


  const [searchOpen, setSearchOpen] = useState(false);

  // Authenticated Admin User State
  const [adminUser, setAdminUser] = useState<AdminUser | null>(getStoredUser());

  // Sync URL when currentTab changes
  // A new page gets its own clean URL; /page/<id>?query set by the page itself is kept.
  useEffect(() => {
    if (currentTab === 'not-found') return;
    const first = window.location.pathname.split('/').filter(Boolean)[0] || '';
    if (first !== currentTab) {
      window.history.pushState(null, '', `/${currentTab}`);
    }
  }, [currentTab]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentTab(tabFromLocation(adminUser ? 'dashboard' : 'login'));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [adminUser]);

  // Initialize Google Translate Integration & Session
  useEffect(() => {


    fetchAdminProfileApi().then((res) => {
      if (res.success && res.admin) {
        setAdminUser(res.admin);
      }
    });
  }, []);

  // Sign out after the idle time chosen on the profile page (off by default).
  useEffect(() => {
    if (!adminUser) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let minutes = readIdleMinutes();
    const arm = () => {
      if (timer) clearTimeout(timer);
      if (minutes > 0) timer = setTimeout(() => handleLogoutRef.current(), minutes * 60 * 1000);
    };
    const onChange = () => {
      minutes = readIdleMinutes();
      arm();
    };
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    window.addEventListener('sell-admin-idle-changed', onChange);
    arm();
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, arm));
      window.removeEventListener('sell-admin-idle-changed', onChange);
    };
  }, [adminUser]);

  const handleLogout = async () => {
    // A buyer-workspace session returns to the Buyer login it came from.
    // A buyer admin returns to the Buyer login; the main admin to the main login.
    const backTo: NavigationTab = adminUser?.role === 'buyer_admin' ? 'buyer-login' : 'login';
    setWorkspace('main');
    try {
      await logoutAdminApi();
    } catch (e) {
      console.error('Logout API failed', e);
    }
    removeAuthToken();
    setAdminUser(null);
    setCurrentTab(backTo);
  };

  // The idle timer always calls the latest logout.
  const handleLogoutRef = useRef(handleLogout);
  handleLogoutRef.current = handleLogout;

  // Selected State for Detail Views
    const [selectedSeller, setSelectedSeller] = useState<Seller>(MOCK_SELLERS[0]);
    const [selectedReviewer, setSelectedReviewer] = useState<Reviewer>(MOCK_REVIEWERS[0]);
    const [selectedArtwork, setSelectedArtwork] = useState<Artwork>(MOCK_ARTWORKS[0]);
    const [selectedReview, setSelectedReview] = useState<Review>(MOCK_REVIEWS[0]);
    const [selectedOffer, setSelectedOffer] = useState<Offer>(MOCK_OFFERS[0]);
    const [selectedPurchase, setSelectedPurchase] = useState<Purchase>(MOCK_PURCHASES[0]);
    const [selectedPayment, setSelectedPayment] = useState<Payment>(MOCK_PAYMENTS[0]);
    const [selectedPickup, setSelectedPickup] = useState<Pickup>(MOCK_PICKUPS[0]);
    const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse>(MOCK_WAREHOUSES[0]);
    const [selectedInventory, setSelectedInventory] = useState<InventoryItem>(MOCK_INVENTORY[0]);
    const [selectedTicket, setSelectedTicket] = useState<SupportTicket>(MOCK_SUPPORT_TICKETS[0]);
    const [selectedStaff, setSelectedStaff] = useState<Staff>(MOCK_STAFF[0]);

    // Buyer commerce screens read live rows by id, not the mock selection objects above.
    const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(null);
    const [selectedCommerceOrderId, setSelectedCommerceOrderId] = useState<string | null>(null);

    // Detail pages carry the record id in the URL: /buyer-details/<id>, /buyer-order-details/<id>.
    const urlParam = () => decodeURIComponent(window.location.pathname.split('/').filter(Boolean)[1] || '');
    // After sign-in, go back to the link that was opened, or the dashboard.
    const openAfterLogin = () => {
      let target = '';
      try {
        target = sessionStorage.getItem('sell_after_login') || '';
        sessionStorage.removeItem('sell_after_login');
      } catch {
        /* storage blocked */
      }
      if (target && target.startsWith('/') && !target.startsWith('//')) {
        window.history.replaceState(null, '', target);
        const tab = tabFromLocation('dashboard');
        setCurrentTab(tab === 'login' || tab === 'forgot-password' ? 'dashboard' : tab);
      } else {
        setCurrentTab('dashboard');
      }
    };

    const openBuyer = (id: string) => {
      setSelectedBuyerId(id);
      window.history.pushState(null, '', routeUrl('buyer-details', id));
      setCurrentTab('buyer-details');
    };

    const openCommerceOrder = (id: string) => {
      setSelectedCommerceOrderId(id);
      window.history.pushState(null, '', routeUrl('buyer-order-details', id));
      setCurrentTab('buyer-order-details');
    };

    // Dark Mode Class Handler & Storage Sync
    useEffect(() => {
      if (darkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('sell_admin_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('sell_admin_theme', 'light');
      }
    }, [darkMode]);

    // Bumped to re-render when the main admin switches panels (the choice is kept in localStorage).
    const [, setWorkspaceVersion] = useState(0);
    const workspace = getWorkspace(adminUser);
    const isOwner = !!adminUser && (!adminUser.role || adminUser.role === 'superadmin');

    const switchWorkspace = (next: Workspace) => {
      setWorkspace(next);
      setWorkspaceVersion((v) => v + 1);
      setCurrentTab(next === 'buyer' ? 'buyer-dashboard' : 'dashboard');
    };

    // Route Protection & Auto-Redirect
    useEffect(() => {
      if (adminUser) {
        if (currentTab === 'login' || currentTab === 'forgot-password') {
          setCurrentTab(workspace === 'buyer' ? 'buyer-dashboard' : isEmployee(adminUser) ? employeeHome(adminUser) : 'dashboard');
        } else if (currentTab === 'not-found') {
          // Stay on the 404 page.
        } else if (isEmployee(adminUser) && !employeeCanOpen(adminUser, currentTab)) {
          // Employees see only their assigned pages; the backend refuses the rest anyway.
          setCurrentTab(employeeHome(adminUser));
        } else if (adminUser.role === 'buyer_admin' && OWNER_TABS.includes(currentTab)) {
          setCurrentTab('buyer-dashboard');
        } else if (isOwner && workspace === 'main' && currentTab !== 'profile' && (BUYER_TABS.includes(currentTab) || currentTab === 'buyer-admins')) {
          // Buyer screens belong to the buyer panel: open it there.
          setWorkspace('buyer');
          setWorkspaceVersion((v) => v + 1);
        } else if (
          workspace === 'buyer' &&
          currentTab !== 'buyer-login' &&
          !BUYER_TABS.includes(currentTab) &&
          !(isOwner && currentTab === 'buyer-admins')
        ) {
          // The buyer workspace only has buyer screens; the backend refuses the rest anyway.
          setCurrentTab('buyer-dashboard');
        }
      } else {
        if (currentTab !== 'login' && currentTab !== 'forgot-password' && currentTab !== 'buyer-login' && currentTab !== 'not-found') {
          // Remember the link (with its id and query) to open it after sign-in.
          try {
            sessionStorage.setItem('sell_after_login', window.location.pathname + window.location.search);
          } catch {
            /* storage blocked */
          }
          setCurrentTab('login');
        }
      }
    }, [adminUser, currentTab, workspace]);

    // The Buyer login is full screen. Reached while signed in (the sidebar's
    // Buyer button), signing in there replaces the current session.
    if (currentTab === 'buyer-login') {
      return (
        <>
          <Toaster position="top-right" richColors />
          <BuyerLoginPage setCurrentTab={setCurrentTab} onLoginSuccess={(user) => setAdminUser(user)} />
        </>
      );
    }

    // Full Screen Auth Pages (No Sidebar/Navbar)
    if (!adminUser) {
      if (currentTab === 'not-found') {
        return <NotFoundPage fullScreen goHome={() => setCurrentTab('login')} homeLabel="Go to sign in" />;
      }
      if (currentTab === 'forgot-password') {
        return (
          <>
            <Toaster position="top-right" richColors />
            <ForgotPasswordPage setCurrentTab={setCurrentTab} />
          </>
        );
      }
      return (
        <>
          <Toaster position="top-right" richColors />
          <LoginPage setCurrentTab={setCurrentTab} onLoginSuccess={(user) => { setAdminUser(user); openAfterLogin(); }} />
        </>
      );
    }

    if (currentTab === 'login' || currentTab === 'forgot-password') {
      return null; // Will be redirected by useEffect
    }

    const renderContent = () => {
      switch (currentTab) {
        case 'not-found':
          return (
            <NotFoundPage
              goHome={() => setCurrentTab(workspace === 'buyer' ? 'buyer-dashboard' : isEmployee(adminUser) ? employeeHome(adminUser) : 'dashboard')}
            />
          );
        case 'dashboard':
          return <DashboardPage setCurrentTab={setCurrentTab} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;
        case 'operations':
          return <OperationsDashboardPage setCurrentTab={setCurrentTab} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;

        // Sellers
        case 'sellers':
          return <SellersPage setCurrentTab={setCurrentTab} selectedSeller={selectedSeller} setSelectedSeller={setSelectedSeller} />;
        case 'seller-details':
          return <SellerDetailsPage setCurrentTab={setCurrentTab} selectedSeller={selectedSeller} setSelectedSeller={setSelectedSeller} />;
        case 'seller-verification':
          return <SellerVerificationPage setCurrentTab={setCurrentTab} selectedSeller={selectedSeller} setSelectedSeller={setSelectedSeller} />;

        // Reviewers
        case 'reviewers':
          return <ReviewersPage setCurrentTab={setCurrentTab} selectedReviewer={selectedReviewer} setSelectedReviewer={setSelectedReviewer} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;
        case 'reviewer-appeals':
          return <ReviewerAppealsPage setCurrentTab={setCurrentTab} selectedReviewer={selectedReviewer} setSelectedReviewer={setSelectedReviewer} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;
        case 'reviewer-details':
          return <ReviewerDetailsPage setCurrentTab={setCurrentTab} selectedReviewer={selectedReviewer} setSelectedReviewer={setSelectedReviewer} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;
        case 'assign-reviewer':
          return <AssignmentsHistoryPage setCurrentTab={setCurrentTab} selectedReviewer={selectedReviewer} setSelectedReviewer={setSelectedReviewer} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;

        // Artworks
        case 'artwork-gallery':
          return <ArtworkGalleryPage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;
        case 'artwork-table':
          return <ArtworkTablePage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;
        case 'artwork-details':
          return <ArtworkDetailsPage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} setSelectedSeller={setSelectedSeller} />;
        case 'artwork-review':
          return <ArtworkReviewPage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;

        // Reviews Queue
        case 'reviews-dashboard':
          return <ReviewsDashboardPage setCurrentTab={setCurrentTab} selectedReview={selectedReview} setSelectedReview={setSelectedReview} />;
        case 'review-details':
          return <ReviewDetailsPage setCurrentTab={setCurrentTab} selectedReview={selectedReview} setSelectedReview={setSelectedReview} />;

        // Pricing & Offers
        case 'pricing-dashboard':
          return <PricingDashboardPage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;
        case 'artwork-price-eval':
          return <ArtworkPriceEvalPage setCurrentTab={setCurrentTab} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;
        case 'offers':
          return <CounterOffersPage setCurrentTab={setCurrentTab} />;
        case 'buyer-offers':
          return <BuyerOffersPage setCurrentTab={setCurrentTab} />;
        case 'create-offer':
          return <CreateOfferPage setCurrentTab={setCurrentTab} selectedOffer={selectedOffer} setSelectedOffer={setSelectedOffer} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;
        case 'offer-details':
          return <OfferDetailsPage setCurrentTab={setCurrentTab} selectedOffer={selectedOffer} setSelectedOffer={setSelectedOffer} selectedArtwork={selectedArtwork} setSelectedArtwork={setSelectedArtwork} />;

        // Negotiation Center
        case 'negotiation-center':
          return <NegotiationsPage setCurrentTab={setCurrentTab} />;

        // Buyer Commerce (live backend)
        case 'buyers':
          return <BuyersPage openBuyer={openBuyer} openOrder={openCommerceOrder} />;
        case 'buyer-details':
          return <BuyerDetailsPage buyerId={urlParam() || selectedBuyerId} openOrder={openCommerceOrder} back={() => setCurrentTab('buyers')} />;
        case 'buyer-orders':
          return <BuyerOrdersPage openBuyer={openBuyer} openOrder={openCommerceOrder} />;
        case 'buyer-order-details':
          return <BuyerOrderDetailsPage orderId={urlParam() || selectedCommerceOrderId} openBuyer={openBuyer} back={() => setCurrentTab('buyer-orders')} />;
        case 'buyer-payments':
          return <BuyerPaymentsPage openOrder={openCommerceOrder} />;
        case 'buyer-holds':
          return <BuyerHoldsPage openBuyer={openBuyer} />;
        case 'buyer-enquiries':
          return <BuyerEnquiriesPage />;
        case 'buyer-offer-queue':
          return <ArtworkOfferQueuePage />;
        case 'buyer-dashboard':
          return <BuyerDashboardPage setCurrentTab={setCurrentTab} openOrder={openCommerceOrder} />;
        case 'buyer-coupons':
          return <CouponsPage />;
        case 'buyer-returns':
          return <ReturnsPage openOrder={openCommerceOrder} />;
        case 'buyer-newsletter':
          return <NewsletterPage />;
        case 'store-settings':
          return <StoreSettingsPage />;
        case 'site-pages':
          return <SitePagesPage />;
        case 'site-articles':
          return <ArticlesPage />;
        case 'seller-exhibitions':
          return <SellerExhibitionsPage />;
        case 'delivery-management':
          return <DeliveryManagementPage openVerification={() => setCurrentTab('product-verification')} />;
        case 'product-verification':
          return <ProductVerificationPage />;
        case 'withdrawal-requests':
          return <WithdrawalRequestsPage />;
        case 'storefront-content':
          return <StorefrontContentPage />;
        case 'buyer-admins':
          return <SubAdminsPage />;
        case 'create-employee':
          return <EmployeesPage />;
        case 'products':
          return <ProductsPage openPayoutAppeals={() => setCurrentTab('payout-appeals')} />;
        case 'payout-appeals':
          return <PayoutAppealsPage back={() => setCurrentTab('products')} />;

        // Purchases
        case 'purchases':
          return <PurchasesPage setCurrentTab={setCurrentTab} selectedPurchase={selectedPurchase} setSelectedPurchase={setSelectedPurchase} />;
        case 'purchase-details':
          return <PurchaseDetailsPage setCurrentTab={setCurrentTab} selectedPurchase={selectedPurchase} setSelectedPurchase={setSelectedPurchase} />;
        case 'purchase-approval':
          return <PurchaseApprovalPage setCurrentTab={setCurrentTab} selectedPurchase={selectedPurchase} setSelectedPurchase={setSelectedPurchase} />;

        // Payments
        case 'payments-dashboard':
          return <PayoutAppealsPage title="Payments" />;
        case 'payment-details':
          return <PaymentDetailsPage setCurrentTab={setCurrentTab} selectedPayment={selectedPayment} setSelectedPayment={setSelectedPayment} />;

        // Logistics
        case 'pickup-management':
          return <PickupManagementPage setCurrentTab={setCurrentTab} selectedPickup={selectedPickup} setSelectedPickup={setSelectedPickup} />;
        case 'pickup-details':
          return <PickupDetailsPage setCurrentTab={setCurrentTab} selectedPickup={selectedPickup} setSelectedPickup={setSelectedPickup} />;

        // Warehouses
        case 'warehouse-dashboard':
          return <WarehouseDashboardPage setCurrentTab={setCurrentTab} selectedWarehouse={selectedWarehouse} setSelectedWarehouse={setSelectedWarehouse} />;
        case 'warehouse-list':
          return <WarehouseListPage setCurrentTab={setCurrentTab} selectedWarehouse={selectedWarehouse} setSelectedWarehouse={setSelectedWarehouse} />;
        case 'warehouse-details':
          return <WarehouseDetailsPage setCurrentTab={setCurrentTab} selectedWarehouse={selectedWarehouse} setSelectedWarehouse={setSelectedWarehouse} />;

        // Inventory
        case 'inventory':
          return <InventoryPage setCurrentTab={setCurrentTab} selectedInventory={selectedInventory} setSelectedInventory={setSelectedInventory} />;
        case 'inventory-details':
          return <InventoryDetailsPage setCurrentTab={setCurrentTab} selectedInventory={selectedInventory} setSelectedInventory={setSelectedInventory} />;

        // Reports & Analytics
        case 'reports':
          return <ReportsDashboardPage setCurrentTab={setCurrentTab} />;
        case 'analytics':
          return <AnalyticsPage setCurrentTab={setCurrentTab} />;
        case 'seller-analytics':
          return <SellerAnalyticsPage setCurrentTab={setCurrentTab} />;
        case 'reviewer-analytics':
          return <ReviewerAnalyticsPage setCurrentTab={setCurrentTab} />;

        // Support Desk & Staff
        case 'support-tickets':
          return <SupportTicketsPage setCurrentTab={setCurrentTab} selectedTicket={selectedTicket} setSelectedTicket={setSelectedTicket} selectedStaff={selectedStaff} setSelectedStaff={setSelectedStaff} />;
        case 'ticket-details':
          return <TicketDetailsPage setCurrentTab={setCurrentTab} selectedTicket={selectedTicket} setSelectedTicket={setSelectedTicket} selectedStaff={selectedStaff} setSelectedStaff={setSelectedStaff} />;
        case 'staff':
          return <StaffPage setCurrentTab={setCurrentTab} selectedTicket={selectedTicket} setSelectedTicket={setSelectedTicket} selectedStaff={selectedStaff} setSelectedStaff={setSelectedStaff} />;
        case 'staff-details':
          return <StaffDetailsPage setCurrentTab={setCurrentTab} selectedTicket={selectedTicket} setSelectedTicket={setSelectedTicket} selectedStaff={selectedStaff} setSelectedStaff={setSelectedStaff} />;
        case 'roles-permissions':
          return <RolesPermissionsPage />;

        // System Pages
        case 'notifications':
          return <NotificationsPage setCurrentTab={setCurrentTab} />;
        case 'create-notification':
          return <CreateNotificationPage setCurrentTab={setCurrentTab} />;
        // Profile, settings and security are one page, opened from the sidebar profile card.
        case 'settings':
        case 'security-biometrics':
        case 'profile':
          return (
            <AdminProfilePage
              adminUser={adminUser}
              onProfileUpdated={setAdminUser}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              onLogout={handleLogout}
            />
          );
        case 'metadata-settings':
          return <MetadataSettingsPage setCurrentTab={setCurrentTab} />;
        case 'app-content':
          return <AppContentPage />;
        case 'audit-log':
          return <AuditLogPage setCurrentTab={setCurrentTab} />;
        case 'error-404':
        case 'error-403':
        case 'error-500':
        case 'error-network':
        case 'error-session':
          return <ErrorPages setCurrentTab={setCurrentTab} />;

        default:
          return <DashboardPage setCurrentTab={setCurrentTab} onSelectArtwork={(art) => { setSelectedArtwork(art); setCurrentTab('artwork-details'); }} />;
      }
    };

    return (
      <div className="min-h-screen bg-surface-light dark:bg-surface-darkBg text-neutral-900 dark:text-neutral-100 flex transition-colors">
          <Toaster position="top-right" richColors />

          {/* Mobile Drawer Overlay Backdrop */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* Collapsible / Mobile Responsive Sidebar */}
          <Sidebar
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
            onLogout={handleLogout}
            adminUser={adminUser}
            workspace={workspace}
            onSwitchWorkspace={switchWorkspace}
          />

          {/* Main Container */}
          <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ml-0 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
            {/* Top Navbar */}
            <Navbar
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
              openSearch={() => setSearchOpen(true)}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
              adminUser={adminUser}
              onLogout={handleLogout}
              mobileOpen={mobileMenuOpen}
              setMobileOpen={setMobileMenuOpen}
            />

            {/* Dynamic Page Content View */}
            <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in">
              {renderContent()}
            </main>
          </div>

          {/* Spotlight Global Search Modal (Ctrl + K) */}
          <GlobalSearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            setCurrentTab={setCurrentTab}
          />

        </div>
      );
    }

    export default App;
