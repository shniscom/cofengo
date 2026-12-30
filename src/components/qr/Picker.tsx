/* eslint-disable @next/next/no-img-element */
"use client";

import { CakeIcon, CoffeeIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { pickAction } from "@/app/qr/actions";
import type { PickItem, PickKind } from "@/lib/games";
import Confetti from "./Confetti";
import IconBadge from "@/components/ui/IconBadge";

const GLYPHS = { food: { icon: CakeIcon, tone: "berry" }, drink: { icon: CoffeeIcon, tone: "coffee" } } as const;

type Side = { kind: PickKind; title: string; icon: "food" | "drink"; names: string[]; initial: PickItem | null };

export default function Picker({ sides }: { sides: Side[] }) {
  const [active, setActive] = useState<PickKind | null>(null);
  const [results, setResults] = useState<Partial<Record<PickKind, PickItem>>>(() =>
    Object.fromEntries(sides.filter((s) => s.initial).map((s) => [s.kind, s.initial!]))
  );
  const [reel, setReel] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [error, setError] = useState("");

  const side = sides.find((s) => s.kind === active);
  const result = active ? results[active] : undefined;

  const choose = async (next: Side) => {
    if (spinning) return;
    setActive(next.kind);
    setError("");
    setCelebrate(false);
    if (results[next.kind]) return;
    setSpinning(true);
    const request = pickAction(next.kind).catch(() => null);
    // Slot makinesi: giderek yavaslayan isim akisi.
    for (let delay = 60, i = 0; delay < 330; delay *= 1.11, i++) {
      setReel(next.names[(i + Math.floor(Math.random() * 3)) % next.names.length] ?? "…");
      await new Promise((r) => setTimeout(r, delay));
    }
    const item = await request;
    setSpinning(false);
    if (!item) return setError("Şu an öneri yapamıyoruz.");
    navigator.vibrate?.(100);
    setResults((r) => ({ ...r, [next.kind]: item }));
    setCelebrate(true);
  };

  return (
    <div className="mt-7">
      <div className="grid grid-cols-2 gap-3">
        {sides.map((s, i) => (
          <button
            key={s.kind}
            type="button"
            onClick={() => choose(s)}
            className={`glass rise rounded-3xl px-3 py-7 transition-transform active:scale-95 ${active === s.kind ? "ring-2 ring-gold" : ""}`}
            style={{ animationDelay: `${0.15 + i * 0.1}s` }}
          >
            <IconBadge icon={GLYPHS[s.icon].icon} tone={GLYPHS[s.icon].tone} size={72} className="float mx-auto" />
            <span className="font-display mt-3 block text-lg font-bold">{s.title}</span>
          </button>
        ))}
      </div>

      {celebrate && <Confetti power={0.6} />}
      {spinning && (
        <div className="glass mt-6 overflow-hidden rounded-3xl p-8 text-center" aria-live="polite">
          {side && <IconBadge icon={GLYPHS[side.icon].icon} tone={GLYPHS[side.icon].tone} className="mx-auto" />}
          <p key={reel} className="rise font-display mt-3 min-h-16 text-2xl font-bold" style={{ animationDuration: "0.12s" }}>{reel}</p>
        </div>
      )}
      {!spinning && result && (
        <div key={result.id} className="pop mt-6">
          {/* Tam sayfa gecisi: urun vurgusu (:target) icin gerekli. */}
          <a href={`/qr/menu#urun-${result.id}`} className="glass block overflow-hidden rounded-3xl text-center">
            {result.imageUrl && <img src={result.imageUrl} alt={result.name} className="h-56 w-full object-cover" />}
            <span className="block p-5">
              <span className="font-script block text-2xl text-gold">bugünkü şansınız</span>
              <span className="font-display mt-1 block text-3xl font-bold">{result.name}</span>
              <span className="mt-1 block text-lg text-gold">{result.price.toFixed(0)} ₺</span>
              <span className="mt-4 block rounded-xl bg-gold py-3 font-bold text-night">Menüde Gör</span>
            </span>
          </a>
          <p className="mt-4 text-center text-sm text-cream/55">Kader böyle dedi! Yeni öneri için başka bir gün gelin</p>
        </div>
      )}
      {error && <p className="mt-4 text-center text-sm text-[#b3372b]">{error}</p>}
    </div>
  );
}
