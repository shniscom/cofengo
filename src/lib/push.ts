// Personel/admin cihazlarina Web Push bildirimi. Anahtarlar ilk kullanimda
// uretilip veritabaninda saklanir; ayrica ortam degiskeni gerekmez.
import webpush from "web-push";
import { getDb } from "./db";
import { getConfig, setConfig } from "./config";
import type { Role } from "./auth";

export type PushSubscriptionInput = { endpoint: string; keys: { p256dh: string; auth: string } };

// Sunucu bu adrese istek atacagi icin yalnizca bilinen bildirim servisleri kabul edilir.
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  ".push.services.mozilla.com",
  ".push.apple.com",
  ".notify.windows.com",
];

function allowedEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === "https:" &&
      PUSH_HOSTS.some((h) => (h.startsWith(".") ? url.hostname.endsWith(h) : url.hostname === h))
    );
  } catch {
    return false;
  }
}

function table() {
  const db = getDb();
  db.exec(`CREATE TABLE IF NOT EXISTS push_subs (
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    role TEXT NOT NULL,
    version TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);
  return db;
}

function vapid() {
  let { vapidPublicKey, vapidPrivateKey } = getConfig();
  if (!vapidPublicKey || !vapidPrivateKey) {
    const keys = webpush.generateVAPIDKeys();
    vapidPublicKey = keys.publicKey;
    vapidPrivateKey = keys.privateKey;
    setConfig({ vapidPublicKey, vapidPrivateKey });
  }
  return { publicKey: vapidPublicKey, privateKey: vapidPrivateKey };
}

export const publicPushKey = () => vapid().publicKey;

export function saveSubscription(sub: PushSubscriptionInput, role: Role, version: string): boolean {
  const { endpoint, keys } = sub ?? {};
  if (typeof endpoint !== "string" || !allowedEndpoint(endpoint)) return false;
  if (typeof keys?.p256dh !== "string" || typeof keys?.auth !== "string") return false;
  table()
    .prepare(
      `INSERT INTO push_subs (endpoint, p256dh, auth, role, version, created_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth,
         role = excluded.role, version = excluded.version`
    )
    .run(endpoint, keys.p256dh, keys.auth, role, version, new Date().toISOString());
  return true;
}

export function removeSubscription(endpoint: string) {
  table().prepare("DELETE FROM push_subs WHERE endpoint = ?").run(String(endpoint));
}

// Cagri ve sipariste zil iki kez calsin diye ayni bildirim kisa arayla tekrarlanir.
export async function alertStaff(title: string, body: string, only?: string) {
  const tag = crypto.randomUUID();
  const sent = await notifyStaff(title, body, only, tag);
  if (!sent) return 0;
  await new Promise((resolve) => setTimeout(resolve, 4000));
  await notifyStaff(title, body, only, tag);
  return sent;
}

export async function notifyStaff(title: string, body: string, only?: string, tag?: string): Promise<number> {
  const db = table();
  const { staffVersion } = getConfig();
  const rows = db.prepare("SELECT * FROM push_subs").all() as {
    endpoint: string;
    p256dh: string;
    auth: string;
    role: string;
    version: string;
  }[];
  const keys = vapid();
  const vapidDetails = {
    subject: process.env.APP_URL?.startsWith("https://") ? process.env.APP_URL : "https://cofengo.shnai.cloud",
    ...keys,
  };
  const payload = JSON.stringify({ title, body, tag });
  let sent = 0;
  await Promise.all(
    rows.map(async (row) => {
      // Personel sifresi degistiyse veya giris kaldirildiysa eski cihaza gonderilmez.
      if (row.role === "staff" && row.version !== staffVersion) return removeSubscription(row.endpoint);
      if (only && row.endpoint !== only) return;
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          payload,
          { vapidDetails, TTL: 600, urgency: "high", timeout: 10000 }
        );
        sent++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) removeSubscription(row.endpoint);
        else console.error("Bildirim gonderilemedi:", status ?? error);
      }
    })
  );
  return sent;
}
