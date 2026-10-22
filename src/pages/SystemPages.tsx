import React, { useState } from 'react';
import { NavigationTab, NotificationItem, AuditLog } from '../types';
import { MOCK_NOTIFICATIONS, MOCK_AUDIT_LOGS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import {
  Bell,
  Sparkles,
  Send,
  Settings,
  User,
  History,
  ShieldAlert,
  AlertOctagon,
  Lock,
  Mail,
  CheckCircle2,
  RefreshCw,
  Sun,
  Moon,
  Sliders,
  Globe,
  Fingerprint,
  Shield,
  Key,
  Trash2,
  Eye,
  X
} from 'lucide-react';
import { Language } from '../data/languages';
import { changeAdminPasswordApi, fetchNotificationsApi, sendBroadcastNotificationApi, deleteNotificationApi } from '../services/api';
import { toast } from 'sonner';

interface SystemPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  darkMode?: boolean;
  setDarkMode?: (dark: boolean) => void;
  currentLanguage?: Language;
  openLanguageModal?: () => void;
}

export const NotificationsPage: React.FC<SystemPagesProps> = ({ setCurrentTab }) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [targetFilter, setTargetFilter] = useState<'ALL' | 'seller' | 'reviewer'>('ALL');
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState<any | null>(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetchNotificationsApi();
      if (res && res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
      } else {
        setNotifications([]);
      }
    } catch (e) {
      console.error('Failed to fetch notifications from backend', e);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadNotifications();
  }, []);

  const filtered = notifications.filter(n => {
    const catMatch = filter === 'ALL' || n.category === filter || n.type === filter;
    const tgt = (n.target || 'all').toLowerCase();
    const tgtMatch = targetFilter === 'ALL' || tgt === 'all' || tgt === targetFilter || tgt.includes(targetFilter);
    return catMatch && tgtMatch;
  });

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const handleDeleteNotification = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setNotifications(prev => prev.filter(n => (n._id || n.id) !== id));
      if (selectedNotification && (selectedNotification._id || selectedNotification.id) === id) {
        setSelectedNotification(null);
      }
      await deleteNotificationApi(id);
      toast.success('Notification deleted successfully');
    } catch (err) {
      toast.error('Failed to delete notification');
      loadNotifications();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Platform System Notifications</h1>
          <p className="text-xs text-neutral-500">Real-time alerts across artwork submissions, curator reviews, and payouts.</p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={markAllRead} className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500">
            Mark All as Read
          </button>
          <button onClick={() => setCurrentTab('create-notification')} className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-semibold text-xs shadow-premium flex items-center gap-2">
            <Send size={14} /> Dispatch Broadcast Announcement
          </button>
        </div>
      </div>

      {/* Target App Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-neutral-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Target Audience:</span>
          <div className="flex items-center bg-neutral-100 dark:bg-zinc-800 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTargetFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-all ${targetFilter === 'ALL' ? 'bg-white dark:bg-zinc-900 text-neutral-900 dark:text-white shadow-xs font-bold' : 'text-neutral-500'}`}
            >
              All Targets
            </button>
            <button
              type="button"
              onClick={() => setTargetFilter('seller')}
              className={`px-3 py-1 rounded-lg transition-all ${targetFilter === 'seller' ? 'bg-amber-500 text-white font-bold' : 'text-neutral-500'}`}
            >
              🛍️ Seller App
            </button>
            <button
              type="button"
              onClick={() => setTargetFilter('reviewer')}
              className={`px-3 py-1 rounded-lg transition-all ${targetFilter === 'reviewer' ? 'bg-indigo-600 text-white font-bold' : 'text-neutral-500'}`}
            >
              🔍 Reviewer App
            </button>
          </div>
        </div>

        <button onClick={loadNotifications} className="text-xs text-neutral-500 hover:text-gold-500 flex items-center gap-1 font-semibold">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {['ALL', 'system', 'artwork', 'review', 'offer', 'payment', 'pickup'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${filter === cat
              ? 'gold-gradient-bg text-white shadow-premium'
              : 'bg-white dark:bg-zinc-900 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-zinc-800 hover:border-gold-500'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 text-neutral-400 text-xs flex items-center justify-center gap-2">
          <RefreshCw size={16} className="animate-spin text-gold-500" /> Loading system notifications...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 text-neutral-400 text-xs">
          No broadcast notifications found for the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n, idx) => {
            const tgt = (n.target || 'all').toLowerCase();
            const notifId = n._id || n.id || `notif-${idx}`;
            return (
              <div
                key={notifId}
                onClick={() => setSelectedNotification(n)}
                className={`p-4 rounded-2xl bg-white dark:bg-zinc-900 border ${n.read ? 'border-neutral-200 dark:border-zinc-800' : 'border-gold-500/40 bg-gold-500/5'} shadow-card-soft flex items-start justify-between gap-4 cursor-pointer hover:border-gold-500/70 transition-all`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 shrink-0">
                    <Bell size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${tgt === 'seller'
                        ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                        : tgt === 'reviewer'
                          ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                          : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                        }`}>
                        {tgt === 'seller' ? '🛍️ Seller App' : tgt === 'reviewer' ? '🔍 Reviewer App' : '🌐 Both Apps'}
                      </span>
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-white">{n.title}</h4>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1 line-clamp-2">{n.message}</p>
                    <span className="text-[10px] text-neutral-400 mt-1 block">{n.date || 'Today'} • {n.timeAgo || 'Just now'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNotification(n);
                    }}
                    title="View details"
                    className="p-2 rounded-xl bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-neutral-400 hover:text-gold-500 hover:bg-gold-500/10 transition-colors"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteNotification(notifId, e)}
                    title="Delete notification"
                    className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL DETAIL VIEW POPUP MODAL */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-neutral-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gold-500/10 text-gold-500">
                  <Bell size={20} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">Notification Details</h3>
                  <span className="text-[10px] text-neutral-400 uppercase font-bold">System Announcement</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedNotification(null)}
                className="p-2 rounded-full text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase border ${(selectedNotification.target || 'all').toLowerCase() === 'seller'
                  ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                  : (selectedNotification.target || 'all').toLowerCase() === 'reviewer'
                    ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
                    : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                  }`}>
                  {(selectedNotification.target || 'all').toLowerCase() === 'seller' ? '🛍️ Target: Seller App' : (selectedNotification.target || 'all').toLowerCase() === 'reviewer' ? '🔍 Target: Reviewer App' : '🌐 Target: Both Apps'}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-neutral-300 uppercase">
                  Category: {selectedNotification.category || selectedNotification.type || 'system'}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-base text-neutral-900 dark:text-white mb-2">{selectedNotification.title}</h4>
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/60 dark:border-zinc-800 text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed whitespace-pre-wrap">
                  {selectedNotification.message}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
                <span>Created: {selectedNotification.date || 'Today'}</span>
                <span>Time: {selectedNotification.timeAgo || 'Just now'}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100 dark:border-zinc-800">
              <button
                onClick={(e) => handleDeleteNotification(selectedNotification._id || selectedNotification.id, e)}
                className="px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <Trash2 size={14} /> Delete Notification
              </button>
              <button
                onClick={() => setSelectedNotification(null)}
                className="px-5 py-2 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold text-xs hover:opacity-90 transition-opacity"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CreateNotificationPage: React.FC<SystemPagesProps> = ({ setCurrentTab }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('seller');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and message are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendBroadcastNotificationApi({
        title: title.trim(),
        message: message.trim(),
        target: target,
        type: 'system',
      });

      if (res && res.success) {
        toast.success(`Broadcast announcement sent to ${target === 'seller' ? 'Seller App' : target === 'reviewer' ? 'Reviewer App' : 'Both Seller & Reviewer Apps'}!`);
        setCurrentTab('notifications');
      } else {
        toast.error(res?.message || 'Failed to dispatch broadcast notification');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error dispatching broadcast notification');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Create Broadcast Announcement</h1>
        <p className="text-xs text-neutral-500">Dispatch system push notifications to Seller App, Reviewer App, or Both.</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
        <div>
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Target Application Audience</label>
          <select value={target} onChange={(e) => setTarget(e.target.value)} className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-bold text-neutral-900 dark:text-white">
            <option value="seller">🛍️ Seller Mobile App Only</option>
            <option value="reviewer">🔍 Reviewer Mobile App Only</option>
            <option value="all">🌐 Both Seller & Reviewer Mobile Apps</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Announcement Title</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Festival Season Art Acquisition Drive" className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-semibold" />
        </div>

        <div>
          <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">Message Content</label>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} placeholder="Type announcement description..." className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs" />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button type="button" onClick={() => setCurrentTab('notifications')} className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
            {submitting ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
            {submitting ? 'Sending...' : 'Send Broadcast'}
          </button>
        </div>
      </form>
    </div>
  );
};

export const SettingsPage: React.FC<SystemPagesProps> = ({
  setCurrentTab,
  darkMode,
  setDarkMode,
  currentLanguage,
  openLanguageModal
}) => {
  const [autoApprove, setAutoApprove] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smtpServer, setSmtpServer] = useState('smtp.sellart.in');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('notifications@sellart.in');
  const [smtpPass, setSmtpPass] = useState('SuperSecretSmtpPass123!');
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30 Minutes');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">SELL Platform System Settings</h1>
        <p className="text-xs text-neutral-500">Configure general preferences, email gateway, security controls, and permissions.</p>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">

        {/* Display & Language Preferences */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Sliders size={16} className="text-gold-500" /> Display & Language Preferences
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Appearance Theme</p>
                <p className="text-[11px] text-neutral-500">Toggle between Dark Mode and Light Mode</p>
              </div>
              {setDarkMode && (
                <button
                  type="button"
                  onClick={() => {
                    setDarkMode(!darkMode);
                    toast.success(`Switched to ${!darkMode ? 'Dark' : 'Light'} Mode`);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-gold-500 shadow-sm transition-all"
                >
                  {darkMode ? <Sun size={15} className="text-gold-400" /> : <Moon size={15} />}
                  <span>{darkMode ? 'Dark' : 'Light'}</span>
                </button>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Platform Language</p>
                <p className="text-[11px] text-neutral-500">Select from 100+ World Languages</p>
              </div>
              {openLanguageModal && currentLanguage && (
                <button
                  type="button"
                  onClick={openLanguageModal}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl gold-gradient-bg text-white text-xs font-bold shadow-premium hover:opacity-95 transition-all"
                >
                  <Globe size={14} />
                  <span>{currentLanguage.flag} {currentLanguage.nativeName}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Email Gateway & SMTP Settings (Protected Plaintext Password) */}
        <div className="space-y-4 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Mail size={16} className="text-gold-500" /> SMTP Email Gateway Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-neutral-400 block mb-1">SMTP Host Server</label>
              <input
                type="text"
                value={smtpServer}
                onChange={(e) => setSmtpServer(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-900 dark:text-white font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-neutral-400 block mb-1">SMTP Port</label>
              <input
                type="text"
                value={smtpPort}
                onChange={(e) => setSmtpPort(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-900 dark:text-white font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-neutral-400 block mb-1">SMTP Username</label>
              <input
                type="text"
                value={smtpUser}
                onChange={(e) => setSmtpUser(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-900 dark:text-white font-mono focus:outline-none"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-semibold text-neutral-400">SMTP Password (Masked)</label>
                <button
                  type="button"
                  onClick={() => setShowSmtpPass(!showSmtpPass)}
                  className="text-[10px] font-bold text-gold-600 dark:text-gold-400"
                >
                  {showSmtpPass ? 'Hide' : 'Reveal'}
                </button>
              </div>
              <input
                type={showSmtpPass ? 'text' : 'password'}
                value={smtpPass}
                onChange={(e) => setSmtpPass(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-900 dark:text-white font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Security Controls */}
        <div className="space-y-4 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Lock size={16} className="text-gold-500" /> Security & Session Controls
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Two-Factor Authentication (2FA)</p>
                <p className="text-[11px] text-neutral-500">Require OTP code for super admin login</p>
              </div>
              <button
                type="button"
                onClick={() => setTwoFactorAuth(!twoFactorAuth)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${twoFactorAuth ? 'bg-gold-500 text-white' : 'bg-neutral-200 dark:bg-zinc-700 text-neutral-500'}`}
              >
                {twoFactorAuth ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Session Inactivity Timeout</p>
                <p className="text-[11px] text-neutral-500">Auto logout idle admin sessions</p>
              </div>
              <select
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                className="p-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-bold text-neutral-900 dark:text-white"
              >
                <option value="15 Minutes">15 Minutes</option>
                <option value="30 Minutes">30 Minutes</option>
                <option value="1 Hour">1 Hour</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 flex justify-end">
          <button type="button" onClick={() => toast.success('Platform system settings saved successfully!')} className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium">
            Save Platform Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export const ProfilePage: React.FC<SystemPagesProps> = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (!newPassword) {
      toast.error('Please enter a new password');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await changeAdminPasswordApi(currentPassword, newPassword);
      if (res && res.success) {
        toast.success('Security password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.message || 'Failed to update password');
      }
    } catch (err: any) {
      toast.error(err.message || 'Error updating password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white font-serif">Super Admin Profile</h1>
        <p className="text-xs text-neutral-500">Manage security credentials and administrator details.</p>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center gap-4 pb-4 border-b border-neutral-100 dark:border-zinc-800">
          <SafeImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80" alt="Rahul Kapoor" fallbackType="avatar" className="w-16 h-16 rounded-full object-cover border-2 border-gold-500" />
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">Rahul Kapoor</h3>
            <p className="text-xs text-neutral-500">Super Administrator • rahul.kapoor@sellart.in</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <h4 className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Lock size={15} className="text-gold-500" /> Security & Credentials Setup
          </h4>

          <div>
            <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password..."
              required
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-mono focus:outline-none focus:border-gold-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-500 block mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min. 6 characters)..."
              required
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-mono focus:outline-none focus:border-gold-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-neutral-500 block mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password..."
              required
              className="w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-mono focus:outline-none focus:border-gold-500"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium hover:opacity-95 transition-all flex items-center gap-2"
            >
              {loading && <RefreshCw size={13} className="animate-spin" />}
              <span>{loading ? 'Updating Credentials...' : 'Update Credentials'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AuditLogPage: React.FC<SystemPagesProps> = () => {
  const columns: Column<AuditLog>[] = [
    {
      key: 'adminName',
      header: 'Administrator',
      sortable: true,
      sortValue: (a) => a.adminName,
      accessor: (a) => (
        <div className="flex items-center gap-2">
          <SafeImage src={a.adminAvatar} alt={a.adminName} fallbackType="avatar" className="w-6 h-6 rounded-full object-cover" />
          <span className="font-semibold">{a.adminName}</span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action Executed',
      sortable: true,
      sortValue: (a) => a.action,
      accessor: (a) => <span className="font-bold text-gold-600 dark:text-gold-400">{a.action}</span>,
    },
    {
      key: 'module',
      header: 'Module',
      filterValues: ['Artwork', 'Reviewers', 'Offers', 'Payments', 'Logistics', 'Inventory'],
      filterFn: (a, val) => a.module === val,
      accessor: (a) => <span className="text-xs text-neutral-500">{a.module}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      accessor: (a) => <span className="text-xs text-neutral-700 dark:text-neutral-300 line-clamp-1">{a.description}</span>,
    },
    {
      key: 'date',
      header: 'Timestamp',
      sortable: true,
      sortValue: (a) => a.date + a.time,
      accessor: (a) => <span className="font-mono text-[11px] text-neutral-400">{a.date} {a.time}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Audit Trail & Security Logs</h1>
        <p className="text-xs text-neutral-500">Immutable administrative activity logs tracking system actions and approvals.</p>
      </div>

      <DataTable
        data={MOCK_AUDIT_LOGS}
        columns={columns}
        searchPlaceholder="Search audit logs..."
        searchField={(a) => `${a.adminName} ${a.action} ${a.description} ${a.module}`}
        title="Administrative Operations Audit Trail"
      />
    </div>
  );
};

export const ErrorPages: React.FC<SystemPagesProps> = ({ setCurrentTab }) => {
  const [type, setType] = useState<'404' | '403' | '500' | 'network' | 'session'>('404');

  return (
    <div className="space-y-6 max-w-3xl mx-auto text-center">
      <div className="flex justify-center gap-2 flex-wrap">
        {(['404', '403', '500', 'network', 'session'] as const).map(t => (
          <button key={t} onClick={() => setType(t)} className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase ${type === t ? 'gold-gradient-bg text-white' : 'bg-white dark:bg-zinc-900 text-neutral-500 border border-neutral-200 dark:border-zinc-800'}`}>
            {t} Preview
          </button>
        ))}
      </div>

      <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-2xl space-y-4">
        <h1 className="font-serif font-bold text-6xl text-gold-500">{type.toUpperCase()}</h1>
        <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
          {type === '404' && 'Page Not Found'}
          {type === '403' && 'Access Forbidden'}
          {type === '500' && 'Internal Server Exception'}
          {type === 'network' && 'Network Disconnected'}
          {type === 'session' && 'Session Expired'}
        </h3>
        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
          {type === '404' && 'The requested admin page or artwork dossier resource could not be found.'}
          {type === '403' && 'You do not possess Super Admin permissions to access this financial module.'}
          {type === '500' && 'An unexpected administrative runtime error occurred.'}
          {type === 'network' && 'Internet connection interrupted. Check your network adapter.'}
          {type === 'session' && 'Your admin session timed out due to inactivity.'}
        </p>

        <button onClick={() => setCurrentTab('dashboard')} className="mt-4 px-6 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium">
          Return to Super Admin Dashboard
        </button>
      </div>
    </div>
  );
};

export const SecurityBiometricsPage: React.FC<SystemPagesProps> = ({ setCurrentTab }) => {
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(true);
  const [ipWhiteListing, setIpWhiteListing] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('30 Minutes');
  const [loginAlerts, setLoginAlerts] = useState(true);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white flex items-center gap-2">
          <Shield className="text-gold-500" size={24} /> Security & Biometrics Control Desk
        </h1>
        <p className="text-xs text-neutral-500">Configure institutional security protocols, biometric hardware authentication, 2FA, and active admin session controls.</p>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">

        {/* Biometric Hardware Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Fingerprint size={18} className="text-gold-500" /> Biometric Hardware Authentication
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Face ID / Touch ID Biometrics</p>
                <p className="text-[11px] text-neutral-500">Enable hardware biometric verification for reviewer session logins</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBiometricsEnabled(!biometricsEnabled);
                  toast.success(`Biometric Authentication ${!biometricsEnabled ? 'Enabled' : 'Disabled'}`);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${biometricsEnabled ? 'bg-gold-500 text-white' : 'bg-neutral-200 dark:bg-zinc-700 text-neutral-500'}`}
              >
                {biometricsEnabled ? 'ACTIVE' : 'OFF'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">New Device Login Alerts</p>
                <p className="text-[11px] text-neutral-500">Send email notification when account is accessed from new IP</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoginAlerts(!loginAlerts);
                  toast.success(`Login Alerts ${!loginAlerts ? 'Enabled' : 'Disabled'}`);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${loginAlerts ? 'bg-gold-500 text-white' : 'bg-neutral-200 dark:bg-zinc-700 text-neutral-500'}`}
              >
                {loginAlerts ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>

        {/* 2FA & Session Protocols */}
        <div className="space-y-4 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Lock size={18} className="text-gold-500" /> Authentication & Session Protocols
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Two-Factor Authentication (2FA)</p>
                <p className="text-[11px] text-neutral-500">Require OTP authenticator code for super admin portal</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTwoFactorAuth(!twoFactorAuth);
                  toast.success(`2FA Authentication ${!twoFactorAuth ? 'Enabled' : 'Disabled'}`);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${twoFactorAuth ? 'bg-gold-500 text-white' : 'bg-neutral-200 dark:bg-zinc-700 text-neutral-500'}`}
              >
                {twoFactorAuth ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">Session Inactivity Timeout</p>
                <p className="text-[11px] text-neutral-500">Auto logout idle administrator sessions</p>
              </div>
              <select
                value={sessionTimeout}
                onChange={(e) => {
                  setSessionTimeout(e.target.value);
                  toast.success(`Session Timeout set to ${e.target.value}`);
                }}
                className="p-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-bold text-neutral-900 dark:text-white"
              >
                <option value="15 Minutes">15 Minutes</option>
                <option value="30 Minutes">30 Minutes</option>
                <option value="1 Hour">1 Hour</option>
                <option value="4 Hours">4 Hours</option>
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 border border-neutral-200/80 dark:border-zinc-700/80 flex items-center justify-between md:col-span-2">
              <div>
                <p className="text-xs font-bold text-neutral-900 dark:text-white">IP Whitelisting & Restricted Gateway</p>
                <p className="text-[11px] text-neutral-500">Restrict portal login strictly to registered corporate IP range</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIpWhiteListing(!ipWhiteListing);
                  toast.success(`IP Whitelisting ${!ipWhiteListing ? 'Enabled' : 'Disabled'}`);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${ipWhiteListing ? 'bg-gold-500 text-white' : 'bg-neutral-200 dark:bg-zinc-700 text-neutral-500'}`}
              >
                {ipWhiteListing ? 'STRICT IP' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>

        {/* Active Administrator Sessions */}
        <div className="space-y-3 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-serif flex items-center gap-2">
            <Key size={18} className="text-gold-500" /> Active Session Connections
          </h3>

          <div className="space-y-2">
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/60 border border-neutral-100 dark:border-zinc-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <p className="font-bold text-neutral-900 dark:text-white">Super Admin Dashboard Session (This Device)</p>
                  <p className="text-[11px] text-neutral-400">Chrome on Windows • IP: 127.0.0.1 (Localhost)</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 font-bold text-[10px]">CURRENT</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/60 border border-neutral-100 dark:border-zinc-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <div>
                  <p className="font-bold text-neutral-900 dark:text-white">Reviewer App Portal (Expo Metro)</p>
                  <p className="text-[11px] text-neutral-400">Reviewer Mobile Client • Employee REV-9082</p>
                </div>
              </div>
              <button
                onClick={() => toast.success('Remote reviewer session terminated.')}
                className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white font-bold text-[10px] transition-all"
              >
                Terminate Session
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-zinc-800 flex justify-between items-center">
          <button
            type="button"
            onClick={() => setCurrentTab('audit-log')}
            className="text-xs font-semibold text-gold-600 hover:underline flex items-center gap-1"
          >
            <History size={14} /> View Security Audit Logs
          </button>
          <button
            type="button"
            onClick={() => toast.success('Security & Biometrics settings saved successfully!')}
            className="px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium"
          >
            Save Security Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export { AppContentPage } from './SystemPages/AppContentPage';

