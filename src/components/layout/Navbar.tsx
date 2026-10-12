import React, { useState } from 'react';
import { NavigationTab, NotificationItem } from '../../types';
import { MOCK_NOTIFICATIONS } from '../../mock/sellData';
import { SafeImage } from '../common/SafeImage';
import { AdminUser } from '../../services/api';
import {
  Search,
  Bell,
  Sun,
  Moon,
  HelpCircle,
  User,
  LogOut,
  Settings,
  CheckCircle2,
  X,
  Command,
  Sparkles,
  Menu
} from 'lucide-react';

interface NavbarProps {
  currentTab: NavigationTab;
  setCurrentTab: (tab: NavigationTab) => void;
  openSearch: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  adminUser?: AdminUser | null;
  onLogout?: () => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  openSearch,
  darkMode,
  setDarkMode,
  adminUser,
  onLogout,
  mobileOpen = false,
  setMobileOpen,
}) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-neutral-200 dark:border-zinc-800 px-3 sm:px-4 md:px-6 flex items-center justify-between transition-colors gap-2">
        {/* Left Side: Mobile Menu Button & Global Search */}
        <div className="flex items-center gap-2 sm:gap-4 flex-1 max-w-xl min-w-0">
          {setMobileOpen && (
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors shrink-0"
              aria-label="Toggle Navigation Drawer"
            >
              <Menu size={20} />
            </button>
          )}

          <button
            onClick={openSearch}
            className="w-full flex items-center justify-between px-3 sm:px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-zinc-900 border border-neutral-200/80 dark:border-zinc-800 text-neutral-500 dark:text-zinc-400 text-xs hover:border-gold-500/50 transition-all group min-w-0"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search size={16} className="text-neutral-400 group-hover:text-gold-500 transition-colors shrink-0" />
              <span className="truncate">
                <span className="hidden sm:inline">Search Sellers, Artworks, Offers, SKUs...</span>
                <span className="sm:hidden">Search...</span>
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-zinc-800 px-2 py-0.5 rounded border border-neutral-200 dark:border-zinc-700 text-[10px] font-semibold text-neutral-500 dark:text-zinc-400 shrink-0">
              <Command size={10} />
              <span>K</span>
            </div>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun size={18} className="text-gold-400" /> : <Moon size={18} />}
          </button>

          {/* Help Center Button */}
          <button
            onClick={() => setHelpOpen(true)}
            className="hidden xs:flex p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
            title="Help & Documentation"
          >
            <HelpCircle size={18} />
          </button>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-500 ring-2 ring-white dark:ring-zinc-950 animate-pulse" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-sm sm:w-96 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-neutral-200 dark:border-zinc-800 p-4 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-gold-500" />
                    <h3 className="font-semibold text-sm text-neutral-900 dark:text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="bg-gold-500/10 text-gold-600 dark:text-gold-400 text-xs px-2 py-0.5 rounded-full font-semibold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={markAllRead}
                      className="text-[11px] font-medium text-gold-600 dark:text-gold-400 hover:underline"
                    >
                      Mark all as read
                    </button>
                    <button
                      onClick={() => setNotificationsOpen(false)}
                      className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="py-2 max-h-80 overflow-y-auto space-y-2">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setCurrentTab('notifications');
                        setNotificationsOpen(false);
                      }}
                      className={`p-3 rounded-xl cursor-pointer transition-colors flex items-start gap-3 ${item.read
                          ? 'bg-transparent hover:bg-neutral-50 dark:hover:bg-zinc-800/50'
                          : 'bg-gold-500/5 hover:bg-gold-500/10 border border-gold-500/20'
                        }`}
                    >
                      <div className="p-2 rounded-lg bg-gold-500/10 text-gold-600 dark:text-gold-400 shrink-0">
                        <Bell size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">{item.title}</p>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-0.5">{item.message}</p>
                        <span className="text-[10px] text-neutral-400 mt-1 block">{item.timeAgo}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-neutral-100 dark:border-zinc-800 text-center">
                  <button
                    onClick={() => {
                      setCurrentTab('notifications');
                      setNotificationsOpen(false);
                    }}
                    className="text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
                  >
                    View All Notifications Page →
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-[1px] bg-neutral-200 dark:bg-zinc-800 mx-1" />

          {/* Admin Avatar & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-zinc-900 transition-colors"
            >
              <SafeImage
                src={adminUser?.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"}
                alt="Admin Avatar"
                fallbackType="avatar"
                className="w-8 h-8 rounded-full border-2 border-gold-500 object-cover"
              />
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white">{adminUser?.name || 'Rahul Kapoor'}</p>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400">{adminUser?.role || 'Super Admin'}</p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-neutral-200 dark:border-zinc-800 p-2 z-50">
                <div className="p-3 border-b border-neutral-100 dark:border-zinc-800">
                  <p className="text-xs font-semibold text-neutral-900 dark:text-white">{adminUser?.name || 'Rahul Kapoor'}</p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">{adminUser?.email || 'rahul.kapoor@sellart.in'}</p>
                </div>

                <div className="py-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setCurrentTab('profile');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <User size={14} /> Profile & Password
                  </button>
                  <button
                    onClick={() => {
                      setCurrentTab('settings');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <Settings size={14} /> Platform Settings
                  </button>
                </div>

                <div className="pt-1 border-t border-neutral-100 dark:border-zinc-800">
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative">
            <button
              onClick={() => setHelpOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 dark:hover:text-white"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl gold-gradient-bg flex items-center justify-center text-white font-bold">
                ?
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">SELL Platform Documentation</h3>
                <p className="text-xs text-neutral-500">Super Admin Assistance & Workflow Guide</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-neutral-600 dark:text-neutral-300">
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 dark:border-zinc-700/50">
                <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">🔍 Ctrl + K Spotlight Search</h4>
                <p>Press Ctrl + K anywhere on the dashboard to open instant global search across 100+ Artworks, 50 Sellers, 20 Reviewers, Offers, and Vault Inventory.</p>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/50 dark:border-zinc-700/50">
                <h4 className="font-semibold text-neutral-900 dark:text-white mb-1">🖼️ Artwork Acquisition Cycle</h4>
                <p>Artist Submits Artwork → Curator Review & Score → AI & Valuation Engine → Official Offer & Negotiation → Purchase Executive Approval → Pickup & Vault Storage.</p>
              </div>

              <div className="p-3 rounded-xl bg-gold-500/10 border border-gold-500/20">
                <h4 className="font-semibold text-gold-600 dark:text-gold-400 mb-1">✨ Pure Frontend Interactive Demo</h4>
                <p>All tables, filters, modals, price evaluation sliders, chats, notifications, and permission toggles function in real-time local state.</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
