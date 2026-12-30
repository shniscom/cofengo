"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guard";
import { setConfig, type ConfigKey } from "@/lib/config";

const TEXT: ConfigKey[] = ["wifiName", "wifiPassword", "googleReviewUrl", "tiktok", "stampReward"];
const FLAGS: ConfigKey[] = ["waiterEnabled", "orderEnabled", "giftEnabled", "giftRequireCode", "stampEnabled"];
const SECRETS: ConfigKey[] = ["tmdbKey", "omdbKey"];

export async function saveCafeAction(formData: FormData) {
  await requireAdmin();
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const values: Partial<Record<ConfigKey, string>> = {};
  for (const key of TEXT) values[key] = get(key);
  for (const key of FLAGS) values[key] = formData.get(key) === "on" ? "1" : "0";
  // Bos birakilan anahtar mevcut degeri korur.
  for (const key of SECRETS) if (get(key)) values[key] = get(key);
  values.tableCount = String(Math.min(100, Math.max(1, Number(get("tableCount")) || 12)));
  values.stampGoal = String(Math.min(20, Math.max(2, Number(get("stampGoal")) || 10)));
  setConfig(values);
  revalidatePath("/admin/kafe");
}
