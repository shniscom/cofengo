import Link from "next/link";
import Stage from "@/components/qr/Stage";
import Intro from "@/components/qr/Intro";
import HubExtras from "@/components/qr/HubExtras";
import { getCurrent, periodTitle, type ContentKind } from "@/lib/content";
import { getConfig } from "@/lib/config";
import { getSettings, getEvents } from "@/lib/data";
import { socialUrl } from "@/lib/social";
import { hourNow, today } from "@/lib/time";
import { logPageView } from "@/lib/analytics";
import { BookOpenTextIcon, CalendarDotsIcon, CaretRightIcon, FilmSlateIcon, GiftIcon, PlayIcon, QuotesIcon, ShuffleIcon, StampIcon } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import IconBadge, { type Tone } from "@/components/ui/IconBadge";
import Scene from "@/components/ui/Scene";
import { getGalleryImages } from "@/lib/data";

function greeting() {
  const h = hourNow();
  if (h >= 5 && h < 12) return "Günaydın";
  if (h >= 12 && h < 18) return "İyi günler";
  return "İyi akşamlar";
}

type Card = { href: string; icon: Icon; title: string; text: string; tone: Tone; wide?: boolean };

export default function HubPage() {
  logPageView("/qr");
  const config = getConfig();
  const settings = getSettings();

  const content = (kind: ContentKind, noun: string, icon: Icon, tone: Tone): Card | null => {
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
    { href: "/qr/menu", icon: BookOpenTextIcon, title: "Menü", text: config.orderEnabled === "1" ? "Lezzetlerimizi keşfedin, masadan sipariş verin" : "Lezzetlerimizi keşfedin", tone: "coffee", wide: true },
    config.giftEnabled === "1" ? { href: "/qr/hediye", icon: GiftIcon, title: "Hediye Kutusu", text: "Siparişinize özel sürpriz", tone: "berry", wide: true } : null,
    { href: "/qr/ne", icon: ShuffleIcon, title: "Ne Yesem Ne İçsem?", text: "Kararı şansa bırak", tone: "leaf", wide: true },
    content("video", "Videosu", PlayIcon, "sea"),
    content("quote", "Sözü", QuotesIcon, "plum"),
    content("film", "Film Önerisi", FilmSlateIcon, "clay"),
    config.stampEnabled === "1" ? { href: "/qr/damga", icon: StampIcon, title: "Damga Kartım", text: "Biriktir, hediyeni al", tone: "sun" } : null,
    hasEvents ? { href: "/qr/etkinlikler", icon: CalendarDotsIcon, title: "Etkinlikler", text: "Yaklaşanları gör", tone: "leaf" } : null,
  ].filter(Boolean) as Card[];

  // Tek kalan kucuk kart yarim satirda yalniz durmasin.
  const small = cards.filter((c) => !c.wide);
  if (small.length % 2 === 1) small[small.length - 1].wide = true;

  return (
    <>
      <Intro />
      <Stage>
        <Scene photo={getGalleryImages()[0]?.imageUrl} className="-mx-5 -mt-5 px-5 pb-28 pt-12 text-center">
          <p className="rise font-script text-3xl text-[#ffdcae]">{greeting()}</p>
          <h1 className="rise font-display mt-1 text-5xl font-bold" style={{ animationDelay: "0.1s" }}>
            {settings.siteName}
          </h1>
          <p className="rise mt-2 text-sm opacity-90" style={{ animationDelay: "0.2s" }}>
            Bugün sizin için neler hazırladık?
          </p>
        </Scene>

        <nav className="relative z-10 -mt-6 grid grid-cols-2 gap-3">
          {cards.map((card, i) => (
            <Link
              key={card.href}
              href={card.href}
              className={`glass rise rounded-[1.75rem] p-4 transition-transform active:scale-[0.97] ${
                card.wide ? "col-span-2 flex items-center gap-4" : "flex min-h-36 flex-col items-center text-center"
              }`}
              style={{ animationDelay: `${0.25 + i * 0.08}s` }}
            >
              <IconBadge icon={card.icon} tone={card.tone} />
              <span className={`min-w-0 ${card.wide ? "flex-1" : "mt-2"}`}>
                <span className="font-display block text-lg font-bold leading-tight">{card.title}</span>
                <span className="mt-1 line-clamp-2 block text-xs text-cream/65">{card.text}</span>
              </span>
              {card.wide && <CaretRightIcon size={18} weight="bold" className="flex-none text-gold" />}
            </Link>
          ))}
        </nav>

        <HubExtras
          instagram={socialUrl(settings.instagram)}
          facebook={socialUrl(settings.facebook)}
          tiktok={socialUrl(config.tiktok)}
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
