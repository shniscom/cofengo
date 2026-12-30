import Stage, { Empty } from "@/components/qr/Stage";
import GiftBox from "@/components/qr/GiftBox";
import { getConfig } from "@/lib/config";
import { readDeviceId } from "@/lib/device";
import { GIFT_TIERS, listGifts, savedCoupons, todaysWin } from "@/lib/games";
import { formatDay } from "@/lib/time";
import { logPageView } from "@/lib/analytics";

export default async function GiftPage() {
  logPageView("/qr/hediye");
  const config = getConfig();
  const deviceId = await readDeviceId();
  const win = deviceId ? todaysWin(deviceId) : null;
  const coupons = deviceId ? savedCoupons(deviceId) : [];
  const available = config.giftEnabled === "1" && listGifts().some((g) => g.isActive);

  return (
    <Stage title="Hediye Kutusu" eyebrow="siparişinize özel">
      {!win && !available ? (
        <Empty text="Hediye kutusu şu an hazırlanıyor." />
      ) : (
        <GiftBox initialWin={win} requireCode={config.giftRequireCode === "1"} tiers={GIFT_TIERS} help={{ waiterEnabled: config.waiterEnabled === "1", orderEnabled: config.orderEnabled === "1", tableCount: Number(config.tableCount) }} />
      )}
      {coupons.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-lg font-bold">Kuponlarınız</h2>
          {coupons.map((c) => (
            <div key={c.id} className="glass mt-3 flex items-center justify-between rounded-2xl p-4">
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-xs text-cream/60">Son gün: {formatDay(c.expiresOn)}</p>
              </div>
              <span className="font-mono text-xl font-bold text-gold">{c.ref}</span>
            </div>
          ))}
        </section>
      )}
    </Stage>
  );
}
