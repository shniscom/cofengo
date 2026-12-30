import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { addDays, daysBetween, today } from "./time";

export type ContentKind = "video" | "quote" | "film";

export type FilmMeta = {
  poster?: string;
  year?: string;
  genres?: string;
  cast?: string;
  director?: string;
  imdb?: string;
  tmdb?: string;
  runtime?: string;
};

export type ContentItem = {
  id: string;
  kind: ContentKind;
  title: string;
  body: string | null;
  author: string | null;
  linkUrl: string | null;
  meta: FilmMeta;
  isActive: boolean;
  sortOrder: number;
};

export const PERIODS = [
  { days: 1, label: "Her gün", title: "Günün" },
  { days: 7, label: "Her hafta", title: "Haftanın" },
  { days: 14, label: "2 haftada bir", title: "Bu dönemin" },
  { days: 30, label: "Her ay (30 gün)", title: "Ayın" },
];

export function periodTitle(days: number): string {
  return PERIODS.find((p) => p.days === days)?.title ?? "Haftanın";
}

type Row = Record<string, unknown>;

function mapItem(row: Row): ContentItem {
  let meta: FilmMeta = {};
  try {
    meta = row.meta ? JSON.parse(row.meta as string) : {};
  } catch {}
  return {
    id: row.id as string,
    kind: row.kind as ContentKind,
    title: row.title as string,
    body: (row.body as string) ?? null,
    author: (row.author as string) ?? null,
    linkUrl: (row.link_url as string) ?? null,
    meta,
    isActive: Number(row.is_active) === 1,
    sortOrder: Number(row.sort_order),
  };
}

export function listContent(kind: ContentKind): ContentItem[] {
  return (
    getDb()
      .prepare("SELECT * FROM content_items WHERE kind = ? ORDER BY sort_order ASC, created_at ASC")
      .all(kind) as Row[]
  ).map(mapItem);
}

type State = {
  periodDays: number;
  currentId: string | null;
  currentOrder: number;
  startedOn: string | null;
};

export function getRotationState(kind: ContentKind): State {
  const row = getDb().prepare("SELECT * FROM rotation_state WHERE kind = ?").get(kind) as
    | Row
    | undefined;
  return {
    periodDays: Number(row?.period_days ?? 7),
    currentId: (row?.current_id as string) ?? null,
    currentOrder: Number(row?.current_order ?? 0),
    startedOn: (row?.started_on as string) ?? null,
  };
}

function saveState(kind: ContentKind, state: State) {
  getDb()
    .prepare(
      `INSERT INTO rotation_state (kind, period_days, current_id, current_order, started_on)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(kind) DO UPDATE SET period_days = excluded.period_days,
         current_id = excluded.current_id, current_order = excluded.current_order,
         started_on = excluded.started_on`
    )
    .run(kind, state.periodDays, state.currentId, state.currentOrder, state.startedOn);
}

export type Current = {
  item: ContentItem | null;
  next: ContentItem | null;
  periodDays: number;
  startedOn: string | null;
  changesOn: string | null;
};

// Yayindaki icerigi verir. Suresi dolduysa siradaki(ler)e kendiliginden gecer,
// liste bitince basa doner; ayri bir zamanlayiciya (cron) gerek yoktur.
export function getCurrent(kind: ContentKind): Current {
  const state = getRotationState(kind);
  const items = listContent(kind).filter((i) => i.isActive);
  if (items.length === 0) {
    return { item: null, next: null, periodDays: state.periodDays, startedOn: null, changesOn: null };
  }

  const now = today();
  let index = items.findIndex((i) => i.id === state.currentId);
  let startedOn = state.startedOn ?? now;

  if (index === -1) {
    // Yayindaki icerik silinmis/kapatilmis: sirada ondan sonra gelene gec.
    const after = items.findIndex((i) => i.sortOrder > state.currentOrder);
    index = state.currentId && after !== -1 ? after : 0;
    startedOn = now;
  } else {
    const steps = Math.floor(daysBetween(startedOn, now) / state.periodDays);
    if (steps > 0) {
      index = (index + steps) % items.length;
      startedOn = addDays(startedOn, steps * state.periodDays);
    }
  }

  const item = items[index];
  if (item.id !== state.currentId || startedOn !== state.startedOn) {
    saveState(kind, { ...state, currentId: item.id, currentOrder: item.sortOrder, startedOn });
  }

  return {
    item,
    next: items.length > 1 ? items[(index + 1) % items.length] : null,
    periodDays: state.periodDays,
    startedOn,
    changesOn: addDays(startedOn, state.periodDays),
  };
}

export function setPeriod(kind: ContentKind, periodDays: number) {
  getCurrent(kind);
  saveState(kind, { ...getRotationState(kind), periodDays });
}

export function publishNow(kind: ContentKind, id: string) {
  const item = listContent(kind).find((i) => i.id === id);
  if (!item) return;
  getDb().prepare("UPDATE content_items SET is_active = 1 WHERE id = ?").run(id);
  saveState(kind, {
    ...getRotationState(kind),
    currentId: id,
    currentOrder: item.sortOrder,
    startedOn: today(),
  });
}

export type ContentInput = {
  title: string;
  body?: string | null;
  author?: string | null;
  linkUrl?: string | null;
  meta?: FilmMeta | null;
};

export function createContent(kind: ContentKind, input: ContentInput) {
  const db = getDb();
  const max = db
    .prepare("SELECT COALESCE(MAX(sort_order), 0) as m FROM content_items WHERE kind = ?")
    .get(kind) as { m: number };
  db.prepare(
    `INSERT INTO content_items (id, kind, title, body, author, link_url, meta, sort_order, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    kind,
    input.title,
    input.body ?? null,
    input.author ?? null,
    input.linkUrl ?? null,
    input.meta ? JSON.stringify(input.meta) : null,
    max.m + 1,
    new Date().toISOString()
  );
}

export function updateContent(id: string, input: ContentInput) {
  getDb()
    .prepare(
      "UPDATE content_items SET title = ?, body = ?, author = ?, link_url = ?, meta = ? WHERE id = ?"
    )
    .run(
      input.title,
      input.body ?? null,
      input.author ?? null,
      input.linkUrl ?? null,
      input.meta ? JSON.stringify(input.meta) : null,
      id
    );
}

export function toggleContent(id: string) {
  getDb().prepare("UPDATE content_items SET is_active = 1 - is_active WHERE id = ?").run(id);
}

export function deleteContent(id: string) {
  getDb().prepare("DELETE FROM content_items WHERE id = ?").run(id);
}

export function moveContent(kind: ContentKind, id: string, direction: "up" | "down") {
  const items = listContent(kind);
  const index = items.findIndex((i) => i.id === id);
  const swap = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swap < 0 || swap >= items.length) return;
  [items[index], items[swap]] = [items[swap], items[index]];
  const statement = getDb().prepare("UPDATE content_items SET sort_order = ? WHERE id = ?");
  items.forEach((item, order) => statement.run(order + 1, item.id));
  // Yayindaki icerigin sira numarasi da guncel kalsin.
  const state = getRotationState(kind);
  const current = items.findIndex((i) => i.id === state.currentId);
  if (current !== -1) saveState(kind, { ...state, currentOrder: current + 1 });
}
