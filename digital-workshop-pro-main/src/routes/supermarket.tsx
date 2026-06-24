import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2, Minus, Receipt, Pencil, Search, Package, X, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useLocalState, uid, fmt } from "@/lib/storage";

type Product = { id: string; name: string; price: number; emoji?: string };
type CartItem = { id: string; productId: string; name: string; price: number; qty: number };
type Invoice = { id: string; at: string; items: CartItem[]; total: number };

export const Route = createFileRoute("/supermarket")({
  head: () => ({
    meta: [
      { title: "السوبر ماركت — DigitalWorkShop" },
      { name: "description", content: "كاشير سوبر ماركت احترافي." },
    ],
  }),
  component: SupermarketPage,
});

const DEFAULT_PRODUCTS: Product[] = [
  { id: "p1", name: "خبز", price: 5, emoji: "🍞" },
  { id: "p2", name: "لبن 1 لتر", price: 28, emoji: "🥛" },
  { id: "p3", name: "بيض (طبق)", price: 95, emoji: "🥚" },
  { id: "p4", name: "جبنة بيضاء", price: 60, emoji: "🧀" },
  { id: "p5", name: "أرز كيلو", price: 35, emoji: "🍚" },
  { id: "p6", name: "سكر كيلو", price: 32, emoji: "🍬" },
  { id: "p7", name: "زيت 1 لتر", price: 75, emoji: "🫒" },
  { id: "p8", name: "شاي علبة", price: 45, emoji: "🍵" },
];

