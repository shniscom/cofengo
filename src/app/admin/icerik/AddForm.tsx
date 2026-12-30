/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef, useState, useTransition } from "react";
import Fields, { type Values } from "./Fields";
import { addContentAction, filmDetailsAction, searchFilmsAction } from "./actions";
import { QUOTE_SUGGESTIONS } from "@/lib/quotes";
import type { FilmSearchResult } from "@/lib/film";
import type { ContentKind } from "@/lib/content";
import { card, ghost, input, primary } from "@/components/admin/ui";

export default function AddForm({ kind }: { kind: ContentKind }) {
  // Degerler degisince "version" artar ve alanlar yeni degerlerle yeniden kurulur.
  const [form, setForm] = useState<{ version: number; values: Values }>({ version: 0, values: {} });
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FilmSearchResult[]>([]);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const fill = (values: Values) => setForm((f) => ({ version: f.version + 1, values }));

  const [searching, setSearching] = useState(false);
  // Yalnizca en son yazilan sorgunun yaniti gosterilir.
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const type = (value: string) => {
    setQuery(value);
    setMessage("");
    clearTimeout(timer.current);
    const ticket = ++latest.current;
    if (value.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    timer.current = setTimeout(async () => {
      const response = await searchFilmsAction(value).catch(() => ({ results: [], error: "Arama yapılamadı." }));
      if (ticket !== latest.current) return;
      setSearching(false);
      setResults(response.results);
      setMessage(response.error ?? (response.results.length ? "" : "Sonuç bulunamadı."));
    }, 450);
  };

  const select = (id: number) =>
    start(async () => {
      const response = await filmDetailsAction(id);
      if (!response.film) return setMessage(response.error ?? "");
      fill({ title: response.film.title, body: response.film.overview, meta: response.film.meta });
      latest.current++;
      setResults([]);
      setMessage("Bilgiler dolduruldu, kontrol edip sıraya ekleyin.");
    });

  return (
    <section className={card}>
      <h2 className="font-display text-lg font-bold">Sıraya Yeni Ekle</h2>

      {kind === "quote" && (
        <select
          className={input}
          value=""
          onChange={(e) => {
            const q = QUOTE_SUGGESTIONS[Number(e.target.value)];
            if (q) fill({ title: q.text, author: q.author });
          }}
        >
          <option value="">💡 Hazır sözlerden seç…</option>
          {QUOTE_SUGGESTIONS.map((q, i) => (
            <option key={q.text} value={i}>{q.text} — {q.author}</option>
          ))}
        </select>
      )}

      {kind === "film" && (
        <div>
          <input
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder="Film adını yazmaya başlayın, listeden seçin"
            aria-label="Film ara"
            autoComplete="off"
            className={input}
          />
          {searching && <p className="mt-2 text-sm text-espresso-light">Aranıyor…</p>}
          {message && <p role="status" className="mt-2 text-sm font-medium text-caramel-dark">{message}</p>}
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <button key={r.id} type="button" onClick={() => select(r.id)} className={`${ghost} flex items-center gap-3 text-left`}>
                {r.poster && <img src={r.poster} alt="" className="h-16 w-11 rounded object-cover" />}
                <span>
                  <b className="block">{r.title} {r.year && `(${r.year})`}</b>
                  {r.originalTitle && <span className="block text-espresso-light">{r.originalTitle}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        key={form.version}
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          start(async () => {
            const result = await addContentAction(data);
            if (result.error) return setMessage(result.error);
            fill({});
            type("");
            setMessage("Sıraya eklendi ✓");
          });
        }}
      >
        <input type="hidden" name="kind" value={kind} />
        <Fields kind={kind} values={form.values} />
        <button type="submit" disabled={pending} className={primary}>Sıraya Ekle</button>
      </form>
      {kind !== "film" && message && <p role="status" className="mt-2 text-sm font-medium text-caramel-dark">{message}</p>}
    </section>
  );
}
