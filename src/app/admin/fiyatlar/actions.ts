"use server";

import { requireAdmin } from "@/lib/guard";
import { revalidatePath } from "next/cache";
import { getMenuWithItems, updateMenuItemPrices, applyBulkPriceChange } from "@/lib/data";

function revalidatePricePaths() {
  revalidatePath("/admin/fiyatlar");
  revalidatePath("/admin/menu");
  revalidatePath("/admin");
  revalidatePath("/menu");
  revalidatePath("/");
}

export async function bulkUpdatePricesAction(formData: FormData) {
  await requireAdmin();
  const categories = getMenuWithItems();
  const allItems = categories.flatMap((c) => c.items);

  const updates: { id: string; price: number }[] = [];
  for (const item of allItems) {
    const raw = formData.get(`price_${item.id}`);
    if (raw === null) continue;
    const price = Number(String(raw).replace(",", "."));
    if (Number.isNaN(price) || price < 0) continue;
    if (price !== item.price) {
      updates.push({ id: item.id, price });
    }
  }

  if (updates.length > 0) {
    updateMenuItemPrices(updates);
  }
  revalidatePricePaths();
}

export async function applyBulkPercentAction(formData: FormData) {
  await requireAdmin();
  const percentRaw = String(formData.get("percent") ?? "").replace(",", ".");
  const percent = Number(percentRaw);
  if (Number.isNaN(percent) || percent === 0) return;
  applyBulkPriceChange(percent);
  revalidatePricePaths();
}
