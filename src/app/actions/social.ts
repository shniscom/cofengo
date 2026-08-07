"use server";

import { toggleItemLike, getLikeStatus, createComment } from "@/lib/data";

export async function toggleLikeAction(itemId: string, deviceId: string) {
  if (!itemId || !deviceId) return { liked: false, count: 0 };
  return toggleItemLike(itemId, deviceId);
}

export async function getLikeStatusAction(itemId: string, deviceId: string) {
  if (!itemId || !deviceId) return { liked: false, count: 0 };
  return getLikeStatus(itemId, deviceId);
}

export async function submitCommentAction(
  formData: FormData
): Promise<{ ok: boolean; message: string }> {
  const itemId = String(formData.get("itemId") ?? "");
  const authorName = String(formData.get("authorName") ?? "").trim().slice(0, 60);
  const comment = String(formData.get("comment") ?? "").trim().slice(0, 500);

  if (!itemId || !authorName || !comment) {
    return { ok: false, message: "Lütfen adınızı ve yorumunuzu girin." };
  }

  createComment(itemId, authorName, comment);
  return { ok: true, message: "Yorumunuz alındı, onaylandıktan sonra yayınlanacak." };
}
