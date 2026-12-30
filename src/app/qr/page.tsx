import Link from "next/link";
import Stage from "@/components/qr/Stage";
import Intro from "@/components/qr/Intro";
import HubExtras from "@/components/qr/HubExtras";
import { getCurrent, periodTitle, type ContentKind } from "@/lib/content";
import { getConfig } from "@/lib/config";
import { getSettings, getEvents } from "@/lib/data";
import { hourNow, today } from "@/lib/time";
import { logPageView } from "@/lib/analytics";

function greeting() {
  const h = hourNow();
  if (h >= 5 && h < 12) return "Günaydın";
  if (h >= 12 && h < 18) return "İyi günler";
  return "İyi akşamlar";
}

type Card = { href: string; icon: string; title: string; text: string; tone: string; wide?: boolean };

export default function HubPage() {
  logPageView("/qr");
  const config = getConfig();
  const settings = getSettings();

  const content = (kind: ContentKind, noun: string, icon: string, tone: string): Card | null => {
    const current = getCurrent(kind);
    if (!current.item) return null;
    const href = { video: "/qr/video", quote: "/qr/soz", film: "/qr/film" }[kind];
    return {
      href,
      icon,
      tone,
      title: `${periodTitle(current.periodDays)} ${noun}`,
      text: kind === "quote" ? "Güne iyi gelecek" : current.item.title,
    };
  };

  const hasEvents = getEvents({ onlyPublished: true }).some((e) => e.eventDate.slice(0, 10) >= today());

  const cards = [
    { href: "/qr/menu", icon: "📖", title: "Menü", text: config.orderEnabled === "1" ? "Lezzetlerimizi keşfedin, masadan sipariş verin" : "Lezzetlerimizi keşfedin", tone: "#c1854a", wide: true },
    config.giftEnabled === "1" ? { href: "/qr/hediye", icon: "🎁", title: "Hediye Kutusu", text: "Siparişinize özel sürpriz", tone: "#d9534f", wide: true } : null,
    { href: "/qr/ne", icon: "🎲", title: "Ne Yesem Ne İçsem?", text: "Kararı şansa bırak", tone: "#7a8f5a", wide: true },
    content("video", "Videosu", "🎬", "#5b7db1"),
    content("quote", "Sözü", "✨", "#9a6fb0"),
    content("film", "Film Önerisi", "🍿", "#c96f4a"),
    config.stampEnabled === "1" ? { href: "/qr/damga", icon: "⭐", title: "Damga Kartım", text: "Biriktir, hediyeni al", tone: "#d4a23a" } : null,
    hasEvents ? { href: "/qr/etkinlikler", icon: "📅", title: "Etkinlikler", text: "Yaklaşanları gör", tone: "#4f9a94" } : null,
  ].filter(Boolean) as Card[];

  // Tek kalan kucuk kart yarim satirda yalniz durmasin.
  const small = cards.filter((c) => !c.wide);
  if (small.length % 2 === 1) small[small.length - 1].wide = true;

  return (
    <>
      <Intro />
      <Stage>
        <header className="pt-6 text-center">
          <p className="rise font-script text-3xl text-gold">{greeting()}</p>
          <h1 className="rise shimmer-text font-display mt-1 text-5xl font-bold" style={{ animationDelay: "0.1s" }}>
            {settings.siteName}
          </h1>
          <p className="rise mt-2 text-sm text-cream/70" style={{ animationDelay: "0.2s" }}>
            Bugün sizin için neler hazırladık?
          </p>
        </header>

        <nav className="mt-7 grid grid-cols-2 gap-3">
          {cards.map((card, i) => (
            <Link
              key={card.href}
              href={card.href}
              className={`glass rise group relative overflow-hidden rounded-3xl p-4 transition-transform active:scale-[0.97] ${
                card.wide ? "col-span-2 flex items-center gap-4" : "flex min-h-36 flex-col justify-between"
              }`}
              style={{ animationDelay: `${0.25 + i * 0.08}s` }}
            >
              <span className="absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-45 blur-2xl" style={{ background: card.tone }} />
              <span className="float relative flex h-14 w-14 flex-none items-center justify-center rounded-2xl text-3xl" style={{ background: `${card.tone}55`, animationDelay: `${-i * 0.6}s` }}>
                {card.icon}
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="font-display mt-2 block text-lg font-bold leading-tight">{card.title}</span>
                <span className="mt-1 line-clamp-2 block text-xs text-cream/65">{card.text}</span>
              </span>
              {card.wide && <span className="relative text-xl text-gold">›</span>}
            </Link>
          ))}
        </nav>

        <HubExtras
          instagram={settings.instagram}
          facebook={settings.facebook}
          tiktok={config.tiktok}
          googleReviewUrl={config.googleReviewUrl}
          wifiName={config.wifiName}
          wifiPassword={config.wifiPassword}
          whatsapp={settings.whatsapp}
          waiterEnabled={config.waiterEnabled === "1"}
          tableCount={Number(config.tableCount)}
        />
        <p className="mt-8 text-center text-xs text-cream/40">
          <Link href="/">Web sitemizi ziyaret edin →</Link>
        </p>
      </Stage>
    </>
  );
}
