import { PlayIcon } from "@phosphor-icons/react/dist/ssr";
/* eslint-disable @next/next/no-img-element */
import Stage, { Empty } from "@/components/qr/Stage";
import NextInfo from "@/components/qr/NextInfo";
import { getCurrent, periodTitle } from "@/lib/content";
import { logPageView } from "@/lib/analytics";

export default function FilmPage() {
  logPageView("/qr/film");
  const { item, next, changesOn, periodDays } = getCurrent("film");
  const meta = item?.meta ?? {};

  return (
    <Stage title={`${periodTitle(periodDays)} Filmi`} eyebrow="bu akşam ne izlesek?">
      {!item ? (
        <Empty text="Yakında burada bir film önerisi olacak." />
      ) : (
        <article className="glass rise mt-7 overflow-hidden rounded-3xl p-5 text-center" style={{ animationDelay: "0.15s" }}>
          {meta.poster && (
            <img src={meta.poster} alt={item.title} className="pop mx-auto w-48 rounded-2xl shadow-2xl" style={{ animationDelay: "0.3s" }} />
          )}
          <h2 className="font-display mt-4 text-2xl font-bold">{item.title}</h2>
          <p className="mt-1 text-sm text-cream/60">{[meta.year, meta.runtime, meta.genres].filter(Boolean).join(" · ")}</p>
          <div className="mt-3 flex justify-center gap-2 text-sm font-bold">
            {meta.imdb && <span className="rounded-full bg-[#f5c518] px-3 py-1 text-[#1d120c]">IMDb {meta.imdb}</span>}
            {!meta.imdb && meta.tmdb && <span className="rounded-full bg-gold px-3 py-1 text-night">TMDB {meta.tmdb}</span>}
          </div>
          {item.body && <p className="mt-4 text-left text-sm leading-relaxed text-cream/80">{item.body}</p>}
          {meta.director && <p className="mt-4 text-left text-sm"><b className="text-gold">Yönetmen:</b> {meta.director}</p>}
          {meta.cast && <p className="mt-1 text-left text-sm"><b className="text-gold">Oyuncular:</b> {meta.cast}</p>}
          <a
            href={item.linkUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.title} ${meta.year ?? ""} fragman`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 block rounded-xl bg-gold py-3 font-bold text-night"
          >
            <PlayIcon size={16} weight="fill" className="mr-2 inline align-[-2px]" />
            {item.linkUrl ? "Filme Git" : "Fragmanı İzle"}
          </a>
          {meta.poster?.includes("tmdb.org") && (
            <p className="mt-3 text-[10px] text-cream/35">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          )}
        </article>
      )}
      <NextInfo changesOn={changesOn} hasNext={!!next} />
    </Stage>
  );
}
