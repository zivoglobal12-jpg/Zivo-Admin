import React, { useCallback, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Camera, CheckCircle2, ChevronLeft, LogOut, MapPin, Phone, RefreshCw, Truck } from 'lucide-react';
import { CourierTask, courierApi, courierSession } from '../services/opsApi';

/**
 * @route /courier
 * Development stand-in for a delivery provider's app. A delivery person signs
 * in without a password (only when the backend runs with
 * DELIVERY_MOCK_ENABLED=true) and moves their pickups along:
 * accept → arrived → photo → confirm pickup → delivered to review location.
 */

const STEP_LABEL: Record<string, string> = {
  assigned: 'New — accept to start',
  accepted: 'Accepted — head to the seller',
  arrived: 'At the seller — photograph and collect',
  picked_up: 'Collected — take it to the review location',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const BUTTON = 'w-full py-3 rounded-xl font-bold text-sm disabled:opacity-50';

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the photo'));
    reader.readAsDataURL(file);
  });
}

export const CourierApp: React.FC = () => {
  const [mockEnabled, setMockEnabled] = useState<boolean | null>(null);
  const [me, setMe] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    courierApi.status().then((res) => setMockEnabled(Boolean(res.success && res.data?.mockEnabled)));
    if (courierSession.get()) {
      courierApi.me().then((res) => (res.success && res.data ? setMe(res.data) : courierSession.clear()));
    }
  }, []);

  const logout = () => {
    courierSession.clear();
    setMe(null);
  };

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <Toaster position="top-center" richColors />
      <header className="sticky top-0 z-10 bg-neutral-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck size={18} className="text-amber-400" />
          <span className="font-bold">Kalivo Courier</span>
          <span className="text-[10px] uppercase tracking-wide bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">dev</span>
        </div>
        {me ? (
          <button onClick={logout} className="flex items-center gap-1 text-xs text-neutral-300">
            {me.name} <LogOut size={14} />
          </button>
        ) : null}
      </header>
      <main className="max-w-md mx-auto p-4">
        {me ? <TaskBoard /> : mockEnabled === false ? <Disabled /> : <SignIn onSignedIn={setMe} />}
      </main>
    </div>
  );
};

const Disabled: React.FC = () => (
  <div className="mt-10 bg-white rounded-2xl p-6 text-center space-y-2">
    <p className="font-bold">Courier sign-in is off</p>
    <p className="text-sm text-neutral-500">
      This page is for development. Start the backend with <code className="font-mono">DELIVERY_MOCK_ENABLED=true</code> to use it.
    </p>
  </div>
);

const SignIn: React.FC<{ onSignedIn: (p: { id: string; name: string }) => void }> = ({ onSignedIn }) => {
  const [people, setPeople] = useState<{ id: string; name: string; phone: string; vehicle: string }[] | null>(null);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    courierApi.people().then((res) => setPeople(res.success ? res.data || [] : []));
  }, []);

  const signIn = async (id: string) => {
    setBusy(id);
    const res = await courierApi.login(id);
    setBusy('');
    if (!res.success || !res.data) return toast.error(res.message || 'Could not sign in');
    courierSession.set(res.data.token);
    onSignedIn(res.data.person);
  };

  return (
    <div className="space-y-3 mt-4">
      <h1 className="text-lg font-bold">Who is delivering?</h1>
      <p className="text-xs text-neutral-500">Delivery people are added by an admin under Delivery → Delivery people.</p>
      {people === null ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : people.length ? (
        people.map((p) => (
          <button
            key={p.id}
            onClick={() => signIn(p.id)}
            disabled={Boolean(busy)}
            className="w-full bg-white rounded-2xl p-4 text-left flex items-center justify-between shadow-sm active:scale-[0.99]"
          >
            <div>
              <p className="font-bold">{p.name}</p>
              <p className="text-xs text-neutral-500">
                {p.phone}
                {p.vehicle ? ` · ${p.vehicle}` : ''}
              </p>
            </div>
            <span className="text-xs font-bold text-amber-600">{busy === p.id ? 'Signing in…' : 'Sign in'}</span>
          </button>
        ))
      ) : (
        <p className="text-sm text-neutral-500">No active delivery people yet.</p>
      )}
    </div>
  );
};

