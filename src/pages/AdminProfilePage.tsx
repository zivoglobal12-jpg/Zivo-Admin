import React, { useEffect, useRef, useState } from 'react';
import { Camera, Clock, KeyRound, LogOut, Moon, RefreshCw, Save, ShieldCheck, Sun, Timer, User } from 'lucide-react';
import { toast } from 'sonner';
import { SafeImage } from '../components/common/SafeImage';
import { AdminUser, changeAdminPasswordApi, fetchAdminProfileApi, setStoredUser } from '../services/api';
import { AuditEntry, MyProfile, fetchMyActivityApi, updateMyProfileApi } from '../services/insightsApi';
import { formatDateTime } from './BuyerCommercePages';
import { SkeletonForm } from '../components/common/Skeleton';

/**
 * @route /profile — opened from the profile card at the bottom of the sidebar.
 * Profile, preferences and security in one place, all saved for real:
 * name, mobile and photo on the server; password through the server;
 * theme and idle sign-out on this browser.
 */

export const IDLE_KEY = 'sell_admin_idle_minutes';
export const IDLE_OPTIONS = [0, 15, 30, 60, 240];

const CARD = 'rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft p-6 space-y-4';
const INPUT =
  'w-full p-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 disabled:opacity-60';
const LABEL = 'text-[11px] font-semibold text-neutral-500 block mb-1';
const PRIMARY = 'px-5 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-2 disabled:opacity-50';

const ROLE: Record<string, string> = { superadmin: 'Main admin', buyer_admin: 'Buyer admin', employee: 'Employee' };

export function readIdleMinutes(): number {
  try {
    const v = Number(localStorage.getItem(IDLE_KEY));
    return IDLE_OPTIONS.includes(v) ? v : 0;
  } catch {
    return 0;
  }
}

const Title: React.FC<{ icon: React.ElementType; children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <h3 className="text-sm font-bold font-serif text-neutral-900 dark:text-white flex items-center gap-2">
    <Icon size={16} className="text-gold-500" /> {children}
  </h3>
);

