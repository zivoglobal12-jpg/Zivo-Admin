import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Pencil, Power, RefreshCw, Trash2, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { ErrorNotice, Panel, formatDateTime } from './BuyerCommercePages';
import {
  AssignablePage,
  EmployeeRow,
  createEmployeeApi,
  deleteEmployeeApi,
  fetchAssignablePagesApi,
  fetchEmployeesApi,
  sendEmployeeEmailOtpApi,
  updateEmployeeApi,
  verifyEmployeeEmailOtpApi,
} from '../services/employeeApi';
import { SkeletonList } from '../components/common/Skeleton';

/**
 * @route /create-employee  (main admin only)
 * Tick the pages an employee may use, fill their details, confirm their email
 * with a code, and create the account. The employee signs in on the normal
 * admin login and sees only those pages; the backend refuses everything else.
 */

const PRIMARY_BUTTON =
  'px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center justify-center gap-1.5 disabled:opacity-50';
const SECONDARY_BUTTON =
  'px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-gold-500 flex items-center gap-2 disabled:opacity-50';
const LABEL = 'text-[11px] font-bold uppercase tracking-wide text-neutral-400';
const FIELD =
  'w-full px-3 py-2 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500 disabled:opacity-60';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE = /^[6-9]\d{9}$/;

/* ── The page checklist, shared by "create" and "edit pages" ── */

