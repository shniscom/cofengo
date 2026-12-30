"use server";

import { after } from "next/server";
import { getSession, requireStaff } from "@/lib/guard";
import { alertStaff, notifyStaff, removeSubscription, saveSubscription, type PushSubscriptionInput } from "@/lib/push";
import { createOrderCode, openRewards, openWins, redeemReward, redeemWin, todaysCodes } from "@/lib/games";
import { activeOrders, closeCall, openCalls, setOrderStatus, type OrderStatus } from "@/lib/service";

function board() {
  return {
    calls: openCalls(),
    orders: activeOrders(),
    wins: openWins(),
    rewards: openRewards(),
    codes: todaysCodes().map((c) => ({
      id: c.id, code: c.code, stamps: c.stamps, giftUsed: !!c.giftDevice, stampUsed: !!c.stampDevice,
    })),
  };
}
export type Board = ReturnType<typeof board>;

export async function getBoardAction() {
  await requireStaff();
  return board();
}

export async function createCodeAction(stamps: number) {
  await requireStaff();
  const code = createOrderCode(Math.min(20, Math.max(0, Math.floor(Number(stamps) || 0))));
  return { code, board: board() };
}

export async function serviceAction(kind: "win" | "reward" | "call" | "order", id: string, status?: OrderStatus) {
  await requireStaff();
  if (kind === "win") redeemWin(id);
  else if (kind === "reward") redeemReward(id);
  else if (kind === "call") closeCall(id);
  else if (status && ["preparing", "done", "cancelled"].includes(status)) setOrderStatus(id, status);
  return board();
}

export async function subscribePushAction(sub: PushSubscriptionInput) {
  await requireStaff();
  const session = (await getSession())!;
  return saveSubscription(sub, session.role, session.version);
}

export async function unsubscribePushAction(endpoint: string) {
  await requireStaff();
  removeSubscription(endpoint);
}

export async function testPushAction(endpoint: string, delayed = false) {
  await requireStaff();
  const send = () => notifyStaff("Cofengo deneme", "Bildirimler çalışıyor ✓", String(endpoint));
  if (delayed) {
    // Uygulama kapatilsa da sunucu bildirimi sonradan gonderir.
    after(async () => {
      await new Promise((resolve) => setTimeout(resolve, 15000));
      await alertStaff("Cofengo deneme", "Bildirimler çalışıyor ✓", String(endpoint));
    });
    return true;
  }
  return (await send()) > 0;
}