const TaskBoard: React.FC = () => {
  const [scope, setScope] = useState<'active' | 'done'>('active');
  const [tasks, setTasks] = useState<CourierTask[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(() => {
    setTasks(null);
    courierApi.tasks(scope).then((res) => setTasks(res.success ? res.data || [] : []));
  }, [scope]);
  useEffect(load, [load]);

  if (openId) {
    return (
      <TaskView
        id={openId}
        back={() => {
          setOpenId(null);
          load();
        }}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {(['active', 'done'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold ${scope === s ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-600'}`}
          >
            {s === 'active' ? 'My pickups' : 'Completed'}
          </button>
        ))}
        <button onClick={load} className="ml-auto text-neutral-500" aria-label="Refresh">
          <RefreshCw size={16} />
        </button>
      </div>
      {tasks === null ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : tasks.length ? (
        tasks.map((t) => (
          <button key={t.id} onClick={() => setOpenId(t.id)} className="w-full bg-white rounded-2xl p-3 flex gap-3 text-left shadow-sm">
            <img src={t.artwork.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover bg-neutral-200" />
            <div className="min-w-0">
              <p className="font-bold text-sm truncate">{t.artwork.title}</p>
              <p className="text-xs text-neutral-500 truncate">
                {t.pickupAddress.city} {t.pickupAddress.pincode} · {t.seller.name}
              </p>
              <p className="text-[11px] font-semibold text-amber-700 mt-1">{STEP_LABEL[t.status] || t.status}</p>
            </div>
          </button>
        ))
      ) : (
        <p className="text-sm text-neutral-500 text-center mt-8">{scope === 'active' ? 'No pickups assigned to you.' : 'Nothing completed yet.'}</p>
      )}
    </div>
  );
};

const TaskView: React.FC<{ id: string; back: () => void }> = ({ id, back }) => {
  const [task, setTask] = useState<CourierTask | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = useCallback(() => {
    courierApi.task(id).then((res) => (res.success && res.data ? setTask(res.data) : toast.error(res.message || 'Task not found')));
  }, [id]);
  useEffect(load, [load]);

  const run = async (fn: () => ReturnType<typeof courierApi.accept>, done: string) => {
    setBusy(true);
    const res = await fn();
    setBusy(false);
    if (!res.success || !res.data) return toast.error(res.message || 'That did not work');
    toast.success(done);
    setTask(res.data);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('Photo must be under 10 MB');
    try {
      const data = await readFile(file);
      await run(() => courierApi.proof(id, data, note), 'Photo added');
      setNote('');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (!task) return <p className="text-sm text-neutral-500">Loading…</p>;
  const a = task.pickupAddress;
  const mapQuery = encodeURIComponent(`${a.line1}, ${a.city} ${a.pincode}`);

  return (
    <div className="space-y-4">
      <button onClick={back} className="flex items-center gap-1 text-sm text-neutral-600">
        <ChevronLeft size={16} /> All pickups
      </button>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <img src={task.artwork.imageUrl} alt="" className="w-full h-48 object-cover bg-neutral-200" />
        <div className="p-4 space-y-1">
          <p className="text-[11px] font-mono text-neutral-400">{task.taskNumber}</p>
          <p className="font-bold">{task.artwork.title}</p>
          <p className="text-xs text-neutral-500">{task.artwork.artistName}</p>
          <p className="text-xs font-semibold text-amber-700 pt-1">{STEP_LABEL[task.status] || task.status}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 space-y-2 shadow-sm text-sm">
        <p className="font-bold">{task.seller.name}</p>
        <a href={`tel:${task.seller.phone}`} className="flex items-center gap-2 text-amber-700">
          <Phone size={14} /> {task.seller.phone}
        </a>
        <a href={`https://maps.google.com/?q=${mapQuery}`} target="_blank" rel="noreferrer" className="flex items-start gap-2 text-neutral-700">
          <MapPin size={14} className="mt-0.5 shrink-0" />
          <span>
            {a.line1}
            {a.line2 ? `, ${a.line2}` : ''}, {a.city}
            {a.state ? `, ${a.state}` : ''} {a.pincode}
          </span>
        </a>
        {task.scheduledFor ? <p className="text-xs text-neutral-500">Scheduled {new Date(task.scheduledFor).toDateString()}</p> : null}
        {task.instructions ? <p className="text-xs bg-amber-50 text-amber-900 rounded-lg p-2">{task.instructions}</p> : null}
      </div>

      {['arrived', 'picked_up'].includes(task.status) || task.pickupProof.length ? (
        <div className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
          <p className="font-bold text-sm">Pickup photos</p>
          {task.pickupProof.length ? (
            <div className="grid grid-cols-3 gap-2">
              {task.pickupProof.map((p, i) => (
                <img key={i} src={p.url} alt={`Proof ${i + 1}`} className="w-full aspect-square rounded-lg object-cover" />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-500">Photograph the artwork, front and back, before collecting it.</p>
          )}
          {task.status === 'arrived' ? (
            <>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note for this photo (optional)"
                className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm"
              />
              <label className={`${BUTTON} flex items-center justify-center gap-2 bg-neutral-900 text-white cursor-pointer`}>
                <Camera size={16} /> {busy ? 'Uploading…' : 'Add photo'}
                <input type="file" accept="image/*" capture="environment" className="hidden" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
              </label>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-2">
        {task.status === 'assigned' ? (
          <button disabled={busy} onClick={() => run(() => courierApi.accept(id), 'Pickup accepted')} className={`${BUTTON} bg-amber-500 text-white`}>
            Accept pickup
          </button>
        ) : null}
        {task.status === 'accepted' ? (
          <button disabled={busy} onClick={() => run(() => courierApi.arrived(id), 'Marked as arrived')} className={`${BUTTON} bg-amber-500 text-white`}>
            I have arrived at the seller
          </button>
        ) : null}
        {task.status === 'arrived' ? (
          <button
            disabled={busy || !task.pickupProof.length}
            onClick={() => run(() => courierApi.pickup(id), 'Pickup confirmed')}
            className={`${BUTTON} bg-emerald-600 text-white`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} /> Confirm pickup
            </span>
          </button>
        ) : null}
        {task.status === 'arrived' && !task.pickupProof.length ? (
          <p className="text-[11px] text-center text-neutral-500">Add at least one photo to confirm the pickup.</p>
        ) : null}
        {task.status === 'picked_up' ? (
          <button disabled={busy} onClick={() => run(() => courierApi.delivered(id), 'Delivered to the review location')} className={`${BUTTON} bg-emerald-600 text-white`}>
            Delivered to review location
          </button>
        ) : null}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="font-bold text-sm mb-2">History</p>
        <ol className="space-y-1.5">
          {task.history.map((h, i) => (
            <li key={i} className="text-xs">
              <span className="font-semibold">{h.to.replace(/_/g, ' ')}</span>
              {h.note ? <span className="text-neutral-500"> — {h.note}</span> : null}
              <span className="block text-[10px] text-neutral-400">{new Date(h.at).toLocaleString()}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default CourierApp;
