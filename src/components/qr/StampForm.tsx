"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { claimStampsAction } from "@/app/qr/actions";
import CodeInput from "./CodeInput";

export default function StampForm() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div className="mt-6 text-center">
      <p className="mb-2 text-sm text-cream/70">Sipariş kodunuzu girin, damganızı alın</p>
      <CodeInput value={code} onChange={setCode} />
      <button
        type="button"
        disabled={code.length !== 4 || pending}
        onClick={() =>
          start(async () => {
            const result = await claimStampsAction(code);
            setMessage(result);
            if (result.ok) {
              setCode("");
              router.refresh();
            }
          })
        }
        className="mt-4 w-full rounded-2xl bg-gold py-3.5 font-bold text-night disabled:opacity-50"
      >
        Damga Al
      </button>
      {message && <p className={`pop mt-3 font-semibold ${message.ok ? "text-gold" : "text-[#b3372b]"}`}>{message.message}</p>}
    </div>
  );
}
