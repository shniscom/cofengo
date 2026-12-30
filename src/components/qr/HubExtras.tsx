"use client";

import { useState, useTransition } from "react";
import { callWaiterAction } from "@/app/qr/actions";
import { readTable, saveTable } from "./table";
import Sheet from "./Sheet";

type Props = {
  instagram: string;
  facebook: string;
  tiktok: string;
  googleReviewUrl: string;
  wifiName: string;
  wifiPassword: string;
  whatsapp: string;
  waiterEnabled: boolean;
  tableCount: number;
};

export default function HubExtras(p: Props) {
  const [sheet, setSheet] = useState<"wifi" | "waiter" | null>(null);
  const [table, setTable] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const links = [
    { label: "Instagram", icon: "📸", href: p.instagram },
    { label: "Facebook", icon: "👍", href: p.facebook },
    { label: "TikTok", icon: "🎵", href: p.tiktok },
    { label: "Google'da Puanla", icon: "⭐", href: p.googleReviewUrl },
    { label: "WhatsApp", icon: "💬", href: p.whatsapp ? `https://wa.me/${p.whatsapp.replace(/\D/g, "")}` : "" },
  ].filter((l) => /^https?:\/\//.test(l.href));

  const chip = "glass flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold active:scale-95 transition-transform";

  const call = (reason: string) => {
    saveTable(table);
    start(async () => setMessage((await callWaiterAction(Number(table), reason)).message));
  };

  return (
    <section className="rise mt-8" style={{ animationDelay: "0.7s" }}>
      {p.waiterEnabled && (
        <button
          type="button"
          onClick={() => {
            setTable(readTable());
            setMessage("");
            setSheet("waiter");
          }}
          className="mb-5 w-full rounded-2xl bg-gold py-3.5 font-bold text-night active:scale-[0.98]"
        >
          🔔 Garson Çağır
        </button>
      )}
      <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-cream/50">Bizi takip edin</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={chip}>
            <span>{l.icon}</span>
            {l.label}
          </a>
        ))}
        {p.wifiName && (
          <button type="button" className={chip} onClick={() => setSheet("wifi")}>
            <span>📶</span> Wi-Fi
          </button>
        )}
      </div>

      {sheet === "wifi" && (
        <Sheet title="Wi-Fi Bağlantısı" onClose={() => setSheet(null)}>
          <p className="text-sm text-espresso-light">Ağ adı</p>
          <p className="text-lg font-bold">{p.wifiName}</p>
          <p className="mt-3 text-sm text-espresso-light">Şifre</p>
          <p className="font-mono text-2xl font-bold">{p.wifiPassword || "Şifresiz"}</p>
          {p.wifiPassword && (
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(p.wifiPassword).then(() => setCopied(true))}
              className="mt-4 w-full rounded-xl bg-espresso py-3 font-semibold text-cream"
            >
              {copied ? "Kopyalandı ✓" : "Şifreyi Kopyala"}
            </button>
          )}
        </Sheet>
      )}

      {sheet === "waiter" && (
        <Sheet title="Garson Çağır" onClose={() => setSheet(null)}>
          <TableSelect value={table} onChange={setTable} count={p.tableCount} />
          <div className="mt-4 grid grid-cols-3 gap-2">
            {["Garson", "Hesap", "Su"].map((reason) => (
              <button
                key={reason}
                type="button"
                disabled={!table || pending}
                onClick={() => call(reason)}
                className="rounded-xl bg-espresso py-3 font-semibold text-cream disabled:opacity-40"
              >
                {reason}
              </button>
            ))}
          </div>
          {message && <p className="pop mt-3 text-center text-sm font-semibold text-sage">{message}</p>}
        </Sheet>
      )}
    </section>
  );
}

export function TableSelect({
  value,
  onChange,
  count,
}: {
  value: string;
  onChange: (v: string) => void;
  count: number;
}) {
  return (
    <label className="block text-sm font-semibold">
      Masa numaranız
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-cardline bg-white px-3 py-3 text-base"
      >
        <option value="">Seçin…</option>
        {Array.from({ length: count }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            Masa {i + 1}
          </option>
        ))}
      </select>
    </label>
  );
}
