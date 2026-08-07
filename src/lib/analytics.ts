import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { getDb } from "./db";

type GeoInfo = { country: string | null; region: string | null; city: string | null };

function isPrivateIp(ip: string): boolean {
  return (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

async function getClientIp(): Promise<string | null> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    // "istemci, proxy1, proxy2" seklinde olabilir; ilk deger gercek istemci.
    return forwarded.split(",")[0].trim();
  }
  const realIp = h.get("x-real-ip");
  if (realIp) return realIp.trim();
  return null;
}

function getCachedGeo(ip: string): GeoInfo | null {
  const db = getDb();
  const row = db.prepare("SELECT country, region, city FROM geo_cache WHERE ip = ?").get(ip) as
    | { country: string | null; region: string | null; city: string | null }
    | undefined;
  return row ?? null;
}

function saveCachedGeo(ip: string, geo: GeoInfo) {
  const db = getDb();
  db.prepare(
    `INSERT INTO geo_cache (ip, country, region, city, resolved_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(ip) DO UPDATE SET
       country = excluded.country,
       region = excluded.region,
       city = excluded.city,
       resolved_at = excluded.resolved_at`
  ).run(ip, geo.country, geo.region, geo.city, new Date().toISOString());
}

async function fetchGeo(ip: string): Promise<GeoInfo> {
  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return { country: null, region: null, city: null };
    const data = (await res.json()) as {
      error?: boolean;
      country_name?: string;
      region?: string;
      city?: string;
    };
    if (data.error) return { country: null, region: null, city: null };
    return {
      country: data.country_name ?? null,
      region: data.region ?? null,
      city: data.city ?? null,
    };
  } catch {
    return { country: null, region: null, city: null };
  }
}

async function recordPageView(path: string) {
  const ip = await getClientIp();
  const db = getDb();
  const id = randomUUID();
  const ts = new Date().toISOString();

  let geo: GeoInfo = { country: null, region: null, city: null };
  let needsBackgroundResolve = false;

  if (ip) {
    if (isPrivateIp(ip)) {
      geo = { country: "Yerel / Test", region: null, city: null };
    } else {
      const cached = getCachedGeo(ip);
      if (cached) {
        geo = cached;
      } else {
        needsBackgroundResolve = true;
      }
    }
  }

  db.prepare(
    "INSERT INTO page_views (id, path, ip, country, region, city, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, path, ip, geo.country, geo.region, geo.city, ts);

  // Cografya cozumleme icin dis servise istek atiyoruz; sayfa render'ini
  // bekletmemek icin bu adimi bilerek await ETMIYORUZ (bkz. logPageView).
  if (ip && needsBackgroundResolve) {
    void (async () => {
      const resolved = await fetchGeo(ip);
      if (resolved.country) {
        saveCachedGeo(ip, resolved);
        db.prepare("UPDATE page_views SET country = ?, region = ?, city = ? WHERE id = ?").run(
          resolved.country,
          resolved.region,
          resolved.city,
          id
        );
      }
    })().catch(() => {});
  }
}

/**
 * Bir sayfa goruntulenmesini kaydeder. Sayfa render suresini uzatmamak
 * icin arka planda calisir (await edilmesine gerek yok).
 */
export function logPageView(path: string): void {
  void recordPageView(path).catch((err) => {
    console.error("[analytics] sayfa goruntulemesi kaydedilemedi:", err);
  });
}

export type VisitStats = {
  today: number;
  last7Days: number;
  last30Days: number;
  allTime: number;
  dailySeries: { date: string; count: number }[];
  topPaths: { path: string; count: number }[];
  topCountries: { country: string; count: number }[];
  recentVisits: {
    id: string;
    path: string;
    ip: string | null;
    country: string | null;
    region: string | null;
    city: string | null;
    createdAt: string;
  }[];
};

export function getVisitStats(): VisitStats {
  const db = getDb();
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const fourteenDaysAgo = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000).toISOString();

  const countSince = (iso: string) =>
    (
      db.prepare("SELECT COUNT(*) as c FROM page_views WHERE created_at >= ?").get(iso) as {
        c: number;
      }
    ).c;

  const today = countSince(startOfToday);
  const last7Days = countSince(sevenDaysAgo);
  const last30Days = countSince(thirtyDaysAgo);
  const allTime = (db.prepare("SELECT COUNT(*) as c FROM page_views").get() as { c: number }).c;

  const dailyRows = db
    .prepare(
      `SELECT substr(created_at, 1, 10) as day, COUNT(*) as c
       FROM page_views
       WHERE created_at >= ?
       GROUP BY day
       ORDER BY day ASC`
    )
    .all(fourteenDaysAgo) as { day: string; c: number }[];
  const dailyMap = new Map(dailyRows.map((r) => [r.day, r.c]));
  const dailySeries: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    dailySeries.push({ date: key, count: dailyMap.get(key) ?? 0 });
  }

  const topPaths = db
    .prepare(
      "SELECT path, COUNT(*) as count FROM page_views GROUP BY path ORDER BY count DESC LIMIT 8"
    )
    .all() as { path: string; count: number }[];

  const topCountries = db
    .prepare(
      `SELECT COALESCE(country, 'Bilinmiyor') as country, COUNT(*) as count
       FROM page_views GROUP BY country ORDER BY count DESC LIMIT 10`
    )
    .all() as { country: string; count: number }[];

  const recentRows = db
    .prepare(
      `SELECT id, path, ip, country, region, city, created_at FROM page_views
       ORDER BY created_at DESC LIMIT 50`
    )
    .all() as {
    id: string;
    path: string;
    ip: string | null;
    country: string | null;
    region: string | null;
    city: string | null;
    created_at: string;
  }[];

  return {
    today,
    last7Days,
    last30Days,
    allTime,
    dailySeries,
    topPaths,
    topCountries,
    recentVisits: recentRows.map((r) => ({
      id: r.id,
      path: r.path,
      ip: r.ip,
      country: r.country,
      region: r.region,
      city: r.city,
      createdAt: r.created_at,
    })),
  };
}
