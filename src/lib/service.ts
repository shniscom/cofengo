import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { getConfig } from "./config";
import { createOrderCode, categoryKinds } from "./games";

const nowIso = () => new Date().toISOString();
const ago = (seconds: number) => new Date(Date.now() - seconds * 1000).toISOString();

function validTable(table: number): boolean {
  return Number.isInteger(table) && table >= 1 && table <= Number(getConfig().tableCount);
}

export const CALL_REASONS = ["Garson", "Hesap", "Su", "Sipariş kodu"] as const;

export function createCall(deviceId: string, table: number, reason: string) {
  if (getConfig().waiterEnabled !== "1") return { ok: false, message: "Bu özellik şu an kapalı." };
  if (!validTable(table)) return { ok: false, message: "Lütfen masa numaranızı seçin." };
  if (!(CALL_REASONS as readonly string[]).includes(reason)) return { ok: false, message: "Geçersiz istek." };
  const db = getDb();
  const recent = db
    .prepare("SELECT 1 FROM waiter_calls WHERE (device_id = ? OR table_no = ?) AND reason = ? AND created_at > ?")
    .get(deviceId, table, reason, ago(60));
  if (recent) return { ok: false, message: "İsteğiniz iletildi, lütfen biraz bekleyin." };
  db.prepare(
    "INSERT INTO waiter_calls (id, device_id, table_no, reason, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(randomUUID(), deviceId, table, reason, nowIso());
  return { ok: true, message: `${reason} isteğiniz iletildi ✓` };
}

export function openCalls() {
  return getDb()
    .prepare(
      `SELECT id, table_no as tableNo, reason, created_at as createdAt FROM waiter_calls
       WHERE done_at IS NULL AND created_at > ? ORDER BY created_at ASC`
    )
    .all(ago(12 * 3600))
    .map((r) => ({ ...r })) as { id: string; tableNo: number; reason: string; createdAt: string }[];
}

export function closeCall(id: string) {
  getDb().prepare("UPDATE waiter_calls SET done_at = ? WHERE id = ?").run(nowIso(), id);
}

export type OrderLine = { id: string; name: string; price: number; qty: number };
export type OrderStatus = "new" | "preparing" | "done" | "cancelled";
export type Order = {
  id: string;
  tableNo: number;
  lines: OrderLine[];
  total: number;
  note: string | null;
  status: OrderStatus;
  code: string | null;
  createdAt: string;
};

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: row.id as string,
    tableNo: Number(row.table_no),
    lines: JSON.parse(row.lines as string),
    total: Number(row.total),
    note: (row.note as string) ?? null,
    status: row.status as OrderStatus,
    code: (row.code as string) ?? null,
    createdAt: row.created_at as string,
  };
}

export function createOrder(
  deviceId: string,
  table: number,
  cart: { id: string; qty: number }[],
  note: string
) {
  if (getConfig().orderEnabled !== "1") return { ok: false, message: "Masadan sipariş şu an kapalı." };
  if (!validTable(table)) return { ok: false, message: "Lütfen masa numaranızı seçin." };
  const db = getDb();
  const pending = db
    .prepare("SELECT COUNT(*) as c FROM orders WHERE device_id = ? AND status = 'new' AND created_at > ?")
    .get(deviceId, ago(3600)) as { c: number };
  if (pending.c >= 3) return { ok: false, message: "Onay bekleyen siparişleriniz var, lütfen bekleyin." };

  // Fiyat ve ad istemciden degil veritabanindan alinir.
  const find = db.prepare("SELECT id, name, price FROM menu_items WHERE id = ? AND is_available = 1");
  const lines: OrderLine[] = [];
  for (const entry of cart.slice(0, 30)) {
    const item = find.get(String(entry.id)) as { id: string; name: string; price: number } | undefined;
    const qty = Math.min(20, Math.floor(Number(entry.qty)));
    if (item && qty > 0) lines.push({ id: item.id, name: item.name, price: item.price, qty });
  }
  if (lines.length === 0) return { ok: false, message: "Sepetiniz boş." };

  db.prepare(
    "INSERT INTO orders (id, device_id, table_no, lines, total, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(
    randomUUID(),
    deviceId,
    table,
    JSON.stringify(lines),
    lines.reduce((sum, l) => sum + l.price * l.qty, 0),
    note.trim().slice(0, 200) || null,
    nowIso()
  );
  return { ok: true, message: "Siparişiniz alındı." };
}

export function deviceOrders(deviceId: string): Order[] {
  return getDb()
    .prepare("SELECT * FROM orders WHERE device_id = ? AND created_at > ? ORDER BY created_at DESC LIMIT 5")
    .all(deviceId, ago(6 * 3600))
    .map(mapOrder);
}

export function activeOrders(): Order[] {
  return getDb()
    .prepare("SELECT * FROM orders WHERE status IN ('new','preparing') AND created_at > ? ORDER BY created_at ASC")
    .all(ago(12 * 3600))
    .map(mapOrder);
}

// Siparis onaylaninca otomatik siparis kodu uretilir: musteri hediye kutusu
// ve damga icin personele ayrica sormak zorunda kalmaz.
export function setOrderStatus(id: string, status: OrderStatus) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!row) return;
  const order = mapOrder(row);
  let code = order.code;
  if (status === "preparing" && !code) {
    const drinks = new Set(categoryKinds().filter((c) => c.kind === "drink").map((c) => c.id));
    const find = db.prepare("SELECT category_id FROM menu_items WHERE id = ?");
    const stamps = order.lines.reduce((sum, line) => {
      const item = find.get(line.id) as { category_id: string } | undefined;
      return item && drinks.has(item.category_id) ? sum + line.qty : sum;
    }, 0);
    code = createOrderCode(stamps);
  }
  db.prepare("UPDATE orders SET status = ?, code = ? WHERE id = ?").run(status, code, id);
}
