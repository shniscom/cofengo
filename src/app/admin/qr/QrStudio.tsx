/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { drawPoster, SIZES, THEMES, type SizeKey, type ThemeKey } from "./poster";
import { savePosterTextAction } from "./actions";
import { card, ghost, input, label, primary } from "@/components/admin/ui";

export default function QrStudio(props: { url: string; brand: string; title: string; note: string; tableCount: number }) {
  const [title, setTitle] = useState(props.title);
  const [note, setNote] = useState(props.note);
  const [size, setSize] = useState<SizeKey>("a6");
  const [theme, setTheme] = useState<ThemeKey>("night");
  const [image, setImage] = useState("");
  const [sheets, setSheets] = useState<string[]>([]);

  const options = { url: props.url, brand: props.brand, title, note, size, theme };

  useEffect(() => {
    let alive = true;
    drawPoster({ url: props.url, brand: props.brand, title, note, size, theme }).then((data) => alive && setImage(data));
    return () => {
      alive = false;
    };
  }, [props.url, props.brand, title, note, size, theme]);

  const print = async (perTable: boolean) => {
    const list = perTable
      ? await Promise.all(
          Array.from({ length: props.tableCount }, (_, i) =>
            drawPoster({ ...options, url: `${props.url}?masa=${i + 1}`, table: i + 1 })
          )
        )
      : [image];
    savePosterTextAction(title, note);
    setSheets(list);
    // Gorseller cizilsin diye bir sonraki karede yazdir.
    setTimeout(() => window.print(), 400);
  };

  const { w, h } = SIZES[size];

  return (
    <>
      <style>{`@media print { @page { size: ${w}mm ${h}mm; margin: 0; } body { background: #fff; } }`}</style>
      <div className="mt-4 grid gap-4 lg:grid-cols-2 print:hidden">
        <section className={`${card} space-y-3`}>
          <label className={label}>Üst yazı<input value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} className={input} /></label>
          <label className={label}>Alt yazı<input value={note} maxLength={90} onChange={(e) => setNote(e.target.value)} className={input} /></label>
          <label className={label}>
            Boyut
            <select value={size} onChange={(e) => setSize(e.target.value as SizeKey)} className={input}>
              {Object.entries(SIZES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <label className={label}>
            Renk
            <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeKey)} className={input}>
              {Object.entries(THEMES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <p className="rounded-lg bg-cream-dark p-3 text-xs">
            QR’ın gittiği sabit adres: <b className="break-all">{props.url}</b>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={!image} onClick={() => print(false)}>🖨️ Yazdır / PDF</button>
            <a href={image || undefined} download={`cofengo-qr-${size}-${theme}.png`} onClick={() => savePosterTextAction(title, note)} className={ghost}>
              ⬇ PNG indir (baskıcı için)
            </a>
            <button type="button" className={ghost} onClick={() => print(true)}>Her masaya ayrı ({props.tableCount} adet)</button>
          </div>
          <p className="text-xs text-espresso-light">
            “Her masaya ayrı” seçeneği masa numarasını da taşır; garson çağırma ve siparişte masa otomatik seçilir.
          </p>
        </section>
        <section className={`${card} flex items-center justify-center`}>
          {image ? <img src={image} alt="QR baskı önizlemesi" className="max-h-[75vh] w-auto max-w-full rounded-lg shadow-xl" /> : <p>Hazırlanıyor…</p>}
        </section>
      </div>
      <div className="hidden print:block">
        {sheets.map((src, i) => (
          <img key={i} src={src} alt="" style={{ width: `${w}mm`, height: `${h - 0.5}mm`, display: "block", breakAfter: i < sheets.length - 1 ? "page" : "auto", printColorAdjust: "exact" }} />
        ))}
      </div>
    </>
  );
}
