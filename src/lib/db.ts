import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const DB_PATH = process.env.DATABASE_PATH || "./data/cofengo.db";

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

declare global {
  var __cofengoDb: DatabaseSync | undefined;
}

function createConnection(): DatabaseSync {
  ensureDir(DB_PATH);
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  runMigrations(db);
  return db;
}

function runMigrations(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      allergens TEXT,
      is_available INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      event_date TEXT NOT NULL,
      image_url TEXT,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery_images (
      id TEXT PRIMARY KEY,
      image_url TEXT NOT NULL,
      caption TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS page_views (
      id TEXT PRIMARY KEY,
      path TEXT NOT NULL,
      ip TEXT,
      country TEXT,
      region TEXT,
      city TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS geo_cache (
      ip TEXT PRIMARY KEY,
      country TEXT,
      region TEXT,
      city TEXT,
      resolved_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS item_likes (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      device_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
      UNIQUE (item_id, device_id)
    );

    CREATE TABLE IF NOT EXISTS item_comments (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      comment TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views(created_at);
    CREATE INDEX IF NOT EXISTS idx_item_likes_item ON item_likes(item_id);
    CREATE INDEX IF NOT EXISTS idx_item_comments_item ON item_comments(item_id);

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      site_name TEXT NOT NULL DEFAULT 'Cofengo',
      hero_title TEXT NOT NULL DEFAULT '',
      hero_subtitle TEXT NOT NULL DEFAULT '',
      about_text TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      whatsapp TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      instagram TEXT NOT NULL DEFAULT '',
      facebook TEXT NOT NULL DEFAULT '',
      opening_hours TEXT NOT NULL DEFAULT '',
      map_embed_url TEXT NOT NULL DEFAULT ''
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('video','quote','film')),
      title TEXT NOT NULL,
      body TEXT,
      author TEXT,
      link_url TEXT,
      meta TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rotation_state (
      kind TEXT PRIMARY KEY,
      period_days INTEGER NOT NULL DEFAULT 7,
      current_id TEXT,
      current_order INTEGER NOT NULL DEFAULT 0,
      started_on TEXT
    );

    CREATE TABLE IF NOT EXISTS gifts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      tier TEXT NOT NULL DEFAULT 'ikram',
      weight INTEGER NOT NULL DEFAULT 10,
      daily_limit INTEGER,
      valid_days INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_codes (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      day TEXT NOT NULL,
      stamps INTEGER NOT NULL DEFAULT 1,
      gift_device TEXT,
      stamp_device TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (day, code)
    );

    CREATE TABLE IF NOT EXISTS gift_wins (
      id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      day TEXT NOT NULL,
      gift_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      tier TEXT NOT NULL,
      ref TEXT NOT NULL,
      expires_on TEXT NOT NULL,
      redeemed_at TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (device_id, day)
    );

    CREATE TABLE IF NOT EXISTS daily_picks (
      device_id TEXT NOT NULL,
      day TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('food','drink')),
      item_id TEXT NOT NULL,
      PRIMARY KEY (device_id, day, kind)
    );

    CREATE TABLE IF NOT EXISTS stamp_cards (
      device_id TEXT PRIMARY KEY,
      stamps INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stamp_rewards (
      id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      ref TEXT NOT NULL,
      name TEXT NOT NULL,
      redeemed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS waiter_calls (
      id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      table_no INTEGER NOT NULL,
      reason TEXT NOT NULL,
      done_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      table_no INTEGER NOT NULL,
      lines TEXT NOT NULL,
      total REAL NOT NULL,
      note TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      code TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Menu urunleri icin "ne yesem / ne icsem" sinifi. Ilk eklemede kategori
  // adindan tahmin edilir, admin sonradan degistirebilir.
  const categoryColumns = db
    .prepare("PRAGMA table_info(menu_categories)")
    .all() as { name: string }[];
  if (!categoryColumns.some((col) => col.name === "pick_kind")) {
    db.exec("ALTER TABLE menu_categories ADD COLUMN pick_kind TEXT;");
  }

  const menuItemColumns = db
    .prepare("PRAGMA table_info(menu_items)")
    .all() as { name: string }[];
  const hasAllergensColumn = menuItemColumns.some((col) => col.name === "allergens");
  if (!hasAllergensColumn) {
    db.exec("ALTER TABLE menu_items ADD COLUMN allergens TEXT;");
  }

  // Eski surumlerde gorsel URL'leri "/uploads/..." seklindeydi; artik
  // "/media/[filename]" route'u uzerinden sunuluyorlar. Var olan kayitlari
  // yeni onekle guncelliyoruz.
  db.exec(
    `UPDATE menu_items SET image_url = '/media/' || substr(image_url, 10)
     WHERE image_url LIKE '/uploads/%';`
  );
  db.exec(
    `UPDATE events SET image_url = '/media/' || substr(image_url, 10)
     WHERE image_url LIKE '/uploads/%';`
  );
  db.exec(
    `UPDATE gallery_images SET image_url = '/media/' || substr(image_url, 10)
     WHERE image_url LIKE '/uploads/%';`
  );

  const existingSettings = db
    .prepare("SELECT id FROM site_settings WHERE id = ?")
    .get("singleton");

  if (!existingSettings) {
    db.prepare(
      `INSERT INTO site_settings (
        id, site_name, hero_title, hero_subtitle, about_text,
        address, phone, whatsapp, email, instagram, facebook,
        opening_hours, map_embed_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "singleton",
      "Cofengo",
      "Cofengo'ya Hoş Geldiniz",
      "Şehrin kalbinde, sıcacık bir mola noktası",
      "Cofengo, özenle hazırlanan kahveler ve lezzetli atıştırmalıklarla güne başlamanın veya güne mola vermenin en keyifli adresi.",
      "Örnek Mahallesi, Kahve Sokak No:1, İstanbul",
      "+90 555 000 00 00",
      "905550000000",
      "info@cofengo.com",
      "",
      "",
      "Her gün 08:00 - 23:00",
      ""
    );
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__cofengoDb) {
    globalThis.__cofengoDb = createConnection();
  }
  return globalThis.__cofengoDb;
}
