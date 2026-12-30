import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ConfirmButton from "@/components/admin/ConfirmButton";
import EditModal from "@/components/admin/EditModal";
import { card, danger, ghost, input, primary } from "@/components/admin/ui";
import { getCurrent, listContent, PERIODS, type ContentKind } from "@/lib/content";
import { addDays, formatDay } from "@/lib/time";
import AddForm from "./AddForm";
import Fields from "./Fields";
import {
  addAllQuotesAction, deleteContentAction, moveContentAction, publishNowAction,
  setPeriodAction, toggleContentAction, updateContentAction,
} from "./actions";

const TABS: { kind: ContentKind; label: string }[] = [
  { kind: "video", label: "🎬 Video" },
  { kind: "quote", label: "✨ Söz" },
  { kind: "film", label: "🍿 Film" },
];

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ tur?: string }> }) {
  const { tur } = await searchParams;
  const kind: ContentKind = TABS.find((t) => t.kind === tur)?.kind ?? "video";
  const current = getCurrent(kind);
  const items = listContent(kind);
  const active = items.filter((i) => i.isActive);

  // Her icerigin tahmini yayin tarihi (yayindakinden baslayarak sirayla).
  const schedule = new Map<string, string>();
  const start = active.findIndex((i) => i.id === current.item?.id);
  if (start !== -1 && current.startedOn) {
    for (let step = 1; step < active.length; step++) {
      schedule.set(active[(start + step) % active.length].id, addDays(current.startedOn, step * current.periodDays));
    }
  }

  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold">Video · Söz · Film</h1>
      <p className="mt-1 text-sm text-espresso-light">
        İçerikleri sıraya dizin. Süresi dolunca sıradaki kendiliğinden yayına girer, liste bitince başa döner.
      </p>
      <div className="mt-4 flex gap-2">
        {TABS.map((t) => (
          <Link key={t.kind} href={`/admin/icerik?tur=${t.kind}`} className={t.kind === kind ? primary : ghost}>
            {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <section className={`${card} flex flex-wrap items-end justify-between gap-3`}>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-caramel">Şu an yayında</p>
            <p className="font-display text-lg font-bold">{current.item?.title ?? "Henüz içerik yok"}</p>
            {current.changesOn && (
              <p className="text-xs text-espresso-light">
                {current.next ? `${formatDay(current.changesOn)} tarihinde sıradaki: ${current.next.title}` : "Sırada tek içerik var."}
              </p>
            )}
            {active.length > 0 && (
              <p className="text-xs text-espresso-light">
                Sıra yaklaşık {active.length * current.periodDays} gün yeter, sonra başa döner.
              </p>
            )}
          </div>
          <form action={setPeriodAction} className="flex items-end gap-2">
            <input type="hidden" name="kind" value={kind} />
            <label className="text-sm font-medium">
              Ne sıklıkla değişsin?
              <select name="periodDays" defaultValue={current.periodDays} key={`${kind}-${current.periodDays}`} className={input}>
                {PERIODS.map((p) => (
                  <option key={p.days} value={p.days}>{p.label}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={primary}>Kaydet</button>
          </form>
        </section>

        <AddForm key={kind} kind={kind} />

        {kind === "quote" && (
          <form action={addAllQuotesAction}>
            <button type="submit" className={ghost}>💡 Hazır sözlerin tamamını sıraya ekle</button>
          </form>
        )}

        <section className={card}>
          <h2 className="font-display text-lg font-bold">Sıra ({items.length})</h2>
          {items.length === 0 && <p className="mt-2 text-sm text-espresso-light">Liste boş.</p>}
          <ol className="mt-3 space-y-2">
            {items.map((item, index) => {
              const live = item.id === current.item?.id;
              const hidden = [["kind", kind], ["id", item.id]].map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />);
              return (
                <li key={item.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${live ? "border-caramel bg-caramel/10" : "border-cardline"} ${item.isActive ? "" : "opacity-50"}`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{index + 1}. {item.title}</p>
                    <p className="text-xs text-espresso-light">
                      {live ? "● Yayında" : !item.isActive ? "Sıradan çıkarıldı" : schedule.has(item.id) ? `Tahmini: ${formatDay(schedule.get(item.id)!)}` : ""}
                      {item.author ? ` · ${item.author}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(["up", "down"] as const).map((direction) => (
                      <form key={direction} action={moveContentAction}>
                        {hidden}
                        <input type="hidden" name="direction" value={direction} />
                        <button className={ghost} aria-label={direction === "up" ? "Yukarı taşı" : "Aşağı taşı"}>{direction === "up" ? "↑" : "↓"}</button>
                      </form>
                    ))}
                    {!live && <form action={publishNowAction}>{hidden}<button className={ghost}>Şimdi yayınla</button></form>}
                    <form action={toggleContentAction}>{hidden}<button className={ghost}>{item.isActive ? "Çıkar" : "Sıraya al"}</button></form>
                    <EditModal trigger="Düzenle" title="İçeriği Düzenle" action={updateContentAction}>
                      {hidden}
                      <div className="max-h-[60dvh] space-y-3 overflow-y-auto">
                        <Fields kind={kind} values={item} />
                      </div>
                    </EditModal>
                    <form action={deleteContentAction}>
                      {hidden}
                      <ConfirmButton confirmMessage="Bu içerik kalıcı olarak silinsin mi?" className={danger}>Sil</ConfirmButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </AdminShell>
  );
}
