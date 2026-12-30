import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import ServiceBoard from "./ServiceBoard";
import PushToggle from "./PushToggle";
import { getBoardAction } from "./actions";
import { publicPushKey } from "@/lib/push";

export const metadata: Metadata = {
  title: "Servis",
  manifest: "/servis.webmanifest",
  icons: { apple: "/servis-icon/192" },
  appleWebApp: { capable: true, title: "Servis" },
};

export default async function ServicePage() {
  const board = await getBoardAction();
  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold">Servis & Kodlar</h1>
      <p className="mt-1 text-sm text-espresso-light">Kasada açık tutun; liste 5 saniyede bir yenilenir.</p>
      <div className="mt-4">
        <PushToggle publicKey={publicPushKey()} />
      </div>
      <ServiceBoard initial={board} />
    </AdminShell>
  );
}
