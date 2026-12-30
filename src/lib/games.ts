import { randomInt, randomUUID } from "node:crypto";
import { getDb } from "./db";
import { getConfig } from "./config";
import { addDays, today } from "./time";

type Row = Record<string, unknown>;
const nowIso = () => new Date().toISOString();

// Ekranda ve personel listesinde eslestirmek icin kisa, okunakli referans.
function makeRef(): string {
  const alphabet = "ABCDEFGHJKLMNPRSTUVYZ23456789";
  return Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join("");
}

// ---------- Hediyeler ----------

export const GIFT_TIERS = {
  buyuk: { label: "Büyük Ödül", emoji: "🏆" },
  indirim: { label: "İndirim Ödülü", emoji: "🏷️" },
  ikram: { label: "İkram Ödülü", emoji: "☕" },
  eglence: { label: "Keyif Ödülü", emoji: "🎵" },
  kupon: { label: "Sonraki Ziyaret", emoji: "🎟️" },
} as const;

export type GiftTier = keyof typeof GIFT_TIERS;

export type Gift = {
  id: string;
  name: string;
  description: string | null;
  tier: GiftTier;
  weight: number;
  dailyLimit: number | null;
  validDays: number;
  isActive: boolean;
};

function mapGift(row: Row): Gift {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    tier: row.tier as GiftTier,
    weight: Number(row.weight),
    dailyLimit: row.daily_limit == null ? null : Number(row.daily_limit),
    validDays: Number(row.valid_days),
    isActive: Number(row.is_active) === 1,
  };
}

export function listGifts(): Gift[] {
  return (getDb().prepare("SELECT * FROM gifts ORDER BY created_at ASC").all() as Row[]).map(mapGift);
}

export type GiftInput = Omit<Gift, "id" | "isActive">;

