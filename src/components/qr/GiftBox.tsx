"use client";

import { CoffeeIcon, GiftIcon, MusicNotesIcon, SparkleIcon, TagIcon, TicketIcon, TrophyIcon } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { drawGiftAction } from "@/app/qr/actions";
import type { Win } from "@/lib/games";
import Confetti from "./Confetti";
import IconBadge from "@/components/ui/IconBadge";
import CodeInput from "./CodeInput";
import CodeHelp, { type CodeHelpProps } from "./CodeHelp";

export type TierInfo = Record<string, { label: string; emoji: string }>;

export function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("tr-TR"));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return <span className="font-mono">{now}</span>;
}

const TIER_ICONS: Record<string, Icon> = { buyuk: TrophyIcon, indirim: TagIcon, ikram: CoffeeIcon, eglence: MusicNotesIcon, kupon: TicketIcon };

export default function GiftBox({
  initialWin,
  requireCode,
  tiers,
  help,
}: {
  initialWin: Win | null;
  requireCode: boolean;
  tiers: TierInfo;
  help: CodeHelpProps;
}) {
  const [win, setWin] = useState<Win | null>(initialWin);
  const [phase, setPhase] = useState<"idle" | "shaking" | "open" | "done">(initialWin ? "done" : "idle");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [fresh, setFresh] = useState(false);

  const open = async () => {
    if (phase !== "idle") return;
    if (requireCode && code.length !== 4) return setError("Önce siparişinizle verilen 4 haneli kodu girin.");
    setError("");
    setPhase("shaking");
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    try {
      const [result] = await Promise.all([drawGiftAction(code), wait(1700)]);
      if (!result.ok) {
        setError(result.error);
        setPhase("idle");
        return;
      }
      navigator.vibrate?.([60, 40, 120]);
      setWin(result.win);
      setPhase("open");
      await wait(750);
      setFresh(true);
      setPhase("done");
    } catch {
      setError("Bağlantı sorunu oluştu, tekrar deneyin.");
      setPhase("idle");
    }
  };

  if (phase === "done" && win) {
    const tier = tiers[win.tier] ?? { label: "Hediye" };
    return (
      <div className="mt-8 text-center">
        {fresh && <Confetti power={win.tier === "buyuk" ? 2 : 1} />}
        <div className="relative">
          <span className="rays" />
          <div className="glass pop relative rounded-3xl px-6 py-9">
            <IconBadge icon={TIER_ICONS[win.tier] ?? GiftIcon} tone="sun" size={88} className="float mx-auto" />
            <p className="font-script mt-3 text-2xl text-gold">{tier.label}</p>
            <h2 className="font-display mt-1 text-3xl font-bold">{win.name}</h2>
            {win.description && <p className="mt-2 text-cream/75">{win.description}</p>}
            <div className="mt-5 rounded-2xl border-2 border-dashed border-gold/60 p-3">
              {win.redeemedAt ? (
                <p className="font-bold text-cream/60">Bu hediye kullanıldı</p>
              ) : (
                <>
                  <p className="text-xs text-cream/60">Personele bu ekranı gösterin</p>
                  <p className="font-mono text-3xl font-bold tracking-[0.3em] text-gold">{win.ref}</p>
                  <p className="text-xs text-cream/50"><Clock /></p>
                </>
              )}
            </div>
          </div>
        </div>
        <p className="mt-6 text-sm text-cream/60">
          Bugünkü size özel hediyeniz bu. Yeni bir hediye için başka bir gün tekrar deneyin.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 text-center">
      <p className="rise mx-auto w-fit rounded-full bg-gold/15 px-4 py-2 text-sm font-bold text-gold">Günde 1 hediye hakkınız vardır</p>
      <div className="relative mx-auto w-fit py-10">
        <span className="rays" />
        <button
          type="button"
          onClick={open}
          aria-label="Hediye kutusunu aç"
          className={`gift-box relative block ${phase === "shaking" ? "gift-shake" : phase === "open" ? "gift-open" : "gift-idle"}`}
        >
          <span className="bow" />
          <span className="lid" />
          <span className="body" />
        </button>
        {phase === "open" && <SparkleIcon size={64} weight="fill" className="pop absolute inset-x-0 top-10 mx-auto text-[#e0a23a]" />}
      </div>
      {requireCode && (
        <>
          <CodeHelp {...help} last="Kodu aşağıya yazıp kutunuzu açın." />
          <p className="mb-2 text-sm text-cream/70">Sipariş kodunuz</p>
          <CodeInput value={code} onChange={setCode} />
        </>
      )}
      <button type="button" onClick={open} disabled={phase !== "idle"} className="mt-5 w-full rounded-2xl bg-gold py-4 text-lg font-bold text-night active:scale-[0.98] disabled:opacity-60">
        {phase === "idle" ? "Kutuyu Aç" : "Açılıyor…"}
      </button>
      {error && <p role="alert" className="pop mt-3 text-sm font-semibold text-[#b3372b]">{error}</p>}
    </div>
  );
}