const PageChecklist: React.FC<{
  pages: AssignablePage[];
  selected: string[];
  onChange: (ids: string[]) => void;
}> = ({ pages, selected, onChange }) => {
  const groups = useMemo(() => {
    const map = new Map<string, AssignablePage[]>();
    pages.forEach((p) => map.set(p.group, [...(map.get(p.group) || []), p]));
    return [...map.entries()];
  }, [pages]);
  const chosen = new Set(selected);

  const toggle = (id: string) => onChange(chosen.has(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const toggleGroup = (items: AssignablePage[]) => {
    const all = items.every((p) => chosen.has(p.id));
    const ids = items.map((p) => p.id);
    onChange(all ? selected.filter((x) => !ids.includes(x)) : [...new Set([...selected, ...ids])]);
  };

  return (
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {groups.map(([group, items]) => {
        const all = items.every((p) => chosen.has(p.id));
        return (
          <div key={group} className="rounded-2xl border border-neutral-200 dark:border-zinc-800 p-3">
            <label className="flex items-center gap-2 mb-2 cursor-pointer">
              <input type="checkbox" checked={all} onChange={() => toggleGroup(items)} className="w-4 h-4 accent-amber-600" />
              <span className="text-xs font-extrabold uppercase tracking-wide text-neutral-700 dark:text-neutral-200">{group}</span>
            </label>
            <div className="space-y-1.5 pl-1">
              {items.map((p) => (
                <label key={p.id} className="flex items-center gap-2 cursor-pointer text-sm text-neutral-800 dark:text-neutral-200">
                  <input type="checkbox" checked={chosen.has(p.id)} onChange={() => toggle(p.id)} className="w-4 h-4 accent-amber-600" />
                  <span className="flex-1">{p.label}</span>
                  {!p.live ? <span className="text-[10px] font-bold text-neutral-400 uppercase">demo</span> : null}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Page ── */

const EMPTY_FORM = { name: '', email: '', mobile: '', password: '', confirm: '' };

export const EmployeesPage: React.FC = () => {
  const [pages, setPages] = useState<AssignablePage[]>([]);
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // create form
  const [selected, setSelected] = useState<string[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [otp, setOtp] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState<'' | 'otp' | 'verify' | 'create'>('');
  const [formError, setFormError] = useState('');

  // edit / delete
  const [editing, setEditing] = useState<{ employee: EmployeeRow; permissions: string[]; name: string; mobile: string } | null>(null);
  const [resetting, setResetting] = useState<{ employee: EmployeeRow; password: string } | null>(null);
  const [deleting, setDeleting] = useState<EmployeeRow | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([fetchAssignablePagesApi(), fetchEmployeesApi()]).then(([p, e]) => {
      if (cancelled) return;
      if (p.success) setPages(p.data || []);
      if (e.success) setEmployees(e.data || []);
      else setError(e.message || 'Employees could not be loaded');
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const labelOf = useMemo(() => new Map(pages.map((p) => [p.id, p.label])), [pages]);
  const refresh = () => setReloadKey((k) => k + 1);
  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = key === 'mobile' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setFormError('');
    if (key === 'email' && value.trim().toLowerCase() !== verifiedEmail) {
      // A changed email needs a fresh verification.
      setEmailToken('');
      setVerifiedEmail('');
    }
  };

  const emailClean = form.email.trim().toLowerCase();
  const emailVerified = Boolean(emailToken) && verifiedEmail === emailClean;

  const sendOtp = async () => {
    if (!EMAIL.test(emailClean)) return setFormError('Enter a valid email address first');
    setBusy('otp');
    setFormError('');
    const res = await sendEmployeeEmailOtpApi(emailClean);
    setBusy('');
    if (!res.success) return setFormError(res.message || 'The code could not be sent');
    setOtpSentTo(emailClean);
    setOtp('');
    setCooldown(30);
    toast.success(res.message || `Code sent to ${emailClean}`);
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) return setFormError('Enter the 6-digit code from the email');
    setBusy('verify');
    setFormError('');
    const res = await verifyEmployeeEmailOtpApi(otpSentTo, otp);
    setBusy('');
    if (!res.success || !res.emailToken) return setFormError(res.message || 'Incorrect code');
    setEmailToken(res.emailToken);
    setVerifiedEmail(otpSentTo);
    toast.success('Email verified');
  };

  const create = async () => {
    if (!selected.length) return setFormError('Tick at least one page');
    if (form.name.trim().length < 2) return setFormError('Enter the employee name');
    if (!EMAIL.test(emailClean)) return setFormError('Enter a valid email address');
    if (!MOBILE.test(form.mobile)) return setFormError('Enter a valid 10-digit mobile number');
    if (form.password.length < 8) return setFormError('The password must be at least 8 characters');
    if (form.password !== form.confirm) return setFormError('Passwords do not match');
    if (!emailVerified) return setFormError('Verify the email with the OTP first');
    setBusy('create');
    setFormError('');
    const res = await createEmployeeApi({
      name: form.name.trim(),
      email: emailClean,
      mobile: '+91' + form.mobile,
      password: form.password,
      permissions: selected,
      emailToken,
    });
    setBusy('');
    if (!res.success) return setFormError(res.message || 'The employee could not be created');
    toast.success(`${form.name.trim()} can now sign in on the admin login with ${emailClean}`);
    setSelected([]);
    setForm(EMPTY_FORM);
    setOtp('');
    setOtpSentTo('');
    setEmailToken('');
    setVerifiedEmail('');
    refresh();
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!editing.permissions.length) return toast.error('Tick at least one page');
    if (!MOBILE.test(editing.mobile.replace(/^\+91/, ''))) return toast.error('Enter a valid 10-digit mobile number');
    const res = await updateEmployeeApi(editing.employee.id, {
      name: editing.name.trim(),
      mobile: '+91' + editing.mobile.replace(/^\+91/, ''),
      permissions: editing.permissions,
    });
    if (!res.success) return toast.error(res.message || 'Could not save');
    toast.success('Employee updated — changes apply on their next click');
    setEditing(null);
    refresh();
  };

  const savePassword = async () => {
    if (!resetting) return;
    if (resetting.password.length < 8) return toast.error('Use at least 8 characters');
    const res = await updateEmployeeApi(resetting.employee.id, { password: resetting.password });
    if (!res.success) return toast.error(res.message || 'Could not reset the password');
    toast.success(`Password reset for ${resetting.employee.email}`);
    setResetting(null);
  };

  const toggleActive = async (employee: EmployeeRow) => {
    const res = await updateEmployeeApi(employee.id, { isActive: !employee.isActive });
    if (!res.success) return toast.error(res.message || 'Could not change the account');
    toast.success(employee.isActive ? `${employee.name} switched off — signed out everywhere` : `${employee.name} can sign in again`);
    refresh();
  };

  const remove = async () => {
    if (!deleting) return;
    const res = await deleteEmployeeApi(deleting.id);
    if (!res.success) return toast.error(res.message || 'Could not remove the employee');
    toast.success(`${deleting.name} removed`);
    setDeleting(null);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-neutral-900 dark:text-white">Create Employee</h1>
          <p className="text-sm text-neutral-500 mt-1 max-w-2xl">
            Tick the pages an employee should manage, fill their details and confirm their email. They sign in on the admin login and see only those pages.
          </p>
        </div>
        <button onClick={refresh} className={SECONDARY_BUTTON}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error ? <ErrorNotice message={error} onRetry={refresh} /> : null}

      <Panel
        title={`1. Pages this employee can manage${selected.length ? ` (${selected.length} selected)` : ''}`}
        aside={
          selected.length ? (
            <button onClick={() => setSelected([])} className="text-[11px] font-bold text-gold-600">
              Clear
            </button>
          ) : undefined
        }
      >
        {loading && !pages.length ? <SkeletonList count={4} thumb={false} className="space-y-2" /> : <PageChecklist pages={pages} selected={selected} onChange={setSelected} />}
      </Panel>

      {selected.length ? (
        <Panel title="2. Employee details">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={LABEL}>Full name *</label>
              <input className={FIELD} value={form.name} onChange={set('name')} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Mobile number *</label>
              <div className="flex items-center rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus-within:border-gold-500">
                <span className="pl-3 pr-2 text-sm font-bold text-neutral-700 dark:text-neutral-200 border-r border-neutral-200 dark:border-zinc-800">+91</span>
                <input
                  className="flex-1 px-3 py-2 bg-transparent text-sm text-neutral-900 dark:text-white focus:outline-none"
                  value={form.mobile}
                  onChange={set('mobile')}
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className={LABEL}>Email * (used to sign in)</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input className={FIELD} value={form.email} onChange={set('email')} placeholder="employee@example.com" type="email" disabled={emailVerified} />
                {emailVerified ? (
                  <span className="px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap">
                    <CheckCircle2 size={15} /> Verified
                  </span>
                ) : (
                  <button onClick={sendOtp} disabled={busy === 'otp' || cooldown > 0 || !EMAIL.test(emailClean)} className={`${SECONDARY_BUTTON} whitespace-nowrap`}>
                    <Mail size={14} /> {busy === 'otp' ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : otpSentTo ? 'Resend OTP' : 'Send OTP'}
                  </button>
                )}
                {emailVerified ? (
                  <button
                    onClick={() => {
                      setEmailToken('');
                      setVerifiedEmail('');
                      setOtpSentTo('');
                    }}
                    className={SECONDARY_BUTTON}
                  >
                    Change
                  </button>
                ) : null}
              </div>
              {otpSentTo && !emailVerified ? (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    className={`${FIELD} sm:max-w-[200px] tracking-[0.4em] font-bold text-center`}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit code"
                    inputMode="numeric"
                  />
                  <button onClick={verifyOtp} disabled={busy === 'verify' || otp.length !== 6} className={PRIMARY_BUTTON}>
                    {busy === 'verify' ? 'Verifying…' : 'Verify email'}
                  </button>
                  <span className="text-[11px] text-neutral-500 self-center">Code sent to {otpSentTo}. Ask the employee for it.</span>
                </div>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label className={LABEL}>Password * (min 8 characters)</label>
              <input className={FIELD} value={form.password} onChange={set('password')} type="password" autoComplete="new-password" />
            </div>
            <div className="space-y-1.5">
              <label className={LABEL}>Confirm password *</label>
              <input className={FIELD} value={form.confirm} onChange={set('confirm')} type="password" autoComplete="new-password" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <span className={LABEL}>Access:</span>
            {selected.map((id) => (
              <span key={id} className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-gold-500/10 text-gold-700 dark:text-gold-400">
                {labelOf.get(id) || id}
              </span>
            ))}
          </div>

          {formError ? <p className="mt-3 text-xs font-semibold text-rose-600">{formError}</p> : null}
          <div className="mt-4 flex justify-end">
            <button onClick={create} disabled={busy === 'create' || !emailVerified} className={PRIMARY_BUTTON}>
              <UserPlus size={15} /> {busy === 'create' ? 'Creating…' : 'Create employee'}
            </button>
          </div>
          {!emailVerified ? <p className="mt-2 text-right text-[11px] text-neutral-400">Verify the email to enable this button.</p> : null}
        </Panel>
      ) : (
        <p className="text-sm text-neutral-500">Tick at least one page above to fill in the employee's details.</p>
      )}

      <Panel title={`Employees (${employees.length})`}>
        {loading && !employees.length ? (
          <SkeletonList count={3} />
        ) : employees.length ? (
          <div className="divide-y divide-neutral-100 dark:divide-zinc-800">
            {employees.map((e) => (
              <div key={e.id} className="py-3 flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    {e.name}{' '}
                    {!e.isActive ? <span className="ml-1 text-[10px] font-bold uppercase text-rose-500">switched off</span> : null}
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    {e.email} · {e.mobile || '—'} · last sign-in {e.lastLoginAt ? formatDateTime(e.lastLoginAt) : 'never'}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {e.permissions.map((id) => (
                      <span key={id} className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-neutral-100 dark:bg-zinc-800 text-neutral-600 dark:text-neutral-300">
                        {labelOf.get(id) || id}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    className={SECONDARY_BUTTON}
                    onClick={() => setEditing({ employee: e, permissions: e.permissions, name: e.name, mobile: e.mobile.replace(/^\+91/, '') })}
                  >
                    <Pencil size={13} /> Edit pages
                  </button>
                  <button className={SECONDARY_BUTTON} onClick={() => setResetting({ employee: e, password: '' })}>
                    <KeyRound size={13} /> Reset password
                  </button>
                  <button className={SECONDARY_BUTTON} onClick={() => toggleActive(e)}>
                    <Power size={13} /> {e.isActive ? 'Switch off' : 'Switch on'}
                  </button>
                  <button className={`${SECONDARY_BUTTON} !text-rose-600 hover:!border-rose-500`} onClick={() => setDeleting(e)}>
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">No employees yet.</p>
        )}
      </Panel>

      {editing ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4">
            <div className="flex items-start justify-between">
              <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">Edit {editing.employee.name}</h2>
              <button onClick={() => setEditing(null)} className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className={LABEL}>Name</label>
                <input className={FIELD} value={editing.name} onChange={(ev) => setEditing({ ...editing, name: ev.target.value })} />
              </div>
              <div className="space-y-1.5">
                <label className={LABEL}>Mobile (+91)</label>
                <input
                  className={FIELD}
                  value={editing.mobile}
                  onChange={(ev) => setEditing({ ...editing, mobile: ev.target.value.replace(/\D/g, '').slice(0, 10) })}
                  inputMode="numeric"
                />
              </div>
            </div>
            <p className={LABEL}>Pages ({editing.permissions.length})</p>
            <PageChecklist pages={pages} selected={editing.permissions} onChange={(ids) => setEditing({ ...editing, permissions: ids })} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={saveEdit} className={PRIMARY_BUTTON}>
                Save changes
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {resetting ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-neutral-900/30 dark:bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-premium p-6 space-y-4">
            <h2 className="font-serif font-bold text-lg text-neutral-900 dark:text-white">Reset password</h2>
            <p className="text-xs text-neutral-500">{resetting.employee.email}</p>
            <input
              className={FIELD}
              type="password"
              autoComplete="new-password"
              placeholder="New password (min 8 characters)"
              value={resetting.password}
              onChange={(ev) => setResetting({ ...resetting, password: ev.target.value })}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setResetting(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button onClick={savePassword} className={PRIMARY_BUTTON}>
                Save password
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmationModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Remove employee?"
        description={deleting ? `${deleting.name} (${deleting.email}) will lose access immediately.` : ''}
        confirmLabel="Remove"
        isDanger
      />
    </div>
  );
};