export function createGift(g: GiftInput) {
  getDb()
    .prepare(
      `INSERT INTO gifts (id, name, description, tier, weight, daily_limit, valid_days, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(randomUUID(), g.name, g.description, g.tier, g.weight, g.dailyLimit, g.validDays, nowIso());
}

export function updateGift(id: string, g: GiftInput) {
  getDb()
    .prepare(
      "UPDATE gifts SET name=?, description=?, tier=?, weight=?, daily_limit=?, valid_days=? WHERE id=?"
    )
    .run(g.name, g.description, g.tier, g.weight, g.dailyLimit, g.validDays, id);
}

export function toggleGift(id: string) {
  getDb().prepare("UPDATE gifts SET is_active = 1 - is_active WHERE id = ?").run(id);
}

export function deleteGift(id: string) {
  getDb().prepare("DELETE FROM gifts WHERE id = ?").run(id);
}

export const SAMPLE_GIFTS: GiftInput[] = [
  { name: "%10 İndirim", description: "Bu siparişinize özel %10 indirim.", tier: "indirim", weight: 30, dailyLimit: null, validDays: 0 },
  { name: "%20 İndirim", description: "Bu siparişinize özel %20 indirim.", tier: "indirim", weight: 10, dailyLimit: 10, validDays: 0 },
  { name: "Çay İkramı", description: "Sıcacık bir çay bizden.", tier: "ikram", weight: 25, dailyLimit: null, validDays: 0 },
  { name: "Aroma Hediye", description: "Kahvenize dilediğiniz şurup ücretsiz.", tier: "ikram", weight: 15, dailyLimit: null, validDays: 0 },
  { name: "Şarkıyı Sen Seç", description: "Sıradaki şarkıyı siz belirleyin.", tier: "eglence", weight: 15, dailyLimit: null, validDays: 0 },
  { name: "Bir Sonraki Kahve Yarı Fiyat", description: "Sonraki ziyaretinizde geçerli.", tier: "kupon", weight: 12, dailyLimit: null, validDays: 14 },
  { name: "Dilediğin İçecek Bizden", description: "Menüden istediğiniz bir içecek hediye!", tier: "buyuk", weight: 3, dailyLimit: 3, validDays: 0 },
];

export type Win = {
  id: string;
  name: string;
  description: string | null;
  tier: GiftTier;
  ref: string;
  day: string;
  expiresOn: string;
  redeemedAt: string | null;
  createdAt: string;
};

function mapWin(row: Row): Win {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    tier: row.tier as GiftTier,
    ref: row.ref as string,
    day: row.day as string,
    expiresOn: row.expires_on as string,
    redeemedAt: (row.redeemed_at as string) ?? null,
    createdAt: row.created_at as string,
  };
}

export function todaysWin(deviceId: string): Win | null {
  const row = getDb()
    .prepare("SELECT * FROM gift_wins WHERE device_id = ? AND day = ?")
    .get(deviceId, today()) as Row | undefined;
  return row ? mapWin(row) : null;
}

// Onceki gunlerden kalan, suresi gecmemis ve henuz kullanilmamis kuponlar.
export function savedCoupons(deviceId: string): Win[] {
  return (
    getDb()
      .prepare(
        `SELECT * FROM gift_wins WHERE device_id = ? AND day < ? AND expires_on >= ?
         AND redeemed_at IS NULL ORDER BY created_at DESC`
      )
      .all(deviceId, today(), today()) as Row[]
  ).map(mapWin);
}

export type DrawResult = { ok: true; win: Win } | { ok: false; error: string };

export function drawGift(deviceId: string, code: string): DrawResult {
  const existing = todaysWin(deviceId);
  if (existing) return { ok: true, win: existing };

  const config = getConfig();
  if (config.giftEnabled !== "1") return { ok: false, error: "Hediye kutusu şu an kapalı." };

  const db = getDb();
  const day = today();
  let codeId: string | null = null;
  if (config.giftRequireCode === "1") {
    const row = db
      .prepare("SELECT id, gift_device FROM order_codes WHERE day = ? AND code = ?")
      .get(day, code) as { id: string; gift_device: string | null } | undefined;
    if (!row) return { ok: false, error: "Kod bulunamadı. Siparişinizle verilen 4 haneli kodu girin." };
    if (row.gift_device) return { ok: false, error: "Bu kodla hediye kutusu zaten açılmış." };
    codeId = row.id;
  }

  const wonToday = db.prepare("SELECT COUNT(*) as c FROM gift_wins WHERE day = ? AND gift_id = ?");
  const pool = listGifts().filter(
    (g) =>
      g.isActive &&
      g.weight > 0 &&
      (g.dailyLimit == null || (wonToday.get(day, g.id) as { c: number }).c < g.dailyLimit)
  );
  if (pool.length === 0) return { ok: false, error: "Bugünün hediyeleri tükendi, yarın yine bekleriz." };

  let roll = randomInt(pool.reduce((sum, g) => sum + g.weight, 0));
  const gift = pool.find((g) => (roll -= g.weight) < 0)!;

  db.prepare(
    `INSERT INTO gift_wins (id, device_id, day, gift_id, name, description, tier, ref, expires_on, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    deviceId,
    day,
    gift.id,
    gift.name,
    gift.description,
    gift.tier,
    makeRef(),
    addDays(day, gift.validDays),
    nowIso()
  );
  if (codeId) db.prepare("UPDATE order_codes SET gift_device = ? WHERE id = ?").run(deviceId, codeId);
  return { ok: true, win: todaysWin(deviceId)! };
}

export function openWins(): Win[] {
  return (
    getDb()
      .prepare(
        "SELECT * FROM gift_wins WHERE expires_on >= ? OR day = ? ORDER BY created_at DESC LIMIT 100"
      )
      .all(today(), today()) as Row[]
  ).map(mapWin);
}

export function redeemWin(id: string) {
  getDb()
    .prepare("UPDATE gift_wins SET redeemed_at = ? WHERE id = ? AND redeemed_at IS NULL")
    .run(nowIso(), id);
}

// ---------- Siparis kodlari ----------

export function createOrderCode(stamps: number): string {
  const db = getDb();
  const day = today();
  const exists = db.prepare("SELECT 1 FROM order_codes WHERE day = ? AND code = ?");
  let code: string;
  do {
    code = String(randomInt(1000, 10000));
  } while (exists.get(day, code));
  db.prepare("INSERT INTO order_codes (id, code, day, stamps, created_at) VALUES (?, ?, ?, ?, ?)").run(
    randomUUID(),
    code,
    day,
    stamps,
    nowIso()
  );
  return code;
}

export function todaysCodes() {
  return getDb()
    .prepare(
      `SELECT id, code, stamps, gift_device as giftDevice, stamp_device as stampDevice, created_at as createdAt
       FROM order_codes WHERE day = ? ORDER BY created_at DESC LIMIT 30`
    )
    .all(today()) as {
    id: string;
    code: string;
    stamps: number;
    giftDevice: string | null;
    stampDevice: string | null;
    createdAt: string;
  }[];
}

// ---------- Damga karti ----------

export function getStampCard(deviceId: string): number {
  const row = getDb().prepare("SELECT stamps FROM stamp_cards WHERE device_id = ?").get(deviceId) as
    | { stamps: number }
    | undefined;
  return row?.stamps ?? 0;
}

export function openRewards(deviceId?: string) {
  const sql = `SELECT id, ref, name, created_at as createdAt FROM stamp_rewards
    WHERE redeemed_at IS NULL ${deviceId ? "AND device_id = ?" : ""} ORDER BY created_at DESC`;
  const statement = getDb().prepare(sql);
  return (deviceId ? statement.all(deviceId) : statement.all()) as {
    id: string;
    ref: string;
    name: string;
    createdAt: string;
  }[];
}

export function claimStamps(deviceId: string, code: string): { ok: boolean; message: string } {
  const config = getConfig();
  if (config.stampEnabled !== "1") return { ok: false, message: "Damga kartı şu an kapalı." };
  const db = getDb();
  const row = db
    .prepare("SELECT id, stamps, stamp_device FROM order_codes WHERE day = ? AND code = ?")
    .get(today(), code) as { id: string; stamps: number; stamp_device: string | null } | undefined;
  if (!row) return { ok: false, message: "Kod bulunamadı." };
  if (row.stamp_device) return { ok: false, message: "Bu kodun damgası zaten alınmış." };

  db.prepare("UPDATE order_codes SET stamp_device = ? WHERE id = ?").run(deviceId, row.id);
  const goal = Math.max(2, Number(config.stampGoal) || 10);
  let total = getStampCard(deviceId) + row.stamps;
  let rewarded = false;
  while (total >= goal) {
    total -= goal;
    rewarded = true;
    db.prepare(
      "INSERT INTO stamp_rewards (id, device_id, ref, name, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(randomUUID(), deviceId, makeRef(), config.stampReward, nowIso());
  }
  db.prepare(
    `INSERT INTO stamp_cards (device_id, stamps, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(device_id) DO UPDATE SET stamps = excluded.stamps, updated_at = excluded.updated_at`
  ).run(deviceId, total, nowIso());
  return {
    ok: true,
    message: rewarded ? "Kartınız doldu, ödülünüz hazır! 🎉" : `${row.stamps} damga eklendi.`,
  };
}

export function redeemReward(id: string) {
  getDb().prepare("UPDATE stamp_rewards SET redeemed_at = ? WHERE id = ?").run(nowIso(), id);
}

// ---------- Ne yesem / ne icsem ----------

export type PickKind = "food" | "drink";

export function guessPickKind(categoryName: string): "food" | "drink" | "none" {
  // Turkce kucuk harfe cevirmeden "İçecekler" eslesmez.
  const name = categoryName.toLocaleLowerCase("tr");
  return /kahve|içecek|icecek|çay|drink|smoothie|shake/.test(name) ? "drink" : "food";
}

export function categoryKinds() {
  const rows = getDb()
    .prepare("SELECT id, name, pick_kind FROM menu_categories ORDER BY sort_order ASC, created_at ASC")
    .all() as { id: string; name: string; pick_kind: string | null }[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    kind: (r.pick_kind ?? guessPickKind(r.name)) as "food" | "drink" | "none",
  }));
}

