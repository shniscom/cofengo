"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/guard";
import {
  createContent, deleteContent, listContent, moveContent, publishNow, setPeriod,
  toggleContent, updateContent, PERIODS, type ContentKind, type ContentInput, type FilmMeta,
} from "@/lib/content";
import { searchFilms, filmDetails } from "@/lib/film";
import { QUOTE_SUGGESTIONS } from "@/lib/quotes";
import { youtubeId } from "@/lib/youtube";

const KINDS: ContentKind[] = ["video", "quote", "film"];
const META_KEYS: (keyof FilmMeta)[] = ["poster", "year", "runtime", "genres", "cast", "director", "imdb", "tmdb"];

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readKind(formData: FormData): ContentKind {
  const kind = text(formData, "kind") as ContentKind;
  if (!KINDS.includes(kind)) throw new Error("Geçersiz tür");
  return kind;
}

function readInput(kind: ContentKind, formData: FormData): ContentInput | null {
  const title = text(formData, "title");
  if (!title) return null;
  const linkUrl = text(formData, "linkUrl");
  const meta: FilmMeta = {};
  for (const key of META_KEYS) if (text(formData, key)) meta[key] = text(formData, key);
  return {
    title,
    body: text(formData, "body") || null,
    author: text(formData, "author") || null,
    linkUrl: /^https?:\/\//.test(linkUrl) ? linkUrl : null,
    meta: kind === "film" ? meta : null,
  };
}

const refresh = () => revalidatePath("/admin/icerik");

export async function addContentAction(formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const kind = readKind(formData);
  const data = readInput(kind, formData);
  if (!data) return { error: "Başlık / söz boş olamaz." };
  if (kind === "video" && !(data.linkUrl && youtubeId(data.linkUrl)))
    return { error: "Geçerli bir YouTube linki girin." };
  createContent(kind, data);
  refresh();
  return {};
}

export async function updateContentAction(formData: FormData) {
  await requireAdmin();
  const data = readInput(readKind(formData), formData);
  if (data) updateContent(text(formData, "id"), data);
  refresh();
}

export async function deleteContentAction(formData: FormData) {
  await requireAdmin();
  deleteContent(text(formData, "id"));
  refresh();
}

export async function toggleContentAction(formData: FormData) {
  await requireAdmin();
  toggleContent(text(formData, "id"));
  refresh();
}

export async function moveContentAction(formData: FormData) {
  await requireAdmin();
  const direction = text(formData, "direction");
  if (direction === "up" || direction === "down")
    moveContent(readKind(formData), text(formData, "id"), direction);
  refresh();
}

export async function publishNowAction(formData: FormData) {
  await requireAdmin();
  publishNow(readKind(formData), text(formData, "id"));
  refresh();
}

export async function setPeriodAction(formData: FormData) {
  await requireAdmin();
  const days = Number(formData.get("periodDays"));
  if (PERIODS.some((p) => p.days === days)) setPeriod(readKind(formData), days);
  refresh();
}

export async function addAllQuotesAction() {
  await requireAdmin();
  const existing = new Set(listContent("quote").map((q) => q.title));
  for (const q of QUOTE_SUGGESTIONS)
    if (!existing.has(q.text)) createContent("quote", { title: q.text, author: q.author });
  refresh();
}

export async function searchFilmsAction(query: string) {
  await requireAdmin();
  try {
    return { results: await searchFilms(String(query).trim()) };
  } catch (e) {
    return { results: [], error: e instanceof Error ? e.message : "Arama yapılamadı." };
  }
}

export async function filmDetailsAction(id: number) {
  await requireAdmin();
  try {
    return { film: await filmDetails(Number(id)) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Film bilgisi alınamadı." };
  }
}
