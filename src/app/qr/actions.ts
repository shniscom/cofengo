"use server";

import { headers } from "next/headers";
import { ensureDeviceId, readDeviceId } from "@/lib/device";
import { claimStamps, drawGift, drawPick, type PickKind } from "@/lib/games";
import { createCall, createOrder, deviceOrders } from "@/lib/service";
import { tooMany } from "@/lib/rate-limit";

// Kod tahmin etmeyi zorlastirir. Kafedeki herkes ayni IP'den gorundugu icin
// IP siniri genis tutulur.
async function codeBlocked(deviceId: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "?";
  const byDevice = tooMany(`code:${deviceId}`, 8, 600);
  const byIp = tooMany(`codeip:${ip}`, 80, 600);
  return byDevice || byIp;
}

export async function drawGiftAction(code: string) {
  const deviceId = await ensureDeviceId();
  if (await codeBlocked(deviceId))
    return { ok: false as const, error: "Çok fazla deneme yapıldı, biraz sonra tekrar deneyin." };
  return drawGift(deviceId, String(code).trim());
}

export async function claimStampsAction(code: string) {
  const deviceId = await ensureDeviceId();
  if (await codeBlocked(deviceId))
    return { ok: false, message: "Çok fazla deneme yapıldı, biraz sonra tekrar deneyin." };
  return claimStamps(deviceId, String(code).trim());
}

export async function pickAction(kind: PickKind) {
  if (kind !== "food" && kind !== "drink") return null;
  return drawPick(await ensureDeviceId(), kind);
}

export async function callWaiterAction(table: number, reason: string) {
  return createCall(await ensureDeviceId(), table, reason);
}

export async function createOrderAction(table: number, cart: { id: string; qty: number }[], note: string) {
  if (!Array.isArray(cart)) return { ok: false, message: "Sepetiniz boş." };
  return createOrder(await ensureDeviceId(), table, cart, String(note));
}

export async function myOrdersAction() {
  const deviceId = await readDeviceId();
  return deviceId ? deviceOrders(deviceId) : [];
}
