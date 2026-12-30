"use server";

import { requireAdmin } from "@/lib/guard";
import { setConfig } from "@/lib/config";

export async function savePosterTextAction(title: string, note: string) {
  await requireAdmin();
  setConfig({ posterTitle: String(title).slice(0, 90), posterNote: String(note).slice(0, 90) });
}
