import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, RefreshCw, ShoppingBag, Trash2, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, Column } from '../components/common/DataTable';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { ConfirmationModal, TextInput } from '../components/forms/FormComponents';
import { ErrorNotice, formatDateTime } from './BuyerCommercePages';
import {
  SubAdminRow,
  createSubAdminApi,
  deleteSubAdminApi,
  fetchSubAdminsApi,
  updateSubAdminApi,
} from '../services/api';

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';

type Dialog =
  | { kind: 'create'; name: string; email: string; password: string }
  | { kind: 'password'; admin: SubAdminRow; password: string };

/**
 * @route /buyer-admins (main admin only)
 * Sub-admin accounts that sign in on the admin login page and see only
 * the buyer storefront screens.
 */
export const SubAdminsPage: React.FC = () => {
  const [admins, setAdmins] = useState<SubAdminRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SubAdminRow | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    fetchSubAdminsApi().then((res) => {
      if (cancelled) return;
      if (res.success) setAdmins(res.data || []);
      else setError(res.message || 'Buyer admins could not be loaded');
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const submit = async () => {
    if (!dialog) return;
    if (dialog.password.length < 8) {
      setFormError('Use a password of at least 8 characters.');
      return;
    }
    setBusy(true);
    setFormError(null);
    const res =
      dialog.kind === 'create'
        ? await createSubAdminApi({ name: dialog.name.trim(), email: dialog.email.trim(), password: dialog.password })
        : await updateSubAdminApi(dialog.admin.id, { password: dialog.password });
    setBusy(false);
    if (!res.success) {
      setFormError(res.message || 'The account could not be saved');
      return;
    }
    toast.success(
      dialog.kind === 'create'
        ? `${dialog.email.trim()} can now sign in on the admin login page`
        : `Password reset for ${dialog.admin.email}`
    );
    setDialog(null);
    refresh();
  };

  const toggle = async (admin: SubAdminRow) => {
    const res = await updateSubAdminApi(admin.id, { isActive: !admin.isActive });
    if (!res.success) {
      toast.error(res.message || 'The account could not be changed');
      return;
    }
    toast.success(admin.isActive ? `${admin.email} switched off — signed out everywhere` : `${admin.email} can sign in again`);
    refresh();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    const res = await deleteSubAdminApi(deleteTarget.id);
    setBusy(false);
    if (!res.success) {
      toast.error(res.message || 'The account could not be removed');
      return;
    }
    toast.success('Buyer admin removed');
    setDeleteTarget(null);
    refresh();
  };

  const columns: Column<SubAdminRow>[] = [
    {
      key: 'name',
      header: 'Buyer admin',
      accessor: (a) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-emerald-100 flex items-center justify-center">
            <ShoppingBag size={16} />
          </div>
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">{a.name}</p>
            <p className="text-[11px] text-neutral-500">{a.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'state', header: 'State', accessor: (a) => <StatusBadge status={a.isActive ? 'active' : 'suspended'} /> },
    {
      key: 'lastLoginAt',
      header: 'Last sign-in',
      accessor: (a) => <span className="text-[11px] text-neutral-500">{a.lastLoginAt ? formatDateTime(a.lastLoginAt) : 'Never'}</span>,
    },
    { key: 'createdAt', header: 'Created', accessor: (a) => <span className="text-[11px] text-neutral-500">{formatDateTime(a.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Buyer Admins</h1>
          <p className="text-xs text-neutral-500 max-w-2xl">
            Team members who manage only the buyer storefront: orders, returns, coupons, banners, site pages and enquiries.
            They sign in on the same admin login page, land in the buyer console, and never see sellers, reviewers or acquisitions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refresh} className={SECONDARY_BUTTON}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            onClick={() => {
              setFormError(null);
              setDialog({ kind: 'create', name: '', email: '', password: '' });
            }}
            className={PRIMARY_BUTTON}
          >
            <Plus size={16} /> New buyer admin
          </button>
        </div>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={refresh} />
      ) : (
        <DataTable
          data={admins}
          columns={columns}
          title="Accounts"
          description={`${admins.filter((a) => a.isActive).length} active of ${admins.length}`}
          searchPlaceholder="Search name or email…"
          searchField={(a) => `${a.name} ${a.email}`}
          isLoading={isLoading}
          emptyState={
            <EmptyState icon={UserPlus} title="No buyer admins yet" description="Create an account for whoever runs orders and the storefront." />
          }
          actions={(a) => (
            <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => toggle(a)}
                className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                  a.isActive
                    ? 'border-neutral-200 dark:border-zinc-800 text-neutral-600 dark:text-neutral-300 hover:border-gold-500'
                    : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {a.isActive ? 'Switch off' : 'Switch on'}
              </button>
              <button
                onClick={() => {
                  setFormError(null);
                  setDialog({ kind: 'password', admin: a, password: '' });
                }}
                title="Reset password"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500"
              >
                <KeyRound size={15} />
              </button>
              <button
                onClick={() => setDeleteTarget(a)}
                title="Remove account"
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        />
      )}

      {dialog ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">
                {dialog.kind === 'create' ? 'New buyer admin' : `Reset password · ${dialog.admin.email}`}
              </h2>
              <button onClick={() => setDialog(null)} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            {dialog.kind === 'create' ? (
              <>
                <div className="space-y-1.5">
                  <label className={LABEL}>Name</label>
                  <TextInput value={dialog.name} onChange={(val) => setDialog({ ...dialog, name: val })} placeholder="Priya Sharma" />
                </div>
                <div className="space-y-1.5">
                  <label className={LABEL}>Email</label>
                  <TextInput type="email" value={dialog.email} onChange={(val) => setDialog({ ...dialog, email: val })} placeholder="priya@handimade.in" />
                </div>
              </>
            ) : null}
            <div className="space-y-1.5">
              <label className={LABEL}>{dialog.kind === 'create' ? 'Password' : 'New password'}</label>
              <TextInput
                type="password"
                value={dialog.password}
                onChange={(val) => setDialog({ ...dialog, password: val })}
                placeholder="At least 8 characters"
                clearable={false}
              />
              <p className="text-[11px] text-neutral-400">Share it with them privately; they can change it from their account page.</p>
            </div>
            {formError ? (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{formError}</p>
              </div>
            ) : null}
            <div className="flex items-center justify-end gap-2">
              <button onClick={() => setDialog(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={submit} disabled={busy} className={PRIMARY_BUTTON}>
                {busy ? 'Saving…' : dialog.kind === 'create' ? 'Create account' : 'Reset password'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={busy}
        variant="danger"
        title={`Remove ${deleteTarget?.email || ''}`}
        message="They are signed out and can no longer sign in. Switch the account off instead if they may come back."
        confirmLabel="Remove account"
      />
    </div>
  );
};
