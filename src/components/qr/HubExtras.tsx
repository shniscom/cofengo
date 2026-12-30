"use client";

import { BellRingingIcon, FacebookLogoIcon, GoogleLogoIcon, InstagramLogoIcon, TiktokLogoIcon, WhatsappLogoIcon, WifiHighIcon } from "@phosphor-icons/react/dist/ssr";
import { useState, useTransition } from "react";
import { callWaiterAction } from "@/app/qr/actions";
import { readTable, saveTable } from "./table";
import Sheet from "./Sheet";
import IconBadge from "@/components/ui/IconBadge";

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
    { label: "Instagram", icon: InstagramLogoIcon, tone: "berry" as const, href: p.instagram },
    { label: "Facebook", icon: FacebookLogoIcon, tone: "sea" as const, href: p.facebook },
    { label: "TikTok", icon: TiktokLogoIcon, tone: "coffee" as const, href: p.tiktok },
    { label: "Google'da Puanla", icon: GoogleLogoIcon, tone: "sun" as const, href: p.googleReviewUrl },
    { label: "WhatsApp", icon: WhatsappLogoIcon, tone: "leaf" as const, href: p.whatsapp ? `https://wa.me/${p.whatsapp.replace(/\D/g, "")}` : "" },
  ].filter((l) => /^https?:\/\//.test(l.href));

  const chip = "flex w-18 flex-col items-center gap-1.5 text-center text-[11px] font-semibold leading-tight active:scale-95 transition-transform";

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
          <BellRingingIcon size={20} weight="fill" className="mr-2 inline align-[-4px]" />
          Garson Çağır
        </button>
      )}
      <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-cream/50">Bizi takip edin</p>
      <div className="mt-4 flex flex-wrap justify-center gap-x-2 gap-y-4">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={chip}>
            <IconBadge icon={l.icon} tone={l.tone} size={50} />
            {l.label}
          </a>
        ))}
        {p.wifiName && (
          <button type="button" className={chip} onClick={() => setSheet("wifi")}>
            <IconBadge icon={WifiHighIcon} tone="plum" size={50} /> Wi-Fi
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
