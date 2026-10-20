import React from 'react';
import { NavigationTab } from '../../types';
import { AdminUser, getAdminArtworksApi } from '../../services/api';
import { BUYER_GROUPS, OWNER_TABS, type Workspace } from '../../services/workspace';
import { SafeImage } from '../common/SafeImage';
import { 
  LayoutDashboard, 
  Activity, 
  Users, 
  UserCheck, 
  Palette, 
  ClipboardCheck, 
  DollarSign, 
  Tag, 
  MessageSquare, 
  ShoppingBag, 
  CreditCard, 
  ReceiptText, 
  Truck, 
  Warehouse as WarehouseIcon, 
  Package, 
  FileText, 
  BarChart3, 
  HelpCircle, 
  ShieldAlert, 
  Settings, 
  User, 
  History,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Mail,
  LayoutTemplate,
  Banknote,
  CalendarRange,
  BadgePercent,
  RotateCcw,
  Store,
  Newspaper,
  Inbox,
  Sparkles,
  AlertCircle,
  LogOut,
  X,
  Lock,
  UserPlus,
} from 'lucide-react';

interface SidebarProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  onLogout?: () => void;
  adminUser?: AdminUser | null;
  /** 'buyer' shows only the buyer storefront screens (Buyer Admin sign-in). */
  workspace?: Workspace;
  /** Main admin only: jump between the main panel and the buyer panel without signing in again. */
  onSwitchWorkspace?: (workspace: Workspace) => void;
}

