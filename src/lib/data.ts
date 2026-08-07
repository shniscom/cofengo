import { randomUUID } from "node:crypto";
import { getDb } from "./db";

function now() {
  return new Date().toISOString();
}

// ---------- Types ----------

export type MenuCategory = {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  allergens: string | null;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type MenuCategoryWithItems = MenuCategory & { items: MenuItem[] };

export type EventItem = {
  id: string;
  title: string;
  description: string | null;
  eventDate: string;
  imageUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type GalleryImage = {
  id: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
  createdAt: string;
};

export type SiteSettings = {
  id: string;
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  openingHours: string;
  mapEmbedUrl: string;
};

// ---------- Row mappers ----------

function mapCategory(row: Record<string, unknown>): MenuCategory {
  return {
    id: row.id as string,
    name: row.name as string,
    sortOrder: Number(row.sort_order),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapItem(row: Record<string, unknown>): MenuItem {
  return {
    id: row.id as string,
    categoryId: row.category_id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    price: Number(row.price),
    imageUrl: (row.image_url as string) ?? null,
    allergens: (row.allergens as string) ?? null,
    isAvailable: Number(row.is_available) === 1,
    sortOrder: Number(row.sort_order),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapEvent(row: Record<string, unknown>): EventItem {
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string) ?? null,
    eventDate: row.event_date as string,
    imageUrl: (row.image_url as string) ?? null,
    isPublished: Number(row.is_published) === 1,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function mapGalleryImage(row: Record<string, unknown>): GalleryImage {
  return {
    id: row.id as string,
    imageUrl: row.image_url as string,
    caption: (row.caption as string) ?? null,
    sortOrder: Number(row.sort_order),
    createdAt: row.created_at as string,
  };
}

function mapSettings(row: Record<string, unknown>): SiteSettings {
  return {
    id: row.id as string,
    siteName: row.site_name as string,
    heroTitle: row.hero_title as string,
    heroSubtitle: row.hero_subtitle as string,
    aboutText: row.about_text as string,
    address: row.address as string,
    phone: row.phone as string,
    whatsapp: row.whatsapp as string,
    email: row.email as string,
    instagram: row.instagram as string,
    facebook: row.facebook as string,
    openingHours: row.opening_hours as string,
    mapEmbedUrl: row.map_embed_url as string,
  };
}

// ---------- Menu categories ----------

export function getMenuCategories(): MenuCategory[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM menu_categories ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapCategory);
}

export function getMenuWithItems(): MenuCategoryWithItems[] {
  const db = getDb();
  const categories = getMenuCategories();
  const items = db
    .prepare("SELECT * FROM menu_items ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  const mappedItems = items.map(mapItem);
  return categories.map((category) => ({
    ...category,
    items: mappedItems.filter((item) => item.categoryId === category.id),
  }));
}

export function createMenuCategory(name: string, sortOrder = 0): MenuCategory {
  const db = getDb();
  const id = randomUUID();
  const ts = now();
  db.prepare(
    "INSERT INTO menu_categories (id, name, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, name, sortOrder, ts, ts);
  return { id, name, sortOrder, createdAt: ts, updatedAt: ts };
}

export function updateMenuCategory(
  id: string,
  data: { name?: string; sortOrder?: number }
) {
  const db = getDb();
  const current = db
    .prepare("SELECT * FROM menu_categories WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!current) throw new Error("Kategori bulunamadı");
  const name = data.name ?? (current.name as string);
  const sortOrder = data.sortOrder ?? Number(current.sort_order);
  db.prepare(
    "UPDATE menu_categories SET name = ?, sort_order = ?, updated_at = ? WHERE id = ?"
  ).run(name, sortOrder, now(), id);
}

export function deleteMenuCategory(id: string) {
  const db = getDb();
  db.prepare("DELETE FROM menu_categories WHERE id = ?").run(id);
}

export function moveMenuCategory(id: string, direction: "up" | "down") {
  const db = getDb();
  const categories = db
    .prepare("SELECT id, sort_order FROM menu_categories ORDER BY sort_order ASC, created_at ASC")
    .all() as { id: string; sort_order: number }[];
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) return;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= categories.length) return;

  const a = categories[idx];
  const b = categories[swapIdx];
  const ts = now();
  db.prepare("UPDATE menu_categories SET sort_order = ?, updated_at = ? WHERE id = ?").run(
    b.sort_order,
    ts,
    a.id
  );
  db.prepare("UPDATE menu_categories SET sort_order = ?, updated_at = ? WHERE id = ?").run(
    a.sort_order,
    ts,
    b.id
  );
}

// ---------- Menu items ----------

export function createMenuItem(data: {
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  allergens?: string;
  isAvailable?: boolean;
  sortOrder?: number;
}): MenuItem {
  const db = getDb();
  const id = randomUUID();
  const ts = now();
  db.prepare(
    `INSERT INTO menu_items
      (id, category_id, name, description, price, image_url, allergens, is_available, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    data.categoryId,
    data.name,
    data.description ?? null,
    data.price,
    data.imageUrl ?? null,
    data.allergens ?? null,
    data.isAvailable === false ? 0 : 1,
    data.sortOrder ?? 0,
    ts,
    ts
  );
  return {
    id,
    categoryId: data.categoryId,
    name: data.name,
    description: data.description ?? null,
    price: data.price,
    imageUrl: data.imageUrl ?? null,
    allergens: data.allergens ?? null,
    isAvailable: data.isAvailable !== false,
    sortOrder: data.sortOrder ?? 0,
    createdAt: ts,
    updatedAt: ts,
  };
}

export function updateMenuItem(
  id: string,
  data: Partial<{
    categoryId: string;
    name: string;
    description: string | null;
    price: number;
    imageUrl: string | null;
    allergens: string | null;
    isAvailable: boolean;
    sortOrder: number;
  }>
) {
  const db = getDb();
  const current = db
    .prepare("SELECT * FROM menu_items WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!current) throw new Error("Ürün bulunamadı");

  const merged = {
    categoryId: data.categoryId ?? (current.category_id as string),
    name: data.name ?? (current.name as string),
    description:
      data.description !== undefined ? data.description : (current.description as string | null),
    price: data.price ?? Number(current.price),
    imageUrl: data.imageUrl !== undefined ? data.imageUrl : (current.image_url as string | null),
    allergens:
      data.allergens !== undefined ? data.allergens : (current.allergens as string | null),
    isAvailable:
      data.isAvailable !== undefined ? data.isAvailable : Number(current.is_available) === 1,
    sortOrder: data.sortOrder ?? Number(current.sort_order),
  };

  db.prepare(
    `UPDATE menu_items SET
      category_id = ?, name = ?, description = ?, price = ?, image_url = ?, allergens = ?,
      is_available = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    merged.categoryId,
    merged.name,
    merged.description,
    merged.price,
    merged.imageUrl,
    merged.allergens,
    merged.isAvailable ? 1 : 0,
    merged.sortOrder,
    now(),
    id
  );
}

export function deleteMenuItem(id: string) {
  const db = getDb();
  db.prepare("DELETE FROM menu_items WHERE id = ?").run(id);
}

export function moveMenuItem(id: string, direction: "up" | "down") {
  const db = getDb();
  const current = db.prepare("SELECT category_id FROM menu_items WHERE id = ?").get(id) as
    | { category_id: string }
    | undefined;
  if (!current) return;

  const items = db
    .prepare(
      "SELECT id, sort_order FROM menu_items WHERE category_id = ? ORDER BY sort_order ASC, created_at ASC"
    )
    .all(current.category_id) as { id: string; sort_order: number }[];
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= items.length) return;

  const a = items[idx];
  const b = items[swapIdx];
  const ts = now();
  db.prepare("UPDATE menu_items SET sort_order = ?, updated_at = ? WHERE id = ?").run(
    b.sort_order,
    ts,
    a.id
  );
  db.prepare("UPDATE menu_items SET sort_order = ?, updated_at = ? WHERE id = ?").run(
    a.sort_order,
    ts,
    b.id
  );
}

export function updateMenuItemPrices(updates: { id: string; price: number }[]) {
  const db = getDb();
  const ts = now();
  const stmt = db.prepare("UPDATE menu_items SET price = ?, updated_at = ? WHERE id = ?");
  for (const update of updates) {
    if (!update.id || Number.isNaN(update.price)) continue;
    stmt.run(update.price, ts, update.id);
  }
}

export function applyBulkPriceChange(percent: number) {
  const db = getDb();
  const ts = now();
  const items = db.prepare("SELECT id, price FROM menu_items").all() as {
    id: string;
    price: number;
  }[];
  const stmt = db.prepare("UPDATE menu_items SET price = ?, updated_at = ? WHERE id = ?");
  for (const item of items) {
    const newPrice = Math.round(item.price * (1 + percent / 100) * 100) / 100;
    stmt.run(newPrice, ts, item.id);
  }
}

// ---------- Events ----------

export function getEvents(options: { onlyPublished?: boolean } = {}): EventItem[] {
  const db = getDb();
  const rows = options.onlyPublished
    ? (db
        .prepare("SELECT * FROM events WHERE is_published = 1 ORDER BY event_date ASC")
        .all() as Record<string, unknown>[])
    : (db.prepare("SELECT * FROM events ORDER BY event_date ASC").all() as Record<
        string,
        unknown
      >[]);
  return rows.map(mapEvent);
}

export function createEvent(data: {
  title: string;
  description?: string;
  eventDate: string;
  imageUrl?: string;
  isPublished?: boolean;
}): EventItem {
  const db = getDb();
  const id = randomUUID();
  const ts = now();
  db.prepare(
    `INSERT INTO events (id, title, description, event_date, image_url, is_published, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    data.title,
    data.description ?? null,
    data.eventDate,
    data.imageUrl ?? null,
    data.isPublished === false ? 0 : 1,
    ts,
    ts
  );
  return {
    id,
    title: data.title,
    description: data.description ?? null,
    eventDate: data.eventDate,
    imageUrl: data.imageUrl ?? null,
    isPublished: data.isPublished !== false,
    createdAt: ts,
    updatedAt: ts,
  };
}

export function updateEvent(
  id: string,
  data: Partial<{
    title: string;
    description: string | null;
    eventDate: string;
    imageUrl: string | null;
    isPublished: boolean;
  }>
) {
  const db = getDb();
  const current = db.prepare("SELECT * FROM events WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!current) throw new Error("Etkinlik bulunamadı");

  const merged = {
    title: data.title ?? (current.title as string),
    description:
      data.description !== undefined ? data.description : (current.description as string | null),
    eventDate: data.eventDate ?? (current.event_date as string),
    imageUrl: data.imageUrl !== undefined ? data.imageUrl : (current.image_url as string | null),
    isPublished:
      data.isPublished !== undefined ? data.isPublished : Number(current.is_published) === 1,
  };

  db.prepare(
    `UPDATE events SET title = ?, description = ?, event_date = ?, image_url = ?, is_published = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    merged.title,
    merged.description,
    merged.eventDate,
    merged.imageUrl,
    merged.isPublished ? 1 : 0,
    now(),
    id
  );
}

export function deleteEvent(id: string) {
  const db = getDb();
  db.prepare("DELETE FROM events WHERE id = ?").run(id);
}

// ---------- Gallery ----------

export function getGalleryImages(): GalleryImage[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM gallery_images ORDER BY sort_order ASC, created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapGalleryImage);
}

export function createGalleryImage(data: {
  imageUrl: string;
  caption?: string;
  sortOrder?: number;
}): GalleryImage {
  const db = getDb();
  const id = randomUUID();
  const ts = now();
  db.prepare(
    "INSERT INTO gallery_images (id, image_url, caption, sort_order, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, data.imageUrl, data.caption ?? null, data.sortOrder ?? 0, ts);
  return {
    id,
    imageUrl: data.imageUrl,
    caption: data.caption ?? null,
    sortOrder: data.sortOrder ?? 0,
    createdAt: ts,
  };
}

export function deleteGalleryImage(id: string) {
  const db = getDb();
  db.prepare("DELETE FROM gallery_images WHERE id = ?").run(id);
}

// ---------- Site settings ----------

export function getSettings(): SiteSettings {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM site_settings WHERE id = ?")
    .get("singleton") as Record<string, unknown>;
  return mapSettings(row);
}

export function updateSettings(data: Partial<Omit<SiteSettings, "id">>) {
  const db = getDb();
  const current = getSettings();
  const merged = { ...current, ...data };
  db.prepare(
    `UPDATE site_settings SET
      site_name = ?, hero_title = ?, hero_subtitle = ?, about_text = ?,
      address = ?, phone = ?, whatsapp = ?, email = ?, instagram = ?, facebook = ?,
      opening_hours = ?, map_embed_url = ?
     WHERE id = 'singleton'`
  ).run(
    merged.siteName,
    merged.heroTitle,
    merged.heroSubtitle,
    merged.aboutText,
    merged.address,
    merged.phone,
    merged.whatsapp,
    merged.email,
    merged.instagram,
    merged.facebook,
    merged.openingHours,
    merged.mapEmbedUrl
  );
}

// ---------- Ürün beğenileri ----------

export function toggleItemLike(
  itemId: string,
  deviceId: string
): { liked: boolean; count: number } {
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM item_likes WHERE item_id = ? AND device_id = ?")
    .get(itemId, deviceId) as { id: string } | undefined;

  if (existing) {
    db.prepare("DELETE FROM item_likes WHERE id = ?").run(existing.id);
  } else {
    db.prepare(
      "INSERT INTO item_likes (id, item_id, device_id, created_at) VALUES (?, ?, ?, ?)"
    ).run(randomUUID(), itemId, deviceId, now());
  }

  const count = (
    db.prepare("SELECT COUNT(*) as c FROM item_likes WHERE item_id = ?").get(itemId) as {
      c: number;
    }
  ).c;

  return { liked: !existing, count };
}

export function getLikeStatus(
  itemId: string,
  deviceId: string
): { liked: boolean; count: number } {
  const db = getDb();
  const liked = !!db
    .prepare("SELECT id FROM item_likes WHERE item_id = ? AND device_id = ?")
    .get(itemId, deviceId);
  const count = (
    db.prepare("SELECT COUNT(*) as c FROM item_likes WHERE item_id = ?").get(itemId) as {
      c: number;
    }
  ).c;
  return { liked, count };
}

export function getLikeCounts(): Record<string, number> {
  const db = getDb();
  const rows = db
    .prepare("SELECT item_id, COUNT(*) as c FROM item_likes GROUP BY item_id")
    .all() as { item_id: string; c: number }[];
  const map: Record<string, number> = {};
  for (const r of rows) map[r.item_id] = r.c;
  return map;
}

export function getTopLikedItems(limit = 5): { itemId: string; name: string; count: number }[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT mi.id as itemId, mi.name as name, COUNT(il.id) as count
       FROM item_likes il
       JOIN menu_items mi ON mi.id = il.item_id
       GROUP BY mi.id
       ORDER BY count DESC
       LIMIT ?`
    )
    .all(limit) as { itemId: string; name: string; count: number }[];
}

// ---------- Ürün yorumları ----------

export type ItemComment = {
  id: string;
  itemId: string;
  authorName: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
};

function mapComment(row: Record<string, unknown>): ItemComment {
  return {
    id: row.id as string,
    itemId: row.item_id as string,
    authorName: row.author_name as string,
    comment: row.comment as string,
    isApproved: Number(row.is_approved) === 1,
    createdAt: row.created_at as string,
  };
}

export function createComment(
  itemId: string,
  authorName: string,
  comment: string
): ItemComment {
  const db = getDb();
  const id = randomUUID();
  const ts = now();
  db.prepare(
    "INSERT INTO item_comments (id, item_id, author_name, comment, is_approved, created_at) VALUES (?, ?, ?, ?, 0, ?)"
  ).run(id, itemId, authorName, comment, ts);
  return { id, itemId, authorName, comment, isApproved: false, createdAt: ts };
}

export function getApprovedCommentsByItem(): Record<string, ItemComment[]> {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM item_comments WHERE is_approved = 1 ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  const map: Record<string, ItemComment[]> = {};
  for (const row of rows) {
    const comment = mapComment(row);
    if (!map[comment.itemId]) map[comment.itemId] = [];
    map[comment.itemId].push(comment);
  }
  return map;
}

export function getPendingComments(): (ItemComment & { itemName: string })[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ic.*, mi.name as item_name FROM item_comments ic
       JOIN menu_items mi ON mi.id = ic.item_id
       WHERE ic.is_approved = 0
       ORDER BY ic.created_at ASC`
    )
    .all() as Record<string, unknown>[];
  return rows.map((row) => ({ ...mapComment(row), itemName: row.item_name as string }));
}

export function getApprovedCommentsAdmin(): (ItemComment & { itemName: string })[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ic.*, mi.name as item_name FROM item_comments ic
       JOIN menu_items mi ON mi.id = ic.item_id
       WHERE ic.is_approved = 1
       ORDER BY ic.created_at DESC
       LIMIT 100`
    )
    .all() as Record<string, unknown>[];
  return rows.map((row) => ({ ...mapComment(row), itemName: row.item_name as string }));
}

export function approveComment(id: string) {
  const db = getDb();
  db.prepare("UPDATE item_comments SET is_approved = 1 WHERE id = ?").run(id);
}

export function deleteComment(id: string) {
  const db = getDb();
  db.prepare("DELETE FROM item_comments WHERE id = ?").run(id);
}

export function getPendingCommentCount(): number {
  const db = getDb();
  return (
    db.prepare("SELECT COUNT(*) as c FROM item_comments WHERE is_approved = 0").get() as {
      c: number;
    }
  ).c;
}

// ---------- Genel site istatistikleri ----------

export function getSiteStats() {
  const db = getDb();
  const totalCategories = (
    db.prepare("SELECT COUNT(*) as c FROM menu_categories").get() as { c: number }
  ).c;
  const totalItems = (db.prepare("SELECT COUNT(*) as c FROM menu_items").get() as { c: number })
    .c;
  const avgPriceRow = db.prepare("SELECT AVG(price) as avg FROM menu_items").get() as {
    avg: number | null;
  };
  const totalEvents = (db.prepare("SELECT COUNT(*) as c FROM events").get() as { c: number }).c;
  const totalGalleryImages = (
    db.prepare("SELECT COUNT(*) as c FROM gallery_images").get() as { c: number }
  ).c;

  const perCategory = db
    .prepare(
      `SELECT mc.name as name, AVG(mi.price) as avg, COUNT(mi.id) as count
       FROM menu_categories mc
       LEFT JOIN menu_items mi ON mi.category_id = mc.id
       GROUP BY mc.id
       ORDER BY mc.sort_order ASC`
    )
    .all() as { name: string; avg: number | null; count: number }[];

  return {
    totalCategories,
    totalItems,
    totalEvents,
    totalGalleryImages,
    averagePrice: avgPriceRow.avg ?? 0,
    perCategory: perCategory.map((c) => ({
      name: c.name,
      average: c.avg ?? 0,
      count: c.count,
    })),
  };
}
