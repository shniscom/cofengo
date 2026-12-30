import Stage, { Empty } from "@/components/qr/Stage";
import NextInfo from "@/components/qr/NextInfo";
import ShareButton from "@/components/qr/ShareButton";
import { getCurrent, periodTitle } from "@/lib/content";
import { logPageView } from "@/lib/analytics";

export default function QuotePage() {
  logPageView("/qr/soz");
  const { item, next, changesOn, periodDays } = getCurrent("quote");

  return (
    <Stage title={`${periodTitle(periodDays)} Sözü`} eyebrow="bir yudum ilham">
      {!item ? (
        <Empty text="Yakında burada güzel bir söz olacak." />
      ) : (
        <>
          <figure className="glass rise mt-8 rounded-3xl px-6 py-10 text-center" style={{ animationDelay: "0.15s" }}>
            <span className="font-display block text-7xl leading-none text-gold">“</span>
            <blockquote className="font-display text-2xl font-semibold leading-relaxed">
              {item.title.split(" ").map((word, i) => (
                <span key={i} className="rise inline-block whitespace-pre" style={{ animationDelay: `${0.35 + i * 0.09}s` }}>
                  {word}{" "}
                </span>
              ))}
            </blockquote>
            {item.author && <figcaption className="font-script mt-5 text-2xl text-gold">— {item.author}</figcaption>}
          </figure>
          <ShareButton text={`“${item.title}” — ${item.author ?? ""} | Cofengo`} />
        </>
      )}
      <NextInfo changesOn={changesOn} hasNext={!!next} />
    </Stage>
  );
}
