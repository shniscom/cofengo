"use client";

import { ReceiptIcon, ShoppingBagIcon } from "@phosphor-icons/react/dist/ssr";
import { createContext, useContext, useEffect, useState, useTransition } from "react";
import { createOrderAction, myOrdersAction } from "@/app/qr/actions";
import type { Order } from "@/lib/service";
import Sheet from "./Sheet";
import { TableSelect } from "./HubExtras";
import { readTable, saveTable } from "./table";

type Item = { id: string; name: string; price: number };
type Cart = Record<string, Item & { qty: number }>;

const CartContext = createContext<{ cart: Cart; change: (item: Item, delta: number) => void } | null>(null);

const STATUS: Record<Order["status"], string> = {
  new: "Onay bekliyor",
  preparing: "Hazırlanıyor",
  done: "Teslim edildi",
  cancelled: "İptal edildi",
};

export function OrderProvider({ children, tableCount }: { children: React.ReactNode; tableCount: number }) {
  const [cart, setCart] = useState<Cart>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [open, setOpen] = useState(false);
  const [table, setTable] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    let alive = true;
    const load = () => myOrdersAction().then((o) => alive && setOrders(o)).catch(() => {});
    load();
    const timer = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const change = (item: Item, delta: number) =>
    setCart((current) => {
      const next = { ...current };
      const qty = Math.min(20, (next[item.id]?.qty ?? 0) + delta);
      if (qty <= 0) delete next[item.id];
      else next[item.id] = { ...item, qty };
      return next;
    });

  const lines = Object.values(cart);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);

  const send = () => {
    saveTable(table);
    start(async () => {
      const result = await createOrderAction(Number(table), lines.map((l) => ({ id: l.id, qty: l.qty })), note);
      setMessage(result.message);
      if (result.ok) {
        setCart({});
        setNote("");
        setOrders(await myOrdersAction());
      }
    });
  };

  return (
    <CartContext.Provider value={{ cart, change }}>
      {children}
      {(count > 0 || orders.length > 0) && (
        <button
          type="button"
          onClick={() => {
            setTable(readTable());
            setMessage("");
            setOpen(true);
          }}
          className="pop fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-espresso px-5 py-4 font-bold text-cream shadow-2xl"
        >
          <span className="flex items-center gap-2">
            {count > 0 ? <ShoppingBagIcon size={20} weight="fill" /> : <ReceiptIcon size={20} weight="fill" />}
            {count > 0 ? `Sepetim (${count})` : "Siparişlerim"}
          </span>
          <span>{count > 0 ? `${total.toFixed(0)} ₺` : STATUS[orders[0].status]}</span>
        </button>
      )}
      {open && (
        <Sheet title="Siparişim" onClose={() => setOpen(false)}>
          {lines.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 border-b border-cardline py-2">
              <span className="flex-1 font-semibold">{l.name}</span>
              <Stepper item={l} />
              <span className="w-16 text-right">{(l.price * l.qty).toFixed(0)} ₺</span>
            </div>
          ))}
          {count > 0 && (
            <div className="mt-4 space-y-3">
              <TableSelect value={table} onChange={setTable} count={tableCount} />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
                placeholder="Not (ör. şekersiz)"
                className="w-full rounded-xl border border-cardline bg-white px-3 py-3"
              />
              <button type="button" disabled={!table || pending} onClick={send} className="w-full rounded-xl bg-espresso py-3.5 font-bold text-cream disabled:opacity-40">
                {pending ? "Gönderiliyor…" : `Siparişi Gönder · ${total.toFixed(0)} ₺`}
              </button>
              <p className="text-center text-xs text-espresso-light">Ödeme kasada yapılır.</p>
            </div>
          )}
          {message && <p className="pop mt-3 text-center font-semibold text-sage">{message}</p>}
          {orders.map((o) => (
            <div key={o.id} className="mt-3 rounded-2xl border border-cardline p-3 text-sm">
              <p className="font-bold">{STATUS[o.status]} · Masa {o.tableNo}</p>
              <p className="text-espresso-light">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</p>
              {o.code && (
                <p className="mt-2 rounded-xl bg-cream-dark p-2 text-center">
                  Sipariş kodunuz: <b className="font-mono text-lg">{o.code}</b>
                  <br />
                  <a href="/qr/hediye" className="font-bold text-caramel-dark underline">
                    Hediye kutunuzu açın
                  </a>
                </p>
              )}
            </div>
          ))}
        </Sheet>
      )}
    </CartContext.Provider>
  );
}

function Stepper({ item }: { item: Item }) {
  const ctx = useContext(CartContext)!;
  const qty = ctx.cart[item.id]?.qty ?? 0;
  const button = "h-8 w-8 rounded-full bg-espresso font-bold text-cream";
  return (
    <span className="flex items-center gap-2">
      <button type="button" className={button} onClick={() => ctx.change(item, -1)} aria-label="Azalt">−</button>
      <b className="w-4 text-center">{qty}</b>
      <button type="button" className={button} onClick={() => ctx.change(item, 1)} aria-label="Arttır">+</button>
    </span>
  );
}

export function AddButton({ item }: { item: Item }) {
  const ctx = useContext(CartContext);
  if (!ctx) return null;
  if (ctx.cart[item.id]) return <Stepper item={item} />;
  return (
    <button type="button" onClick={() => ctx.change(item, 1)} className="rounded-full bg-espresso px-4 py-1.5 text-sm font-bold text-cream">
      + Ekle
    </button>
  );
}
