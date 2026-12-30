"use client";

import { ShareNetworkIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";

export default function ShareButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setDone(true);
      }
    } catch {}
  };
  return (
    <button type="button" onClick={share} className="glass mx-auto mt-6 block rounded-full px-6 py-3 text-sm font-semibold">
      <ShareNetworkIcon size={16} weight="bold" className="mr-2 inline align-[-2px]" />
      {done ? "Kopyalandı" : "Paylaş"}
    </button>
  );
}
