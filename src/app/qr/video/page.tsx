import { PlayIcon } from "@phosphor-icons/react/dist/ssr";
import Stage, { Empty } from "@/components/qr/Stage";
import NextInfo from "@/components/qr/NextInfo";
import { getCurrent, periodTitle } from "@/lib/content";
import { youtubeId } from "@/lib/youtube";
import { logPageView } from "@/lib/analytics";

export default function VideoPage() {
  logPageView("/qr/video");
  const { item, next, changesOn, periodDays } = getCurrent("video");
  const id = item?.linkUrl ? youtubeId(item.linkUrl) : null;

  return (
    <Stage title={`${periodTitle(periodDays)} Videosu`} eyebrow="keyifli seyirler">
      {!item ? (
        <Empty text="Yakında burada bir video olacak." />
      ) : (
        <article className="glass rise mt-7 overflow-hidden rounded-3xl" style={{ animationDelay: "0.15s" }}>
          {id && (
            <iframe
              title={item.title}
              src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`}
              className="aspect-video w-full bg-black"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          <div className="p-5 text-center">
            <h2 className="font-display text-xl font-bold">{item.title}</h2>
            {item.body && <p className="mt-2 whitespace-pre-wrap text-sm text-cream/75">{item.body}</p>}
            {item.linkUrl && (
              <a href={item.linkUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-xl bg-gold py-3 font-bold text-night">
                <PlayIcon size={16} weight="fill" className="mr-2 inline align-[-2px]" />
                Videoyu Aç
              </a>
            )}
          </div>
        </article>
      )}
      <NextInfo changesOn={changesOn} hasNext={!!next} />
    </Stage>
  );
}
