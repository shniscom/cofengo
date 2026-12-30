"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createCodeAction, getBoardAction, serviceAction, type Board } from "./actions";
import { card, danger, ghost, primary } from "@/components/admin/ui";

const time = (iso: string) => new Date(iso).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

// Bip sesi tercihi cihazda saklanir; sayfa yeniden acildiginda korunur.
const SOUND_KEY = "cf-servis-ses";
const soundListeners = new Set<() => void>();
const soundStore = {
  subscribe(listener: () => void) {
    soundListeners.add(listener);
    return () => void soundListeners.delete(listener);
  },
  get: () => localStorage.getItem(SOUND_KEY) === "1",
  set(on: boolean) {
    localStorage.setItem(SOUND_KEY, on ? "1" : "0");
    soundListeners.forEach((l) => l());
  },
};

// "Ding-dong" servis zili, iki kez tekrarlanir.
function playOrderSound(ctx: AudioContext) {
  const notes: [number, number][] = [[1319, 0], [1047, 0.35], [1319, 1.2], [1047, 1.55]];
  for (const [frequency, delay] of notes) {
    const start = ctx.currentTime + delay;
    // Temel ton ve ust ton birlikte: telefon hoparlorunde daha gur duyulur.
    for (const [ratio, volume] of [[1, 0.7], [2, 0.3]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = frequency * ratio;
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.7);
    }
  }
}

