import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Play, Square, Gamepad2, X, Coffee, Pencil, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useLocalState, uid, fmt } from "@/lib/storage";

type Device = {
  id: string;
  name: string;
  type: "PS4" | "PS5" | "Xbox" | "Other";
  hourlyRate: number;
  startedAt: number | null;
  drinks: { id: string; name: string; price: number; qty: number }[];
};
type Drink = { id: string; name: string; price: number; emoji: string };
type Session = { id: string; at: string; device: string; minutes: number; timeCost: number; drinks: Device["drinks"]; total: number };

export const Route = createFileRoute("/playstation")({
  head: () => ({
    meta: [
      { title: "البلايستيشن — DigitalWorkShop" },
      { name: "description", content: "إدارة أجهزة البلايستيشن، تتبع الساعات، والمشروبات." },
    ],
  }),
  component: PlayStationPage,
});

const DEFAULT_DRINKS: Drink[] = [
  { id: "d1", name: "بيبسي", price: 20, emoji: "🥤" },
  { id: "d2", name: "ماء", price: 10, emoji: "💧" },
  { id: "d3", name: "شيبسي", price: 15, emoji: "🍟" },
  { id: "d4", name: "نسكافيه", price: 25, emoji: "☕" },
  { id: "d5", name: "ريد بُل", price: 60, emoji: "⚡" },
];

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function PlayStationPage() {
  const [devices, setDevices] = useLocalState<Device[]>("dws.ps.devices", []);
  const [drinks, setDrinks] = useLocalState<Drink[]>("dws.ps.drinks", DEFAULT_DRINKS);
  const [sessions, setSessions] = useLocalState<Session[]>("dws.ps.sessions", []);
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [showDrinkForm, setShowDrinkForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [editingDrink, setEditingDrink] = useState<Drink | null>(null);
  const [activeDrinksFor, setActiveDrinksFor] = useState<string | null>(null);
  const [lastSession, setLastSession] = useState<Session | null>(null);

  const anyActive = devices.some((d) => d.startedAt !== null);
  useNow(anyActive);

  function saveDevice(d: Omit<Device, "id" | "startedAt" | "drinks">) {
    if (editingDevice) {
      setDevices(devices.map((x) => (x.id === editingDevice.id ? { ...x, ...d } : x)));
    } else {
      setDevices([...devices, { id: uid(), startedAt: null, drinks: [], ...d }]);
    }
    setEditingDevice(null);
    setShowDeviceForm(false);
  }
  function removeDevice(id: string) {
    setDevices(devices.filter((d) => d.id !== id));
  }
  function toggle(id: string) {
    setDevices(devices.map((d) => (d.id === id ? { ...d, startedAt: d.startedAt ? d.startedAt : Date.now() } : d)));
  }
  function endSession(id: string) {
    const dev = devices.find((d) => d.id === id);
    if (!dev || !dev.startedAt) return;
    const minutes = Math.max(1, Math.round((Date.now() - dev.startedAt) / 60000));
    const timeCost = (minutes / 60) * dev.hourlyRate;
    const drinksTotal = dev.drinks.reduce((s, x) => s + x.price * x.qty, 0);
    const total = timeCost + drinksTotal;
    const session: Session = {
      id: uid(),
      at: new Date().toISOString(),
      device: dev.name,
      minutes,
      timeCost,
      drinks: dev.drinks,
      total,
    };
    setSessions([session, ...sessions].slice(0, 50));
    setLastSession(session);
    setDevices(devices.map((d) => (d.id === id ? { ...d, startedAt: null, drinks: [] } : d)));
  }
  function addDrinkToDevice(deviceId: string, drink: Drink) {
    setDevices(devices.map((d) => {
      if (d.id !== deviceId) return d;
      const ex = d.drinks.find((x) => x.id === drink.id);
      if (ex) return { ...d, drinks: d.drinks.map((x) => (x.id === drink.id ? { ...x, qty: x.qty + 1 } : x)) };
      return { ...d, drinks: [...d.drinks, { id: drink.id, name: drink.name, price: drink.price, qty: 1 }] };
    }));
  }
  function removeDrinkFromDevice(deviceId: string, drinkId: string) {
    setDevices(devices.map((d) => d.id === deviceId ? { ...d, drinks: d.drinks.filter((x) => x.id !== drinkId) } : d));
  }

  function saveDrink(d: Omit<Drink, "id">) {
    if (editingDrink) {
      setDrinks(drinks.map((x) => (x.id === editingDrink.id ? { ...x, ...d } : x)));
    } else {
      setDrinks([...drinks, { id: uid(), ...d }]);
    }
    setEditingDrink(null);
    setShowDrinkForm(false);
  }
  function removeDrink(id: string) {
    setDrinks(drinks.filter((d) => d.id !== id));
  }

  return (
    <AppShell
      title="البلايستيشن"
      subtitle={`${devices.length} جهاز · ${devices.filter(d => d.startedAt).length} شغّال الآن`}
      accent="neon"
      actions={
        <>
          <button
            onClick={() => { setEditingDrink(null); setShowDrinkForm(true); }}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs"
          >
            <Coffee className="h-4 w-4 text-neon-cyan" /> المشروبات
          </button>
          <button
            onClick={() => { setEditingDevice(null); setShowDeviceForm(true); }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-neon px-4 py-2 text-sm font-bold text-white shadow-neon"
          >
            <Plus className="h-4 w-4" /> جهاز جديد
          </button>
        </>
      }
    >
      {devices.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/40 p-16 text-center">
          <Gamepad2 className="mx-auto h-12 w-12 text-neon-pink opacity-60" />
          <h3 className="mt-4 text-xl font-bold">مفيش أجهزة بعد</h3>
          <p className="mt-2 text-sm text-muted-foreground">أضف أول جهاز بلايستيشن وابدأ تشغيل الوقت.</p>
          <button
            onClick={() => setShowDeviceForm(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-neon px-5 py-2.5 text-sm font-bold text-white shadow-neon"
          >
            <Plus className="h-4 w-4" /> أضف جهاز
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {devices.map((d) => (
            <DeviceCard
              key={d.id}
              device={d}
              onToggle={() => toggle(d.id)}
              onEnd={() => endSession(d.id)}
              onEdit={() => { setEditingDevice(d); setShowDeviceForm(true); }}
              onDelete={() => removeDevice(d.id)}
              onAddDrinks={() => setActiveDrinksFor(d.id)}
              onRemoveDrink={(did) => removeDrinkFromDevice(d.id, did)}
            />
          ))}
        </div>
      )}

      {sessions.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 text-sm font-bold text-muted-foreground">آخر الجلسات</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.slice(0, 6).map((s) => (
              <button key={s.id} onClick={() => setLastSession(s)} className="rounded-2xl border border-border bg-card p-4 text-right hover:border-neon-pink/40">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{s.device}</span>
                  <span className="text-sm font-black text-neon-pink">{fmt(s.total)}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {formatMinutes(s.minutes)} · {new Date(s.at).toLocaleString("ar-EG")}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {showDeviceForm && (
        <DeviceFormModal
          initial={editingDevice}
          onClose={() => { setShowDeviceForm(false); setEditingDevice(null); }}
          onSave={saveDevice}
        />
      )}
      {showDrinkForm && (
        <DrinksManagerModal
          drinks={drinks}
          editing={editingDrink}
          setEditing={setEditingDrink}
          onSave={saveDrink}
          onRemove={removeDrink}
          onClose={() => { setShowDrinkForm(false); setEditingDrink(null); }}
        />
      )}
      {activeDrinksFor && (
        <PickDrinkModal
          drinks={drinks}
          onPick={(dr) => addDrinkToDevice(activeDrinksFor, dr)}
          onManage={() => { setActiveDrinksFor(null); setShowDrinkForm(true); }}
          onClose={() => setActiveDrinksFor(null)}
        />
      )}
      {lastSession && <SessionInvoice session={lastSession} onClose={() => setLastSession(null)} />}
    </AppShell>
  );
}

function formatMinutes(m: number) {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h > 0 ? `${h}س ${r}د` : `${r} دقيقة`;
}
function formatHMS(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${sec}`;
}

function DeviceCard({ device, onToggle, onEnd, onEdit, onDelete, onAddDrinks, onRemoveDrink }: {
  device: Device;
  onToggle: () => void;
  onEnd: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddDrinks: () => void;
  onRemoveDrink: (id: string) => void;
}) {
  const active = device.startedAt !== null;
  const elapsedMs = active ? Date.now() - (device.startedAt as number) : 0;
  const elapsedHours = elapsedMs / 3600000;
  const timeCost = elapsedHours * device.hourlyRate;
  const drinksTotal = device.drinks.reduce((s, x) => s + x.price * x.qty, 0);
  const total = timeCost + drinksTotal;

  return (
    <div className={`relative overflow-hidden rounded-3xl border bg-card p-5 shadow-luxe transition ${active ? "border-neon-pink/60" : "border-border"}`}>
      {active && (
        <div className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-neon opacity-20 blur-2xl" />
      )}
      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`grid h-12 w-12 place-items-center rounded-2xl ${active ? "bg-gradient-neon shadow-neon" : "bg-accent"}`}>
            <Gamepad2 className={`h-6 w-6 ${active ? "text-white" : "text-neon-pink"}`} />
          </div>
          <div>
            <div className="font-bold">{device.name}</div>
            <div className="text-xs text-muted-foreground">{device.type} · {fmt(device.hourlyRate)}/ساعة</div>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={onEdit} className="grid h-7 w-7 place-items-center rounded-lg bg-accent hover:bg-neon-cyan/20">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={onDelete} className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-destructive hover:bg-destructive/20">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="relative mt-5 rounded-2xl bg-background/50 p-4">
        <div className="text-center">
          <div className="text-xs text-muted-foreground">الوقت المنقضي</div>
          <div className={`mt-1 font-mono text-3xl font-black tabular-nums ${active ? "text-gradient-neon" : "text-muted-foreground"}`}>
            {formatHMS(elapsedMs)}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-card/60 p-2">
            <div className="text-muted-foreground">الوقت</div>
            <div className="mt-0.5 font-bold">{fmt(timeCost)}</div>
          </div>
          <div className="rounded-lg bg-card/60 p-2">
            <div className="text-muted-foreground">مشروبات</div>
            <div className="mt-0.5 font-bold">{fmt(drinksTotal)}</div>
          </div>
          <div className="rounded-lg bg-card/60 p-2">
            <div className="text-muted-foreground">الإجمالي</div>
            <div className="mt-0.5 font-bold text-neon-pink">{fmt(total)}</div>
          </div>
        </div>
      </div>

      {device.drinks.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {device.drinks.map((dr) => (
            <li key={dr.id} className="flex items-center justify-between rounded-lg bg-background/40 px-3 py-1.5 text-xs">
              <span>{dr.name} × {dr.qty}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold">{fmt(dr.price * dr.qty)}</span>
                <button onClick={() => onRemoveDrink(dr.id)} className="text-destructive opacity-60 hover:opacity-100">
                  <X className="h-3 w-3" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={onToggle}
          disabled={active}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-neon py-2.5 text-sm font-bold text-white shadow-neon disabled:opacity-40 disabled:shadow-none"
        >
          <Play className="h-4 w-4" /> {active ? "شغّال" : "ابدأ"}
        </button>
        <button
          onClick={onEnd}
          disabled={!active}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-sm font-bold disabled:opacity-40"
        >
          <Square className="h-4 w-4" /> إنهاء + فاتورة
        </button>
      </div>
      <button
        onClick={onAddDrinks}
        className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-2 text-xs text-muted-foreground hover:text-neon-cyan hover:border-neon-cyan/40"
      >
        <Coffee className="h-3.5 w-3.5" /> إضافة مشروب
      </button>
    </div>
  );
}

function DeviceFormModal({ initial, onSave, onClose }: { initial: Device | null; onSave: (d: Omit<Device, "id" | "startedAt" | "drinks">) => void; onClose: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<Device["type"]>(initial?.type ?? "PS5");
  const [rate, setRate] = useState(String(initial?.hourlyRate ?? 40));

  function submit() {
    const r = parseFloat(rate);
    if (!name.trim() || isNaN(r) || r < 0) return;
    onSave({ name: name.trim(), type, hourlyRate: r });
  }

  return (
    <ModalShell title={initial ? "تعديل جهاز" : "جهاز جديد"} onClose={onClose}>
      <Field label="اسم الجهاز"><input className="ui-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: جهاز 1" /></Field>
      <Field label="النوع">
        <select className="ui-input" value={type} onChange={(e) => setType(e.target.value as Device["type"])}>
          <option value="PS5">PS5</option>
          <option value="PS4">PS4</option>
          <option value="Xbox">Xbox</option>
          <option value="Other">آخر</option>
        </select>
      </Field>
      <Field label="سعر الساعة"><input className="ui-input" type="number" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
      <button onClick={submit} className="w-full rounded-xl bg-gradient-neon py-3 font-bold text-white shadow-neon">حفظ</button>
    </ModalShell>
  );
}

function DrinksManagerModal({ drinks, editing, setEditing, onSave, onRemove, onClose }: {
  drinks: Drink[];
  editing: Drink | null;
  setEditing: (d: Drink | null) => void;
  onSave: (d: Omit<Drink, "id">) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [price, setPrice] = useState(String(editing?.price ?? ""));
  const [emoji, setEmoji] = useState(editing?.emoji ?? "🥤");

  useEffect(() => {
    setName(editing?.name ?? "");
    setPrice(String(editing?.price ?? ""));
    setEmoji(editing?.emoji ?? "🥤");
  }, [editing]);

  function submit() {
    const p = parseFloat(price);
    if (!name.trim() || isNaN(p) || p < 0) return;
    onSave({ name: name.trim(), price: p, emoji });
    setName(""); setPrice(""); setEmoji("🥤");
  }

  return (
    <ModalShell title="إدارة المشروبات والوجبات" onClose={onClose}>
      <div className="grid grid-cols-[60px_1fr_90px_auto] gap-2 items-end">
        <Field label="رمز"><input className="ui-input text-center" value={emoji} onChange={(e) => setEmoji(e.target.value)} /></Field>
        <Field label="الإسم"><input className="ui-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="بيبسي" /></Field>
        <Field label="السعر"><input className="ui-input" type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
        <button onClick={submit} className="h-10 rounded-xl bg-gradient-neon px-3 text-sm font-bold text-white">{editing ? "تحديث" : "إضافة"}</button>
      </div>
      <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
        {drinks.map((d) => (
          <div key={d.id} className="flex items-center gap-2 rounded-xl bg-background/40 p-2">
            <span className="text-xl">{d.emoji}</span>
            <span className="flex-1 text-sm font-semibold">{d.name}</span>
            <span className="text-sm font-bold text-neon-cyan">{fmt(d.price)}</span>
            <button onClick={() => setEditing(d)} className="grid h-7 w-7 place-items-center rounded-lg bg-accent"><Pencil className="h-3.5 w-3.5" /></button>
            <button onClick={() => onRemove(d.id)} className="grid h-7 w-7 place-items-center rounded-lg text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}

function PickDrinkModal({ drinks, onPick, onManage, onClose }: { drinks: Drink[]; onPick: (d: Drink) => void; onManage: () => void; onClose: () => void }) {
  return (
    <ModalShell title="إضافة مشروب" onClose={onClose}>
      <div className="grid grid-cols-3 gap-2">
        {drinks.map((d) => (
          <button key={d.id} onClick={() => { onPick(d); }} className="rounded-2xl border border-border bg-background/40 p-3 text-center hover:border-neon-cyan/40">
            <div className="text-2xl">{d.emoji}</div>
            <div className="mt-1 text-xs font-bold">{d.name}</div>
            <div className="text-[11px] text-neon-cyan">{fmt(d.price)}</div>
          </button>
        ))}
      </div>
      <button onClick={onManage} className="mt-4 w-full rounded-xl border border-border py-2 text-xs text-muted-foreground">إدارة المشروبات</button>
    </ModalShell>
  );
}

function SessionInvoice({ session, onClose }: { session: Session; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl border border-neon-pink/30 bg-card p-6 shadow-luxe">
        <div className="text-center">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">DigitalWorkShop</div>
          <div className="mt-1 text-lg font-black text-gradient-neon">فاتورة بلايستيشن</div>
          <div className="mt-1 text-[11px] text-muted-foreground">{new Date(session.at).toLocaleString("ar-EG")}</div>
        </div>
        <div className="my-4 border-t border-dashed border-border" />
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span>الجهاز</span><span className="font-bold">{session.device}</span></div>
          <div className="flex justify-between"><span>المدة</span><span className="font-bold">{formatMinutes(session.minutes)}</span></div>
          <div className="flex justify-between"><span>تكلفة الوقت</span><span className="font-bold">{fmt(session.timeCost)}</span></div>
        </div>
        {session.drinks.length > 0 && (
          <>
            <div className="my-4 border-t border-dashed border-border" />
            <div className="mb-2 text-xs text-muted-foreground">المشروبات</div>
            <ul className="space-y-1 text-sm">
              {session.drinks.map((d) => (
                <li key={d.id} className="flex justify-between">
                  <span>{d.name} × {d.qty}</span>
                  <span className="font-bold">{fmt(d.price * d.qty)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="my-4 border-t border-dashed border-border" />
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">الإجمالي</span>
          <span className="text-2xl font-black text-gradient-neon">{fmt(session.total)}</span>
        </div>
        <div className="mt-6 flex gap-2">
          <button onClick={() => window.print()} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-neon py-2.5 text-sm font-bold text-white">
            <Printer className="h-4 w-4" /> طباعة
          </button>
          <button onClick={onClose} className="flex-1 rounded-xl border border-border py-2.5 text-sm">إغلاق</button>
        </div>
      </div>
    </div>
  );
}

function ModalShell({ children, title, onClose }: { children: React.ReactNode; title: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-luxe">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-3">{children}</div>
        <style>{`.ui-input{width:100%;border-radius:.75rem;border:1px solid var(--border);background:var(--background);padding:.65rem 1rem;font-size:.9rem;outline:none;color:inherit}.ui-input:focus{border-color:var(--neon-pink)}`}</style>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
