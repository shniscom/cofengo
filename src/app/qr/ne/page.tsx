import Stage from "@/components/qr/Stage";
import Picker from "@/components/qr/Picker";
import { readDeviceId } from "@/lib/device";
import { pickPool, todaysPick, type PickKind } from "@/lib/games";
import { logPageView } from "@/lib/analytics";

export default async function PickPage() {
  logPageView("/qr/ne");
  const deviceId = await readDeviceId();
  const side = (kind: PickKind, title: string, icon: "food" | "drink") => ({
    kind,
    title,
    icon,
    names: pickPool(kind).map((i) => i.name),
    initial: deviceId ? todaysPick(deviceId, kind) : null,
  });

  return (
    <Stage title="Ne Yesem Ne İçsem?" eyebrow="kararsız mı kaldın?">
      <Picker sides={[side("food", "Ne Yesem?", "food"), side("drink", "Ne İçsem?", "drink")]} />
    </Stage>
  );
}
