"use client";

import { useEffect, useState } from "react";
import { subscribePushAction, testPushAction, unsubscribePushAction } from "./actions";
import { card, ghost, primary } from "@/components/admin/ui";

function toBytes(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

type State = "loading" | "unsupported" | "ios-install" | "off" | "on";

export default function PushToggle({ publicKey }: { publicKey: string }) {
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const installed = window.matchMedia("(display-mode: standalone)").matches;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return setState(ios && !installed ? "ios-install" : "unsupported");
      }
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
        const sub = await registration.pushManager.getSubscription();
        if (!sub || Notification.permission !== "granted") return setState("off");
        // Sifre degisikliginden sonra cihaz kaydini tazele.
        await subscribePushAction(JSON.parse(JSON.stringify(sub)));
        setState("on");
      } catch {
        setState("unsupported");
      }
    })();
  }, []);

  const subscription = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch {
      setMessage("İşlem yapılamadı, sayfayı yenileyip tekrar deneyin.");
    }
    setBusy(false);
  };

  const enable = () =>
    run(async () => {
      if ((await Notification.requestPermission()) !== "granted") {
        return setMessage("Bildirim izni verilmedi. Tarayıcı ayarlarından bu site için bildirime izin verin.");
      }
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toBytes(publicKey),
      });
      if (!(await subscribePushAction(JSON.parse(JSON.stringify(sub))))) {
        return setMessage("Bu tarayıcının bildirim servisi desteklenmiyor.");
      }
      setState("on");
      setMessage("Açıldı. “Deneme gönder” ile kontrol edin.");
    });

  const disable = () =>
    run(async () => {
      const sub = await subscription();
      if (sub) {
        await unsubscribePushAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
    });

  const test = (delayed: boolean) =>
    run(async () => {
      const sub = await subscription();
      const sent = sub ? await testPushAction(sub.endpoint, delayed) : false;
      if (!sent) return setMessage("Gönderilemedi. Bildirimi kapatıp yeniden açın.");
      setMessage(
        delayed
          ? "15 saniye içinde gelecek. Şimdi uygulamayı kapatıp ekranı kilitleyin."
          : "Deneme gönderildi, telefonun bildirim çubuğuna bakın."
      );
    });

  if (state === "loading") return null;

  return (
    <section className={card}>
      <h2 className="font-display text-lg font-bold">Telefon Bildirimi</h2>
      <p className="text-sm text-espresso-light">
        Ekran kapalıyken de garson çağrısı ve sipariş haberi gelir. Her cihazda bir kez açılır.
      </p>
      {(state === "on" || state === "off") && (
        <p className={`mt-2 text-sm font-bold ${state === "on" ? "text-sage" : "text-red-600"}`}>
          {state === "on" ? "✓ Bu cihazda AÇIK" : "✗ Bu cihazda KAPALI: aşağıdaki düğmeye basın"}
        </p>
      )}
      {state === "unsupported" && <p className="mt-2 text-sm">Bu tarayıcı bildirimi desteklemiyor. Chrome ile deneyin.</p>}
      {state === "ios-install" && (
        <p className="mt-2 text-sm">
          iPhone’da önce Safari’de <b>Paylaş → Ana Ekrana Ekle</b> deyin, sonra ana ekrandaki <b>Servis</b> simgesinden
          giriş yapıp bildirimi açın.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {state === "off" && <button type="button" disabled={busy} className={primary} onClick={enable}>🔔 Telefon bildirimini aç</button>}
        {state === "on" && (
          <>
            <button type="button" disabled={busy} className={primary} onClick={() => test(false)}>Deneme gönder</button>
            <button type="button" disabled={busy} className={ghost} onClick={() => test(true)}>15 sn sonra dene</button>
            <button type="button" disabled={busy} className={ghost} onClick={disable}>Bildirimi kapat</button>
          </>
        )}
      </div>
      {message && <p role="status" className="mt-2 text-sm font-medium text-caramel-dark">{message}</p>}
    </section>
  );
}