function SupermarketPage() {
  const [products, setProducts] = useLocalState<Product[]>("dws.market.products", DEFAULT_PRODUCTS);
  const [cart, setCart] = useLocalState<CartItem[]>("dws.market.cart", []);
  const [invoices, setInvoices] = useLocalState<Invoice[]>("dws.market.invoices", []);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [emoji, setEmoji] = useState("");
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null);

  const filtered = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())),
    [products, query]
  );
  const total = useMemo(() => cart.reduce((s, c) => s + c.price * c.qty, 0), [cart]);

  function openAdd() {
    setEditing(null);
    setName(""); setPrice(""); setEmoji("");
    setShowForm(true);
  }
  function openEdit(p: Product) {
    setEditing(p);
    setName(p.name); setPrice(String(p.price)); setEmoji(p.emoji ?? "");
    setShowForm(true);
  }
  function saveProduct() {
    const priceNum = parseFloat(price);
    if (!name.trim() || isNaN(priceNum) || priceNum < 0) return;
    if (editing) {
      setProducts(products.map((p) => (p.id === editing.id ? { ...p, name: name.trim(), price: priceNum, emoji } : p)));
    } else {
      setProducts([...products, { id: uid(), name: name.trim(), price: priceNum, emoji }]);
    }
    setShowForm(false);
  }
  function removeProduct(id: string) {
    setProducts(products.filter((p) => p.id !== id));
  }
  function addToCart(p: Product) {
    const existing = cart.find((c) => c.productId === p.id);
    if (existing) {
      setCart(cart.map((c) => (c.id === existing.id ? { ...c, qty: c.qty + 1 } : c)));
    } else {
      setCart([...cart, { id: uid(), productId: p.id, name: p.name, price: p.price, qty: 1 }]);
    }
  }
  function updateQty(id: string, delta: number) {
    setCart(cart
      .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
      .filter((c) => c.qty > 0)
    );
  }
  function removeFromCart(id: string) {
    setCart(cart.filter((c) => c.id !== id));
  }
  function checkout() {
    if (cart.length === 0) return;
    const inv: Invoice = { id: uid(), at: new Date().toISOString(), items: cart, total };
    setInvoices([inv, ...invoices].slice(0, 50));
    setLastInvoice(inv);
    setCart([]);
  }

  return (
    <AppShell
      title="السوبر ماركت"
      subtitle={`${products.length} منتج · ${invoices.length} فاتورة`}
      accent="gold"
      actions={
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-gold px-4 py-2 text-sm font-bold text-primary-foreground shadow-gold"
        >
          <Plus className="h-4 w-4" /> منتج جديد
        </button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Products */}
        <div>
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن منتج…"
              className="w-full rounded-2xl border border-border bg-card py-3 pr-10 pl-4 text-sm outline-none focus:border-gold/50"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
              <Package className="mx-auto mb-3 h-8 w-8 opacity-50" />
              مفيش منتجات. أضف منتج جديد.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-card p-4 transition hover:border-gold/40 hover:shadow-gold"
                >
                  <div className="absolute left-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => openEdit(p)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-foreground hover:bg-gold/20"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => removeProduct(p.id)}
                      className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-destructive hover:bg-destructive/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button onClick={() => addToCart(p)} className="block w-full text-right">
                    <div className="text-3xl">{p.emoji || "📦"}</div>
                    <div className="mt-2 line-clamp-1 font-bold">{p.name}</div>
                    <div className="mt-1 text-sm text-gold font-bold">{fmt(p.price)}</div>
                    <div className="mt-3 rounded-lg bg-gradient-gold py-1.5 text-xs font-bold text-primary-foreground">
                      أضف للفاتورة +
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-3xl border border-border bg-card shadow-luxe">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="flex items-center gap-2 font-bold">
                <Receipt className="h-5 w-5 text-gold" /> الفاتورة الحالية
              </div>
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs">{cart.length}</span>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-3">
              {cart.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm text-muted-foreground">اضغط على أي منتج لإضافته</div>
              ) : (
                <ul className="space-y-2">
                  {cart.map((c) => (
                    <li key={c.id} className="flex items-center gap-2 rounded-xl bg-background/40 p-2">
                      <div className="flex-1 min-w-0">
                        <div className="truncate text-sm font-semibold">{c.name}</div>
                        <div className="text-xs text-muted-foreground">{fmt(c.price)} × {c.qty}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateQty(c.id, -1)} className="grid h-7 w-7 place-items-center rounded-lg bg-accent">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{c.qty}</span>
                        <button onClick={() => updateQty(c.id, 1)} className="grid h-7 w-7 place-items-center rounded-lg bg-accent">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(c.id)} className="grid h-7 w-7 place-items-center rounded-lg text-destructive hover:bg-destructive/15">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-border p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">الإجمالي</span>
                <span className="text-2xl font-black text-gradient-gold">{fmt(total)}</span>
              </div>
              <button
                onClick={checkout}
                disabled={cart.length === 0}
                className="mt-4 w-full rounded-2xl bg-gradient-gold py-3 font-bold text-primary-foreground shadow-gold disabled:opacity-40"
              >
                إتمام الدفع وطباعة الفاتورة
              </button>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="mt-2 w-full rounded-xl border border-border py-2 text-xs text-muted-foreground hover:text-destructive"
                >
                  إلغاء الفاتورة
                </button>
              )}
            </div>
          </div>

          {invoices.length > 0 && (
            <div className="mt-4 rounded-3xl border border-border bg-card p-5">
              <div className="mb-3 text-sm font-bold">آخر الفواتير</div>
              <ul className="space-y-2 max-h-60 overflow-y-auto">
                {invoices.slice(0, 8).map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between rounded-xl bg-background/40 p-2 text-xs">
                    <button onClick={() => setLastInvoice(inv)} className="text-right flex-1">
                      <div className="font-semibold">{new Date(inv.at).toLocaleString("ar-EG")}</div>
                      <div className="text-muted-foreground">{inv.items.length} صنف</div>
                    </button>
                    <span className="font-bold text-gold">{fmt(inv.total)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Product Form Modal */}
      {showForm && (
        <Modal onClose={() => setShowForm(false)} title={editing ? "تعديل منتج" : "منتج جديد"}>
          <div className="space-y-3">
            <Field label="الإسم">
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="مثلاً: لبن" />
            </Field>
            <Field label="السعر">
              <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input" placeholder="0.00" />
            </Field>
            <Field label="رمز (اختياري)">
              <input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="input" placeholder="🥛" />
            </Field>
            <button onClick={saveProduct} className="w-full rounded-xl bg-gradient-gold py-3 font-bold text-primary-foreground">
              حفظ
            </button>
          </div>
        </Modal>
      )}

      {/* Invoice Modal */}
      {lastInvoice && <InvoiceModal invoice={lastInvoice} onClose={() => setLastInvoice(null)} />}
    </AppShell>
  );
}

function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-luxe">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg bg-accent">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
      <style>{`.input{width:100%;border-radius:.75rem;border:1px solid var(--border);background:var(--background);padding:.7rem 1rem;font-size:.9rem;outline:none}.input:focus{border-color:var(--gold)}`}</style>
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

function InvoiceModal({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm print:relative print:bg-transparent" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl border border-gold/30 bg-card p-6 shadow-luxe print:border-none print:shadow-none">
        <div className="text-center">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">DigitalWorkShop</div>
          <div className="mt-1 text-lg font-black text-gradient-gold">فاتورة سوبر ماركت</div>
          <div className="mt-1 text-[11px] text-muted-foreground">{new Date(invoice.at).toLocaleString("ar-EG")}</div>
        </div>
        <div className="my-4 border-t border-dashed border-border" />
        <ul className="space-y-1.5 text-sm">
          {invoice.items.map((i) => (
            <li key={i.id} className="flex justify-between">
              <span className="flex-1">{i.name} <span className="text-muted-foreground text-xs">× {i.qty}</span></span>
              <span className="font-bold">{fmt(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="my-4 border-t border-dashed border-border" />
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">الإجمالي</span>
          <span className="text-2xl font-black text-gradient-gold">{fmt(invoice.total)}</span>
        </div>
        <div className="mt-6 flex gap-2 print:hidden">
          <button onClick={() => window.print()} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-gold py-2.5 text-sm font-bold text-primary-foreground">
            <Printer className="h-4 w-4" /> طباعة
          </button>
          <button onClick={onClose} className="flex-1 rounded-xl border border-border py-2.5 text-sm">إغلاق</button>
        </div>
      </div>
    </div>
  );
}