export function setCategoryKind(id: string, kind: string) {
  getDb().prepare("UPDATE menu_categories SET pick_kind = ? WHERE id = ?").run(kind, id);
}

export type PickItem = { id: string; name: string; price: number; imageUrl: string | null };

export function pickPool(kind: PickKind): PickItem[] {
  const ids = categoryKinds()
    .filter((c) => c.kind === kind)
    .map((c) => c.id);
  if (ids.length === 0) return [];
  const rows = getDb()
    .prepare(
      `SELECT id, name, price, description, image_url as imageUrl FROM menu_items
       WHERE is_available = 1 AND category_id IN (${ids.map(() => "?").join(",")})`
    )
    .all(...ids) as (PickItem & { description: string | null })[];
  // Surup/ekstra gibi tek basina siparis edilmeyen kalemler cikmasin.
  return rows
    .filter((r) => r.name.trim().toLocaleLowerCase("tr") !== "su")
    .filter((r) => !/şurup|ekstra|extra/.test(`${r.name} ${r.description ?? ""}`.toLocaleLowerCase("tr")))
    .map((r) => ({ id: r.id, name: r.name, price: r.price, imageUrl: r.imageUrl }));
}

export function todaysPick(deviceId: string, kind: PickKind): PickItem | null {
  const row = getDb()
    .prepare(
      `SELECT m.id, m.name, m.price, m.image_url as imageUrl FROM daily_picks p
       JOIN menu_items m ON m.id = p.item_id WHERE p.device_id = ? AND p.day = ? AND p.kind = ?`
    )
    .get(deviceId, today(), kind) as PickItem | undefined;
  return row ? { ...row } : null;
}

export function drawPick(deviceId: string, kind: PickKind): PickItem | null {
  const existing = todaysPick(deviceId, kind);
  if (existing) return existing;
  const pool = pickPool(kind);
  if (pool.length === 0) return null;
  const item = pool[randomInt(pool.length)];
  getDb()
    .prepare("INSERT OR REPLACE INTO daily_picks (device_id, day, kind, item_id) VALUES (?, ?, ?, ?)")
    .run(deviceId, today(), kind, item.id);
  return item;
}