export default function ServiceBoard({ initial }: { initial: Board }) {
  const [board, setBoard] = useState(initial);
  const [code, setCode] = useState("");
  const [drinks, setDrinks] = useState(1);
  const sound = useSyncExternalStore(soundStore.subscribe, soundStore.get, () => false);
  const [offline, setOffline] = useState(false);
  const [pending, start] = useTransition();
  const audio = useRef<AudioContext | null>(null);
  const seen = useRef(new Set([...initial.calls, ...initial.orders].map((x) => x.id)));

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        setBoard(await getBoardAction());
        setOffline(false);
      } catch {
        setOffline(true);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Tarayici sesi ancak bir dokunustan sonra calar; tercih acik ise ilk dokunusta hazirlanir.
  useEffect(() => {
    if (!sound) return;
    const unlock = () => {
      audio.current ??= new AudioContext();
      audio.current.resume();
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, [sound]);

  useEffect(() => {
    const fresh = [...board.calls, ...board.orders].filter((x) => !seen.current.has(x.id));
    fresh.forEach((x) => seen.current.add(x.id));
    const ctx = audio.current;
    if (!fresh.length || !sound || !ctx) return;
    playOrderSound(ctx);
  }, [board, sound]);

  const run = (...args: Parameters<typeof serviceAction>) => start(async () => setBoard(await serviceAction(...args)));
  const row = "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cardline p-3";
  const empty = (text: string) => <p className="mt-2 text-sm text-espresso-light">{text}</p>;

  return (
    <div className="mt-4 space-y-4">
      {offline && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600">Bağlantı koptu, liste güncellenmiyor.</p>}
      <button
        type="button"
        className={ghost}
        onClick={() => {
          audio.current ??= new AudioContext();
          const ctx = audio.current;
          ctx.resume().then(() => !sound && playOrderSound(ctx));
          soundStore.set(!sound);
        }}
      >
        {sound ? "🔊 Ekran açıkken bip sesi: açık" : "🔇 Ekran açıkken bip sesi: kapalı"}
      </button>

      <section className={`${card} text-center`}>
        <h2 className="font-display text-lg font-bold">Sipariş Kodu Ver</h2>
        <p className="text-sm text-espresso-light">Müşteri bu kodla hediye kutusunu açar ve damgasını alır.</p>
        <div className="mt-3 flex items-center justify-center gap-3">
          <span className="text-sm">İçecek (damga) sayısı</span>
          <button type="button" className={ghost} onClick={() => setDrinks(Math.max(0, drinks - 1))}>−</button>
          <b className="w-6 text-lg">{drinks}</b>
          <button type="button" className={ghost} onClick={() => setDrinks(Math.min(20, drinks + 1))}>+</button>
        </div>
        <button
          type="button"
          disabled={pending}
          className={`${primary} mt-3 w-full max-w-xs py-4 text-base`}
          onClick={() =>
            start(async () => {
              const result = await createCodeAction(drinks);
              setCode(result.code);
              setBoard(result.board);
              setDrinks(1);
            })
          }
        >
          Yeni Kod Üret
        </button>
        {code && <p className="mt-3 font-mono text-5xl font-bold tracking-[0.3em] text-espresso">{code}</p>}
        {board.codes.length > 0 && (
          <details className="mt-3 text-left text-sm">
            <summary className="cursor-pointer text-caramel-dark">Bugünün kodları ({board.codes.length})</summary>
            <ul className="mt-2 space-y-1">
              {board.codes.map((c) => (
                <li key={c.id} className="font-mono">
                  {c.code} · {c.stamps} damga · hediye {c.giftUsed ? "✓" : "—"} · damga {c.stampUsed ? "✓" : "—"}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className={card}>
        <h2 className="font-display text-lg font-bold">Garson Çağrıları ({board.calls.length})</h2>
        {!board.calls.length && empty("Bekleyen çağrı yok.")}
        <div className="mt-2 space-y-2">
          {board.calls.map((c) => (
            <div key={c.id} className={`${row} bg-caramel/10`}>
              <p className="font-bold">Masa {c.tableNo} · {c.reason} <span className="font-normal text-espresso-light">{time(c.createdAt)}</span></p>
              <button className={primary} onClick={() => run("call", c.id)}>İlgilenildi</button>
            </div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-display text-lg font-bold">Siparişler ({board.orders.length})</h2>
        {!board.orders.length && empty("Açık sipariş yok.")}
        <div className="mt-2 space-y-2">
          {board.orders.map((o) => (
            <div key={o.id} className={`${row} ${o.status === "new" ? "bg-caramel/10" : ""}`}>
              <div>
                <p className="font-bold">Masa {o.tableNo} · {o.total.toFixed(0)} ₺ <span className="font-normal text-espresso-light">{time(o.createdAt)}</span></p>
                <p className="text-sm">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}</p>
                {o.note && <p className="text-sm italic text-espresso-light">Not: {o.note}</p>}
              </div>
              <div className="flex gap-1">
                {o.status === "new" ? (
                  <button className={primary} onClick={() => run("order", o.id, "preparing")}>Onayla</button>
                ) : (
                  <button className={primary} onClick={() => run("order", o.id, "done")}>Teslim edildi</button>
                )}
                <button className={danger} onClick={() => window.confirm("Sipariş iptal edilsin mi?") && run("order", o.id, "cancelled")}>İptal</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-display text-lg font-bold">Kazanılan Hediyeler</h2>
        <p className="text-sm text-espresso-light">Müşterinin ekranındaki 4 karakterli kodu eşleştirip “Kullanıldı” deyin.</p>
        {!board.wins.length && !board.rewards.length && empty("Henüz hediye kazanan yok.")}
        <div className="mt-2 space-y-2">
          {board.rewards.map((r) => (
            <div key={r.id} className={row}>
              <p><b className="font-mono">{r.ref}</b> · ⭐ Damga ödülü: {r.name}</p>
              <button className={primary} onClick={() => run("reward", r.id)}>Kullanıldı</button>
            </div>
          ))}
          {board.wins.map((w) => (
            <div key={w.id} className={`${row} ${w.redeemedAt ? "opacity-50" : ""}`}>
              <p><b className="font-mono">{w.ref}</b> · {w.name} <span className="text-xs text-espresso-light">{time(w.createdAt)}</span></p>
              {w.redeemedAt ? <span className="text-sm">✓ Kullanıldı</span> : <button className={primary} onClick={() => run("win", w.id)}>Kullanıldı</button>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
