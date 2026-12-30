/* eslint-disable @next/next/no-img-element */
import Stage, { Empty } from "@/components/qr/Stage";
import { getEvents } from "@/lib/data";
import { formatDay, today } from "@/lib/time";
import { logPageView } from "@/lib/analytics";

export default function QrEventsPage() {
  logPageView("/qr/etkinlikler");
  const events = getEvents({ onlyPublished: true }).filter((e) => e.eventDate.slice(0, 10) >= today());

  return (
    <Stage title="Etkinlikler" eyebrow="kaçırmayın">
      {events.length === 0 && <Empty text="Şu anda planlanan bir etkinlik yok." />}
      <div className="mt-7 space-y-4">
        {events.map((e, i) => (
          <article key={e.id} className="glass rise overflow-hidden rounded-3xl" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
            {e.imageUrl && <img src={e.imageUrl} alt={e.title} className="max-h-72 w-full object-cover" />}
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-gold">{formatDay(e.eventDate.slice(0, 10))}</p>
              <h2 className="font-display mt-1 text-xl font-bold">{e.title}</h2>
              {e.description && <p className="mt-2 text-sm text-cream/75">{e.description}</p>}
            </div>
          </article>
        ))}
      </div>
    </Stage>
  );
}
