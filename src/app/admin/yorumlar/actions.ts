"use server";

import { requireAdmin } from "@/lib/guard";
import { revalidatePath } from "next/cache";
import { approveComment, deleteComment } from "@/lib/data";

function revalidateCommentPaths() {
  revalidatePath("/admin/yorumlar");
  revalidatePath("/admin");
  revalidatePath("/menu");
}

export async function approveCommentAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  approveComment(id);
  revalidateCommentPaths();
}

export async function deleteCommentAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  deleteComment(id);
  revalidateCommentPaths();
}
