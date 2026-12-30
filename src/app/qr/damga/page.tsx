import Stage, { Empty } from "@/components/qr/Stage";
import StampForm from "@/components/qr/StampForm";
import { getConfig } from "@/lib/config";
import { readDeviceId } from "@/lib/device";
import { getStampCard, openRewards } from "@/lib/games";
import { logPageView } from "@/lib/analytics";
import { CoffeeIcon, ConfettiIcon, GiftIcon } from "@phosphor-icons/react/dist/ssr";
import IconBadge from "@/components/ui/IconBadge";

export default async function StampPage() {
  logPageView("/qr/damga");
  const config = getConfig();
  const deviceId = await readDeviceId();
  const stamps = deviceId ? getStampCard(deviceId) : 0;
  const rewards = deviceId ? openRewards(deviceId) : [];
  const goal = Math.max(2, Number(config.stampGoal) || 10);

  if (config.stampEnabled !== "1") {
    return (
      <Stage title="Damga Kartım">
        <Empty text="Damga kartı şu an kapalı." />
      </Stage>
    );
  }

  return (
    <Stage title="Damga Kartım" eyebrow="biriktirdikçe kazan">
      {rewards.map((r) => (
        <div key={r.id} className="pop mt-6 rounded-3xl border-2 border-dashed border-gold p-5 text-center">
          <IconBadge icon={ConfettiIcon} tone="sun" className="mx-auto mb-2" />
          <p className="font-display text-xl font-bold">{r.name}</p>
          <p className="mt-2 text-xs text-cream/60">Personele bu kodu gösterin</p>
          <p className="font-mono text-3xl font-bold tracking-[0.3em] text-gold">{r.ref}</p>
        </div>
      ))}
      <div className="glass rise mt-7 rounded-3xl p-6" style={{ animationDelay: "0.15s" }}>
        <p className="text-center font-display text-lg font-bold">
          {stamps} / {goal} damga
        </p>
        <div className="mt-4 grid grid-cols-5 gap-3">
          {Array.from({ length: goal }, (_, i) => (
            <span
              key={i}
              className={`pop flex aspect-square items-center justify-center rounded-full text-xl ${
                i < stamps ? "bg-gold text-night" : "border-2 border-dashed border-cream/25 text-cream/30"
              }`}
              style={{ animationDelay: `${0.2 + i * 0.05}s` }}
            >
              {i < stamps ? <CoffeeIcon size={22} weight="fill" /> : i === goal - 1 ? <GiftIcon size={22} weight="fill" /> : i + 1}
            </span>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-cream/70">
          Kart dolunca: <b className="text-gold">{config.stampReward}</b>
        </p>
      </div>
      <StampForm help={{ waiterEnabled: config.waiterEnabled === "1", orderEnabled: config.orderEnabled === "1", tableCount: Number(config.tableCount) }} />
      <p className="mt-4 text-center text-xs text-cream/60">Her kod damga için bir kez kullanılır. Aynı kod hediye kutusunda da geçerlidir.</p>
      <p className="mt-5 text-center text-xs text-cream/40">
        Kartınız bu telefonun tarayıcısında saklanır; tarayıcı verilerini silerseniz sıfırlanır.
      </p>
    </Stage>
  );
}
