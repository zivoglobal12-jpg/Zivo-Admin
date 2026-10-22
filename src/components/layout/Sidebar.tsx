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
  collapsed: collapsedSetting,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
  onLogout,
  adminUser,
  workspace = 'main',
  onSwitchWorkspace,
}) => {
  const isBuyerWorkspace = workspace === 'buyer';
  // The narrow icon rail is a desktop option; on phones the menu always shows labels.
  const [isDesktop, setIsDesktop] = React.useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const collapsed = collapsedSetting && isDesktop;

  // While the full-screen menu is open on a phone, the page behind it does not scroll.
  React.useEffect(() => {
    if (isDesktop || !mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isDesktop, mobileOpen]);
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
        { tab: 'operations', label: 'Operations', icon: Activity },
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
        { tab: 'roles-permissions', label: 'Roles & Access', icon: ShieldAlert },
      ],
    },
    {
      label: 'System & Admin',
      items: [
        { tab: 'notifications', label: 'Notifications', icon: Sparkles },
        { tab: 'app-content', label: 'App Content & FAQs', icon: FileText },
        { tab: 'metadata-settings', label: 'System Metadata', icon: Tag },
        { tab: 'create-employee', label: 'Create Employee', icon: UserPlus },
        { tab: 'buyer-admins', label: 'Buyer Admins', icon: ShoppingBag },
        { tab: 'audit-log', label: 'Audit Logs', icon: History },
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

  const avatarSrc = adminUser?.avatar || '';
  const displayName = adminUser?.name || 'Admin';
  const roleLabel = adminUser?.role === 'buyer_admin' ? 'Buyer admin' : adminUser?.role === 'employee' ? 'Employee' : 'Main admin';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const avatar = (size = 'w-9 h-9', onClick?: () => void, title?: string) =>
    avatarSrc ? (
      <SafeImage
        src={avatarSrc}
        alt={displayName}
        fallbackType="avatar"
        className={`${size} rounded-full object-cover ring-2 ring-brand-500/40 shrink-0 ${onClick ? 'cursor-pointer' : ''}`}
        onClick={onClick}
        title={title}
      />
    ) : (
      <div
        onClick={onClick}
        title={title}
        className={`${size} rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-white text-xs font-bold flex items-center justify-center shrink-0 ${
          onClick ? 'cursor-pointer' : ''
        }`}
      >
        {initials}
      </div>
    );

  return (
    <aside
      className={`fixed inset-0 lg:inset-auto lg:top-0 lg:left-0 z-50 w-full h-[100dvh] lg:h-screen pt-[env(safe-area-inset-top)] transition-all duration-300 flex flex-col bg-ink text-ink-text lg:border-r border-ink-line ${
        collapsed ? 'lg:w-20' : 'lg:w-64'
      } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      {/* Brand */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-ink-line shrink-0">
        <div
          onClick={() => handleNavClick(isBuyerWorkspace ? 'buyer-dashboard' : isEmployee ? navGroups[0]?.items[0]?.tab || 'profile' : 'dashboard')}
          className="flex items-center gap-3 cursor-pointer select-none min-w-0"
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-lg text-white shrink-0 shadow-premium ${
              isBuyerWorkspace ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-brand-500 to-violet-600'
            }`}
          >
            {isBuyerWorkspace ? <ShoppingBag size={18} /> : 'K'}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="font-display font-bold text-[17px] leading-tight tracking-tight text-ink-strong flex items-center gap-2">
                Kalivo
                <span
                  className={`text-[9px] font-sans font-bold tracking-wider px-1.5 py-0.5 rounded-md ${
                    isBuyerWorkspace ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200'
                  }`}
                >
                  {isBuyerWorkspace ? 'STORE' : 'ADMIN'}
                </span>
              </h1>
              <p className="text-[10px] text-ink-muted uppercase tracking-[0.14em] font-semibold">{isBuyerWorkspace ? 'Storefront console' : 'Art acquisition'}</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {setMobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink-strong hover:bg-ink-soft transition-colors"
              title="Close menu"
            >
              <X size={18} />
            </button>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-ink-muted hover:text-ink-strong hover:bg-ink-soft transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </div>

      {/* Panel switch */}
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
            className={`w-full flex items-center gap-3 rounded-xl border border-ink-line bg-ink-soft hover:border-emerald-500/40 hover:bg-emerald-500/10 text-ink-strong transition-colors ${
              collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
            }`}
          >
            <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <ShoppingBag size={15} />
            </span>
            {!collapsed && (
              <span className="flex-1 text-left">
                <span className="block text-xs font-semibold">Buyer panel</span>
                <span className="block text-[10px] text-ink-muted">Store, orders &amp; content</span>
              </span>
            )}
            {!collapsed && <ChevronRight size={14} className="text-ink-muted" />}
          </button>
        </div>
      )}

      {isBuyerWorkspace && isOwner && onSwitchWorkspace && (
        <div className="px-3 pt-4 shrink-0">
          <button
            onClick={() => {
              onSwitchWorkspace('main');
              if (setMobileOpen) setMobileOpen(false);
            }}
            title="Back to the main admin"
            className={`w-full flex items-center gap-3 rounded-xl border border-ink-line bg-ink-soft hover:border-brand-500/50 hover:bg-brand-500/10 text-ink-strong transition-colors ${
              collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5'
            }`}
          >
            <span className="w-7 h-7 rounded-lg bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-200 flex items-center justify-center shrink-0">
              <LayoutDashboard size={15} />
            </span>
            {!collapsed && (
              <span className="flex-1 text-left">
                <span className="block text-xs font-semibold">Main admin</span>
                <span className="block text-[10px] text-ink-muted">Back to the full panel</span>
              </span>
            )}
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 lg:px-3 py-4 space-y-5">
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
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    hasActive ? 'text-ink-strong bg-ink-soft' : 'text-ink-text hover:text-ink-strong hover:bg-ink-soft'
                  }`}
                >
                  {GroupIcon ? <GroupIcon size={16} className={`shrink-0 ${hasActive ? 'text-ink-accent' : 'text-ink-muted'}`} /> : null}
                  <span className="flex-1 text-left truncate">{group.label === 'SellerReviewerConnect' ? 'Seller & Reviewer' : group.label}</span>
                  <span className="text-[10px] font-semibold text-ink-muted tabular-nums">{group.items.length}</span>
                  <ChevronDown size={14} className={`shrink-0 text-ink-muted transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
                </button>
              ) : (
                !collapsed && (
                  <button
                    onClick={() => toggleSection(group.label)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between px-3 pt-1 pb-1.5 text-[10px] font-bold text-ink-muted uppercase tracking-[0.14em] hover:text-ink-text transition-colors"
                  >
                    <span>{group.label}</span>
                    <ChevronDown size={12} className={`shrink-0 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
                  </button>
                )
              )}
              {isOpen && (
                <div className={group.dropdown && !collapsed ? 'ml-[18px] pl-2.5 border-l border-ink-line space-y-0.5' : 'space-y-0.5'}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.tab;
                    return (
                      <button
                        key={item.tab}
                        onClick={() => handleNavClick(item.tab)}
                        title={collapsed ? item.label : undefined}
                        className={`relative w-full flex items-center gap-3 rounded-lg text-sm lg:text-[13px] transition-colors ${collapsed ? 'justify-center p-2.5' : 'px-3 py-3 lg:py-2'} ${
                          isActive ? 'bg-ink-active text-ink-strong font-semibold' : 'text-ink-text hover:text-ink-strong hover:bg-ink-soft font-medium'
                        }`}
                      >
                        {isActive && !collapsed && <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-brand-500 dark:bg-brand-400" />}
                        <Icon size={17} className={isActive ? 'text-ink-accent' : 'text-ink-muted'} />
                        {!collapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                        {!collapsed && item.badge !== undefined && item.badge !== null && item.badge !== '' && (
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                              isActive ? 'bg-brand-500 text-white' : 'bg-ink-line text-ink-text'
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
      </nav>

      {/* Account */}
      {!collapsed ? (
        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-ink-line shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleNavClick('profile')}
              className={`flex items-center gap-2.5 flex-1 min-w-0 p-2 rounded-xl transition-colors text-left ${
                currentTab === 'profile' ? 'bg-ink-active' : 'hover:bg-ink-soft'
              }`}
              title="My profile"
            >
              {avatar()}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-ink-strong truncate">{displayName}</p>
                <p className="text-[10px] text-ink-muted truncate">{roleLabel}</p>
              </div>
            </button>
            {onLogout && (
              <button onClick={onLogout} className="p-2 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-500/10 transition-colors shrink-0" title="Sign out">
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-ink-line flex flex-col items-center gap-2 shrink-0">
          {avatar('w-9 h-9', () => handleNavClick('profile'), `${displayName} · My profile`)}
          {onLogout && (
            <button onClick={onLogout} className="p-1.5 rounded-lg text-ink-muted hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-500/10 transition-colors" title="Sign out">
              <LogOut size={16} />
            </button>
          )}
        </div>
      )}
    </aside>
  );
};