export const AdminProfilePage: React.FC<{
  adminUser: AdminUser | null;
  onProfileUpdated: (admin: AdminUser) => void;
  darkMode?: boolean;
  setDarkMode?: (v: boolean) => void;
  onLogout?: () => void;
}> = ({ adminUser, onProfileUpdated, darkMode, setDarkMode, onLogout }) => {
  const [me, setMe] = useState<MyProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);

  const [idle, setIdle] = useState(readIdleMinutes());
  const [activity, setActivity] = useState<AuditEntry[]>([]);
  const [activityTotal, setActivityTotal] = useState(0);

  const load = () => {
    fetchAdminProfileApi().then((res) => {
      setLoaded(true);
      if (res.success && res.admin) {
        const a = res.admin as unknown as MyProfile;
        setMe(a);
        setName(a.name || '');
        setMobile(a.mobile || '');
      }
    });
    fetchMyActivityApi().then((res) => {
      if (res.success) {
        setActivity(res.data || []);
        setActivityTotal(res.total || 0);
      }
    });
  };
  useEffect(load, []);

  const applyUpdate = (admin?: MyProfile) => {
    if (!admin) return;
    setMe(admin);
    const merged = { ...(adminUser || {}), ...admin, avatar: admin.avatarUrl || admin.avatar } as AdminUser;
    setStoredUser(merged);
    onProfileUpdated(merged);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error('Enter your name');
    const digits = mobile.replace(/\D/g, '');
    if (digits && !/^[6-9]\d{9}$/.test(digits)) return toast.error('Enter a valid 10-digit mobile number');
    setSaving(true);
    const res = await updateMyProfileApi({ name: name.trim(), mobile: digits });
    setSaving(false);
    if (!res.success) return toast.error(res.message || 'Could not save');
    applyUpdate(res.admin);
    toast.success('Profile saved');
  };

  const pickPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Choose an image file');
    if (file.size > 5 * 1024 * 1024) return toast.error('Photo must be under 5 MB');
    const reader = new FileReader();
    reader.onload = async () => {
      setUploading(true);
      const res = await updateMyProfileApi({ avatar: String(reader.result) });
      setUploading(false);
      if (!res.success) return toast.error(res.message || 'Photo could not be uploaded');
      applyUpdate(res.admin);
      toast.success('Photo updated');
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) return toast.error('Enter your current password');
    if (newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (newPassword !== confirmPassword) return toast.error('New passwords do not match');
    if (newPassword === currentPassword) return toast.error('Choose a password different from the current one');
    setChanging(true);
    const res = await changeAdminPasswordApi(currentPassword, newPassword);
    setChanging(false);
    if (!res.success) return toast.error(res.message || 'Could not change the password');
    toast.success('Password changed');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const setIdleMinutes = (v: number) => {
    setIdle(v);
    try {
      localStorage.setItem(IDLE_KEY, String(v));
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event('sell-admin-idle-changed'));
    toast.success(v ? `You will be signed out after ${v >= 60 ? `${v / 60} hour(s)` : `${v} minutes`} without activity` : 'Automatic sign-out is off');
  };

  const avatar = me?.avatarUrl || me?.avatar || adminUser?.avatar || '';
  const strength = newPassword.length >= 12 && /[A-Z]/.test(newPassword) && /\d/.test(newPassword) ? 'Strong' : newPassword.length >= 8 ? 'Good' : newPassword ? 'Weak' : '';

  if (!loaded) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">My Profile</h1>
          <p className="text-xs text-neutral-500">Your details, password, preferences and recent activity.</p>
        </div>
        <SkeletonForm fields={4} />
        <div className="grid lg:grid-cols-2 gap-6">
          <SkeletonForm fields={2} />
          <SkeletonForm fields={2} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">My Profile</h1>
        <p className="text-xs text-neutral-500">Your details, password, preferences and recent activity.</p>
      </div>

      {/* Identity */}
      <div className={CARD}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative w-24 h-24 shrink-0">
            {avatar ? (
              <SafeImage src={avatar} alt={name} fallbackType="avatar" className="w-24 h-24 rounded-full object-cover border-2 border-gold-500" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gold-500/15 text-gold-700 flex items-center justify-center text-3xl font-bold">{(name || '?').slice(0, 1).toUpperCase()}</div>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 p-2 rounded-full gold-gradient-bg text-white shadow-premium"
              title="Change photo"
            >
              {uploading ? <RefreshCw size={14} className="animate-spin" /> : <Camera size={14} />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => (pickPhoto(e.target.files?.[0]), (e.target.value = ''))} />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">{me?.name || adminUser?.name || '—'}</h2>
            <p className="text-xs text-neutral-500">{me?.email || adminUser?.email}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-gold-500/15 text-gold-700">{ROLE[me?.role || adminUser?.role || ''] || me?.role}</span>
              {me?.createdAt ? <span className="text-[11px] text-neutral-500">Member since {formatDateTime(me.createdAt)}</span> : null}
              {me?.lastLoginAt ? <span className="text-[11px] text-neutral-500">· Last sign-in {formatDateTime(me.lastLoginAt)}</span> : null}
            </div>
          </div>
        </div>

        <form onSubmit={saveProfile} className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <div>
            <label className={LABEL}>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Email (sign-in id)</label>
            <input value={me?.email || adminUser?.email || ''} disabled className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Mobile</label>
            <div className="flex">
              <span className="px-3 flex items-center rounded-l-xl border border-r-0 border-neutral-200 dark:border-zinc-700 bg-neutral-100 dark:bg-zinc-800 text-sm text-neutral-500">+91</span>
              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                inputMode="numeric"
                placeholder="10-digit mobile"
                className={`${INPUT} rounded-l-none`}
              />
            </div>
          </div>
          <div className="flex items-end justify-end">
            <button type="submit" disabled={saving} className={PRIMARY}>
              {saving ? <RefreshCw size={13} className="animate-spin" /> : <Save size={13} />} {saving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Password */}
        <form onSubmit={changePassword} className={CARD}>
          <Title icon={KeyRound}>Change password</Title>
          <div>
            <label className={LABEL}>Current password</label>
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>New password (at least 6 characters)</label>
            <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={INPUT} />
            {strength ? (
              <p className={`text-[11px] mt-1 ${strength === 'Strong' ? 'text-emerald-600' : strength === 'Good' ? 'text-amber-600' : 'text-rose-600'}`}>Strength: {strength}</p>
            ) : null}
          </div>
          <div>
            <label className={LABEL}>Confirm new password</label>
            <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={INPUT} />
            {confirmPassword && confirmPassword !== newPassword ? <p className="text-[11px] mt-1 text-rose-600">Does not match</p> : null}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={changing} className={PRIMARY}>
              {changing ? <RefreshCw size={13} className="animate-spin" /> : <KeyRound size={13} />} {changing ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>

        {/* Preferences & security */}
        <div className={CARD}>
          <Title icon={ShieldCheck}>Preferences & security</Title>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white">Appearance</p>
              <p className="text-[11px] text-neutral-500">Light or dark theme on this browser</p>
            </div>
            {setDarkMode ? (
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold"
              >
                {darkMode ? <Sun size={14} className="text-gold-400" /> : <Moon size={14} />} {darkMode ? 'Dark' : 'Light'}
              </button>
            ) : null}
          </div>
          <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50">
            <div>
              <p className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                <Timer size={13} /> Sign out when idle
              </p>
              <p className="text-[11px] text-neutral-500">Signs you out of this browser after no activity</p>
            </div>
            <select
              value={idle}
              onChange={(e) => setIdleMinutes(Number(e.target.value))}
              className="p-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs font-bold"
            >
              <option value={0}>Never</option>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>1 hour</option>
              <option value={240}>4 hours</option>
            </select>
          </div>
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-zinc-800/50 space-y-1">
            <p className="text-xs font-bold text-neutral-900 dark:text-white">Access</p>
            <p className="text-[11px] text-neutral-500">
              {me?.role === 'employee'
                ? `You can open ${Math.max((me.permissions || []).length, 0)} page(s) the main admin gave you.`
                : me?.role === 'buyer_admin'
                  ? 'You manage the buyer storefront.'
                  : 'Full access to every page.'}
            </p>
            {me?.role === 'employee' && me.permissions?.length ? (
              <div className="flex flex-wrap gap-1 pt-1">
                {me.permissions.map((p) => (
                  <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-700">
                    {p.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          {onLogout ? (
            <button onClick={onLogout} className="w-full px-4 py-2.5 rounded-xl border border-rose-500/40 text-rose-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-rose-500/5">
              <LogOut size={14} /> Sign out
            </button>
          ) : null}
        </div>
      </div>

      {/* Activity */}
      <div className={CARD}>
        <div className="flex items-center justify-between">
          <Title icon={Clock}>My recent activity</Title>
          <span className="text-[11px] text-neutral-500">{activityTotal} recorded action(s)</span>
        </div>
        {activity.length ? (
          <ul className="divide-y divide-neutral-100 dark:divide-zinc-800">
            {activity.map((a) => (
              <li key={a.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <span className="text-xs text-neutral-800 dark:text-neutral-200">
                  <b>{a.action.replace(/_/g, ' ')}</b> · {a.entityType}
                  {a.toStatus ? ` → ${a.toStatus.replace(/_/g, ' ')}` : ''}
                  {a.reason ? <span className="text-neutral-500"> · {a.reason}</span> : null}
                </span>
                <span className="text-[11px] text-neutral-400">{formatDateTime(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-neutral-400 flex items-center gap-2">
            <User size={13} /> No actions recorded for you yet.
          </p>
        )}
      </div>
    </div>
  );
};
