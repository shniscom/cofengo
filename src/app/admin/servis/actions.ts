"use server";

import { requireStaff } from "@/lib/guard";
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
