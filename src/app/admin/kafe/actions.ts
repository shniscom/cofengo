"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guard";
import { updateSettings } from "@/lib/data";
import { setConfig, type ConfigKey } from "@/lib/config";
import { removeStaff, setStaff } from "@/lib/staff";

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
  updateSettings({ instagram: get("instagram") });
  revalidatePath("/", "layout");
  revalidatePath("/admin/kafe");
}

export async function saveStaffAction(
  _previous: { ok: boolean; message: string } | null,
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const username = String(formData.get("staffUsername") ?? "").trim();
  const password = String(formData.get("staffPassword") ?? "");
  if (username.length < 3) return { ok: false, message: "Kullanıcı adı en az 3 karakter olmalı." };
  if (username === process.env.ADMIN_USERNAME)
    return { ok: false, message: "Admin kullanıcı adından farklı bir ad seçin." };
  if (password.length < 6) return { ok: false, message: "Şifre en az 6 karakter olmalı." };
  setStaff(username, password);
  revalidatePath("/admin/kafe");
  return { ok: true, message: "Personel girişi kaydedildi ✓" };
}

export async function removeStaffAction() {
  await requireAdmin();
  removeStaff();
  revalidatePath("/admin/kafe");
}
