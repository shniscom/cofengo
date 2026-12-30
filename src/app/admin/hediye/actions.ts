"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guard";
import {
  createGift, updateGift, deleteGift, toggleGift, listGifts, setCategoryKind,
  GIFT_TIERS, SAMPLE_GIFTS, type GiftInput, type GiftTier,
} from "@/lib/games";

function readGift(formData: FormData): GiftInput | null {
  const name = String(formData.get("name") ?? "").trim();
  const tier = String(formData.get("tier") ?? "") as GiftTier;
  if (!name || !(tier in GIFT_TIERS)) return null;
  const int = (key: string, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.floor(Number(formData.get(key)) || 0)));
  return {
    name,
    tier,
    description: String(formData.get("description") ?? "").trim() || null,
    weight: int("weight", 0, 1000),
    dailyLimit: String(formData.get("dailyLimit") ?? "").trim() ? int("dailyLimit", 0, 10000) : null,
    validDays: int("validDays", 0, 365),
  };
}

const refresh = () => revalidatePath("/admin/hediye");
const id = (formData: FormData) => String(formData.get("id") ?? "");

export async function createGiftAction(formData: FormData) {
  await requireAdmin();
  const gift = readGift(formData);
  if (gift) createGift(gift);
  refresh();
}

export async function updateGiftAction(formData: FormData) {
  await requireAdmin();
  const gift = readGift(formData);
  if (gift) updateGift(id(formData), gift);
  refresh();
}

export async function toggleGiftAction(formData: FormData) {
  await requireAdmin();
  toggleGift(id(formData));
  refresh();
}

export async function deleteGiftAction(formData: FormData) {
  await requireAdmin();
  deleteGift(id(formData));
  refresh();
}

export async function addSampleGiftsAction() {
  await requireAdmin();
  const existing = new Set(listGifts().map((g) => g.name));
  SAMPLE_GIFTS.filter((g) => !existing.has(g.name)).forEach(createGift);
  refresh();
}

export async function setCategoryKindsAction(formData: FormData) {
  await requireAdmin();
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("kind_") && ["food", "drink", "none"].includes(String(value)))
      setCategoryKind(key.slice(5), String(value));
  }
  refresh();
}
