import { input, label } from "@/components/admin/ui";
import type { ContentKind, FilmMeta } from "@/lib/content";

export type Values = { title?: string; body?: string | null; author?: string | null; linkUrl?: string | null; meta?: FilmMeta };

function F({ name, title, value, area, placeholder, required }: { name: string; title: string; value?: string | null; area?: boolean; placeholder?: string; required?: boolean }) {
  return (
    <label className={label}>
      {title}
      {area ? (
        <textarea name={name} defaultValue={value ?? ""} rows={3} placeholder={placeholder} required={required} className={input} />
      ) : (
        <input name={name} defaultValue={value ?? ""} placeholder={placeholder} required={required} className={input} />
      )}
    </label>
  );
}

export default function Fields({ kind, values = {} }: { kind: ContentKind; values?: Values }) {
  const m = values.meta ?? {};
  if (kind === "quote") {
    return (
      <>
        <F name="title" title="Söz" value={values.title} area required />
        <F name="author" title="Sözün sahibi" value={values.author} />
      </>
    );
  }
  if (kind === "video") {
    return (
      <>
        <F name="linkUrl" title="YouTube linki" value={values.linkUrl} placeholder="https://youtu.be/…" required />
        <F name="title" title="Başlık" value={values.title} required />
        <F name="body" title="Kısa açıklama" value={values.body} area />
      </>
    );
  }
  return (
    <>
      <F name="title" title="Filmin adı" value={values.title} required />
      <F name="body" title="Konusu" value={values.body} area />
      <div className="grid grid-cols-2 gap-3">
        <F name="year" title="Yıl" value={m.year} />
        <F name="runtime" title="Süre" value={m.runtime} />
        <F name="imdb" title="IMDb puanı" value={m.imdb} />
        <F name="genres" title="Tür" value={m.genres} />
      </div>
      <F name="director" title="Yönetmen" value={m.director} />
      <F name="cast" title="Oyuncular" value={m.cast} />
      <F name="poster" title="Afiş görsel linki" value={m.poster} />
      <F name="linkUrl" title="İzleme / fragman linki (boşsa fragman araması açılır)" value={values.linkUrl} />
      <input type="hidden" name="tmdb" defaultValue={m.tmdb ?? ""} />
    </>
  );
}
