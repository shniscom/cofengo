"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BellRingingIcon } from "@phosphor-icons/react/dist/ssr";
import { callWaiterAction } from "@/app/qr/actions";
import { TableSelect } from "./HubExtras";
import { readTable, saveTable } from "./table";
import Sheet from "./Sheet";

export type CodeHelpProps = { waiterEnabled: boolean; orderEnabled: boolean; tableCount: number };

// Kodun nereden alinacagini anlatir; garson cagirma aciksa baristayi masaya cagirir.
export default function CodeHelp({ waiterEnabled, orderEnabled, tableCount, last }: CodeHelpProps & { last: string }) {
  const [open, setOpen] = useState(false);
  const [table, setTable] = useState("");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  const steps = [
    orderEnabled ? "Siparişinizi menüden ya da baristaya verin." : "Siparişinizi verin.",
    "Baristanız size 4 haneli sipariş kodunu versin.",
    last,
  ];

  const call = () => {
    saveTable(table);
    start(async () => setMessage((await callWaiterAction(Number(table), "Sipariş kodu")).message));
  };

  return (
    <div className="glass mb-5 rounded-3xl p-5 text-left">
      <p className="font-display text-lg font-bold">Kodu nasıl alırım?</p>
      <ol className="mt-3 space-y-2">
        {steps.map((step, i) => (
          <li key={step} className="flex items-start gap-3 text-sm">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold text-xs font-bold text-night">{i + 1}</span>
            <span className="pt-0.5 text-cream/80">{step}</span>
          </li>
        ))}
      </ol>
      {waiterEnabled && (
        <button
          type="button"
          onClick={() => {
            setTable(readTable());
            setMessage("");
            setOpen(true);
          }}
          className="mt-4 w-full rounded-2xl border-2 border-gold py-3 font-bold text-gold active:scale-[0.98]"
        >
          <BellRingingIcon size={20} weight="fill" className="mr-2 inline align-[-4px]" />
          Baristayı Çağır
        </button>
      )}
      {orderEnabled && (
        <Link href="/qr/menu" className="mt-3 block text-center text-sm font-semibold text-gold underline">
          Menüden sipariş ver
        </Link>
      )}

      {open && (
        <Sheet title="Baristayı Çağır" onClose={() => setOpen(false)}>
          <TableSelect value={table} onChange={setTable} count={tableCount} />
          <button
            type="button"
            disabled={!table || pending}
            onClick={call}
            className="mt-4 w-full rounded-xl bg-espresso py-3.5 font-bold text-cream disabled:opacity-40"
          >
            {pending ? "Gönderiliyor…" : "Masama Çağır"}
          </button>
          {message && <p className="pop mt-3 text-center text-sm font-semibold text-sage">{message}</p>}
        </Sheet>
      )}
    </div>
  );
}