interface NavGroup {
  label: string;
  /** Shown as a dropdown that starts closed (opens itself when one of its pages is active). */
  dropdown?: boolean;
  icon?: React.ElementType;
  items: {
    tab: NavigationTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  collapsed,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
  onLogout,
  adminUser,
  workspace = 'main',
  onSwitchWorkspace,
}) => {
  const isBuyerWorkspace = workspace === 'buyer';
  const isOwner = !adminUser?.role || adminUser.role === 'superadmin';
  const [artworkCount, setArtworkCount] = React.useState<number | undefined>(undefined);
  // A section stays open unless the admin collapsed it, so the rail never hides a
  // screen behind an accidental click.
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({});

  React.useEffect(() => {
    // The artwork count belongs to the main panel; a buyer admin may not read it.
    if (isBuyerWorkspace) return;
    getAdminArtworksApi().then(res => {
      if (res && res.success) {
        setArtworkCount(res.data.length);
      }
    }).catch(console.error);
  }, [isBuyerWorkspace]);

  const allGroups: NavGroup[] = [
    {
      label: 'Main',
      items: [
        { tab: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { tab: 'products', label: 'Products', icon: Package },
        { tab: 'operations', label: 'Operations', icon: Activity, badge: '5 New' },
      ],
    },
    // Everything about sellers: accounts, KYC, exhibitions, collecting their art, paying them.
    {
      label: 'Seller',
      dropdown: true,
      icon: Users,
      items: [
        { tab: 'sellers', label: 'Sellers', icon: Users },
        { tab: 'seller-verification', label: 'Verification (KYC)', icon: UserCheck },
        { tab: 'seller-exhibitions', label: 'Exhibitions', icon: CalendarRange },
        { tab: 'delivery-management', label: 'Delivery (Pickups)', icon: Truck },
        { tab: 'product-verification', label: 'Product Verification', icon: ClipboardCheck },
        { tab: 'withdrawal-requests', label: 'Withdrawal Requests', icon: Banknote },
      ],
    },
    // Everything about reviewers.
    {
      label: 'Reviewer',
      dropdown: true,
      icon: ShieldAlert,
      items: [
        { tab: 'reviewers', label: 'Reviewers', icon: ShieldAlert },
        { tab: 'reviewer-appeals', label: 'Reviewer Appeals', icon: UserCheck },
      ],
    },
    // Where sellers and reviewers meet: artworks under review, pricing, offers, negotiation.
    {
      label: 'SellerReviewerConnect',
      dropdown: true,
      icon: Palette,
      items: [
        { tab: 'artwork-gallery', label: 'Artwork Gallery', icon: Palette, badge: artworkCount },
        { tab: 'artwork-table', label: 'Artwork Table', icon: FileText },
        { tab: 'reviews-dashboard', label: 'Reviews', icon: ClipboardCheck },
        { tab: 'pricing-dashboard', label: 'Pricing Engine', icon: DollarSign },
        { tab: 'offers', label: 'Artwork Offers', icon: Tag },
        { tab: 'negotiation-center', label: 'Negotiations', icon: MessageSquare },
      ],
    },
    {
      label: 'Buyer',
      items: [
        { tab: 'buyer-dashboard', label: 'Buyer Dashboard', icon: LayoutDashboard },
        { tab: 'buyers', label: 'Buyer Accounts', icon: Users },
        { tab: 'buyer-orders', label: 'Buyer Orders', icon: ShoppingBag },
        { tab: 'buyer-returns', label: 'Returns & Cancels', icon: RotateCcw },
        { tab: 'buyer-payments', label: 'Payment Ledger', icon: ReceiptText },
        { tab: 'buyer-holds', label: 'Holds & Sold', icon: Package },
        { tab: 'buyer-offer-queue', label: 'Offer Queue', icon: MessageSquare },
        { tab: 'buyer-enquiries', label: 'Buyer Enquiries', icon: Mail },
      ],
    },
    {
      label: 'Storefront',
      items: [
        { tab: 'storefront-content', label: 'Storefront Content', icon: LayoutTemplate },
        { tab: 'buyer-offers', label: 'Home Banners', icon: Tag },
        { tab: 'buyer-coupons', label: 'Coupons', icon: BadgePercent },
        { tab: 'site-pages', label: 'Site Pages & FAQ', icon: FileText },
        { tab: 'site-articles', label: 'Journal', icon: Newspaper },
        { tab: 'buyer-newsletter', label: 'Newsletter', icon: Inbox },
        { tab: 'store-settings', label: 'Store Settings', icon: Store },
      ],
    },
    {
      label: 'Acquisitions & Payments',
      items: [
        { tab: 'purchases', label: 'Purchases', icon: ShoppingBag },
        { tab: 'payments-dashboard', label: 'Payments', icon: CreditCard },
      ],
    },
    {
      label: 'Logistics & Vaults',
      items: [
        { tab: 'pickup-management', label: 'Logistics Pickups', icon: Truck },
        { tab: 'warehouse-dashboard', label: 'Warehouses', icon: WarehouseIcon },
        { tab: 'inventory', label: 'Inventory (SKUs)', icon: Package },
      ],
    },
    {
      label: 'Analytics & Reports',
      items: [
        { tab: 'analytics', label: 'Analytics', icon: BarChart3 },
        { tab: 'reports', label: 'Tax & Escrow Reports', icon: FileText, badge: 'PDF' },
      ],
    },
    {
      label: 'Support & Staff',
      items: [
        { tab: 'support-tickets', label: 'Support Desk', icon: HelpCircle },
        { tab: 'staff', label: 'Staff Management', icon: Users },
        { tab: 'roles-permissions', label: 'Roles & Access', icon: ShieldAlert },
      ],
    },
    {
      label: 'System & Admin',
      items: [
        { tab: 'notifications', label: 'Notifications', icon: Sparkles },
        { tab: 'app-content', label: 'App Content & FAQs', icon: FileText },
        { tab: 'metadata-settings', label: 'System Metadata', icon: Tag },
        { tab: 'security-biometrics', label: 'Security & Biometrics', icon: Lock },
        { tab: 'settings', label: 'Settings', icon: Settings },
        { tab: 'create-employee', label: 'Create Employee', icon: UserPlus },
        { tab: 'buyer-admins', label: 'Buyer Admins', icon: ShoppingBag },
        { tab: 'profile', label: 'Admin Profile', icon: User },
        { tab: 'audit-log', label: 'Audit Logs', icon: History },
        { tab: 'error-404', label: 'Error Pages', icon: AlertCircle },
      ],
    },
  ];

  // The buyer workspace keeps only the buyer and storefront sections, plus the
  // account page for changing the password.
  // An employee sees only the pages the main admin gave them, plus their account.
  const isEmployee = adminUser?.role === 'employee';
  const employeeTabs = new Set(adminUser?.allowedTabs || []);

  // The main admin manages buyer admin accounts from the buyer panel.
  const buyerAccountItems: NavGroup['items'] = isOwner
    ? [{ tab: 'buyer-admins', label: 'Buyer Admins', icon: ShoppingBag }, { tab: 'profile', label: 'My Account', icon: User }]
    : [{ tab: 'profile', label: 'My Account', icon: User }];

  const navGroups: NavGroup[] = isBuyerWorkspace
    ? [
        ...allGroups.filter((group) => BUYER_GROUPS.includes(group.label)),
        { label: 'Account', items: buyerAccountItems },
      ]
    : isEmployee
      ? [
          ...allGroups
            .map((group) => ({ ...group, items: group.items.filter((item) => item.tab !== 'profile' && employeeTabs.has(item.tab)) }))
            .filter((group) => group.items.length > 0),
          { label: 'Account', items: [{ tab: 'profile', label: 'My Account', icon: User }] },
        ]
      : isOwner
        ? // Buyer things live in the buyer panel, not in the main admin menu.
          allGroups
            .filter((group) => !BUYER_GROUPS.includes(group.label))
            .map((group) => ({ ...group, items: group.items.filter((item) => item.tab !== 'buyer-admins') }))
        : allGroups.map((group) => ({ ...group, items: group.items.filter((item) => !OWNER_TABS.includes(item.tab)) }));

  const activeGroupLabel = navGroups.find((group) => group.items.some((item) => item.tab === currentTab))?.label;

  React.useEffect(() => {
    if (!activeGroupLabel) return;
    setOpenGroups((prev) => (prev[activeGroupLabel] === true ? prev : { ...prev, [activeGroupLabel]: true }));
  }, [activeGroupLabel]);

  const toggleSection = (label: string) => {
    const startsOpen = !navGroups.find((g) => g.label === label)?.dropdown;
    setOpenGroups((prev) => ({ ...prev, [label]: !(prev[label] ?? startsOpen) }));
  };

  const handleNavClick = (tab: NavigationTab) => {
    setCurrentTab(tab);
    if (setMobileOpen) setMobileOpen(false);
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-50 h-screen transition-transform duration-300 flex flex-col bg-white dark:bg-zinc-950 border-r border-neutral-200 dark:border-zinc-800 ${
        collapsed ? 'w-20' : 'w-64'
      } ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-200 dark:border-zinc-800 shrink-0">
        <div
          onClick={() => handleNavClick(isBuyerWorkspace ? 'buyer-dashboard' : isEmployee ? (navGroups[0]?.items[0]?.tab || 'profile') : 'dashboard')}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold font-serif text-xl shadow-premium ${
              isBuyerWorkspace ? 'bg-[#4a1d3f] text-amber-200' : 'gold-gradient-bg text-white'
            }`}
          >
            {isBuyerWorkspace ? <ShoppingBag size={18} /> : 'S'}
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-serif font-bold text-xl tracking-tight text-neutral-900 dark:text-white flex items-center gap-1.5">
                SELL{' '}
                {isBuyerWorkspace ? (
                  <span className="text-xs font-sans px-1.5 py-0.5 rounded bg-[#4a1d3f] text-amber-100 font-semibold">BUYER</span>
                ) : (
                  <span className="text-xs font-sans px-1.5 py-0.5 rounded bg-gold-500/10 text-gold-600 dark:text-gold-400 font-semibold border border-gold-500/20">ADMIN</span>
                )}
              </h1>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-widest font-medium">
                {isBuyerWorkspace ? 'Storefront admin' : 'Art Acquisition'}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Mobile Drawer Close Button */}
          {setMobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
              title="Close Drawer"
            >
              <X size={18} />
            </button>
          )}

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </div>

      {/* Main admin: switch straight into the buyer panel (no second sign-in) */}
      {!isBuyerWorkspace && !isEmployee && (
        <div className="px-3 pt-4 shrink-0">
          <button
            onClick={() => {
              if (isOwner && onSwitchWorkspace) {
                onSwitchWorkspace('buyer');
                if (setMobileOpen) setMobileOpen(false);
              } else handleNavClick('buyer-login');
            }}
            title="Open the buyer panel"
            className={`w-full flex items-center gap-3 rounded-xl bg-[#4a1d3f] hover:bg-[#36142e] text-white shadow-premium transition-colors ${
              collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
            }`}
          >
            <ShoppingBag size={18} className="text-amber-200" />
            {!collapsed && (
              <span className="flex-1 text-left">
                <span className="block text-xs font-bold">Buyer</span>
                <span className="block text-[10px] text-white/60">Open buyer panel</span>
              </span>
            )}
          </button>
        </div>
      )}

      {/* Main admin inside the buyer panel: back to the main admin */}
      {isBuyerWorkspace && isOwner && onSwitchWorkspace && (
        <div className="px-3 pt-4 shrink-0">
          <button
            onClick={() => {
              onSwitchWorkspace('main');
              if (setMobileOpen) setMobileOpen(false);
            }}
            title="Back to the main admin"
            className={`w-full flex items-center gap-3 rounded-xl gold-gradient-bg text-white shadow-premium transition-opacity hover:opacity-90 ${
              collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
            }`}
          >
            <LayoutDashboard size={18} />
            {!collapsed && (
              <span className="flex-1 text-left">
                <span className="block text-xs font-bold">Main admin</span>
                <span className="block text-[10px] text-white/70">Back to the full panel</span>
              </span>
            )}
          </button>
        </div>
      )}

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group, gIdx) => {
          const isOpen = collapsed || (openGroups[group.label] ?? !group.dropdown);
          const GroupIcon = group.icon;
          const hasActive = group.items.some((item) => item.tab === currentTab);

          return (
            <div key={gIdx} className="space-y-1">
              {!collapsed && group.dropdown ? (
                <button
                  onClick={() => toggleSection(group.label)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                    hasActive || isOpen
                      ? 'border-gold-500/50 bg-gold-500/5 text-neutral-900 dark:text-white'
                      : 'border-neutral-200 dark:border-zinc-800 text-neutral-700 dark:text-neutral-300 hover:border-gold-500/50'
                  }`}
                >
                  {GroupIcon ? <GroupIcon size={16} className="shrink-0 text-gold-600" /> : null}
                  <span className="flex-1 text-left truncate">{group.label}</span>
                  <span className="text-[10px] font-semibold text-neutral-400">{group.items.length}</span>
                  <ChevronDown size={14} className={`shrink-0 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
                </button>
              ) : !collapsed && (
                <button
                  onClick={() => toggleSection(group.label)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold text-neutral-400 dark:text-zinc-500 uppercase tracking-wider hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`}
                  />
                </button>
              )}
              {isOpen && (
              <div className={group.dropdown && !collapsed ? 'ml-3 pl-2 border-l border-neutral-200 dark:border-zinc-800 space-y-1' : 'space-y-1'}>
              {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.tab;

              return (
                <button
                  key={item.tab}
                  onClick={() => handleNavClick(item.tab)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all ${
                    isActive
                      ? 'bg-gold-500 text-white shadow-premium font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100/80 dark:hover:bg-zinc-900/80'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-neutral-500 dark:text-zinc-400'} />
                  {!collapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-neutral-200 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
              </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer User Info & Logout Button */}
      {!collapsed ? (
        <div className="p-3 border-t border-neutral-200 dark:border-zinc-800 bg-neutral-50/50 dark:bg-zinc-900/50 flex items-center justify-between gap-2 shrink-0">
          <div 
            onClick={() => setCurrentTab('profile')}
            className="flex items-center gap-2.5 flex-1 min-w-0 p-1.5 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors"
            title="View Admin Profile"
          >
            <SafeImage
              src={adminUser?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"}
              alt={adminUser?.name || "Rahul Kapoor"}
              fallbackType="avatar"
              className="w-8 h-8 rounded-full border border-gold-500 object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                {adminUser?.name || "Rahul Kapoor"}
              </p>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">
                {adminUser?.role || "Super Administrator"}
              </p>
            </div>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-200 dark:hover:border-red-800/50 transition-all shrink-0 flex items-center gap-1 text-xs font-medium"
              title="Log Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      ) : (
        <div className="p-3 border-t border-neutral-200 dark:border-zinc-800 flex flex-col items-center gap-2 shrink-0">
          <SafeImage
            src={adminUser?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"}
            alt={adminUser?.name || "Rahul Kapoor"}
            fallbackType="avatar"
            className="w-8 h-8 rounded-full border border-gold-500 object-cover cursor-pointer"
            onClick={() => setCurrentTab('profile')}
            title={`${adminUser?.name || "Rahul Kapoor"} (Admin)`}
          />
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              title="Log Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      )}
    </aside>
  );
};
