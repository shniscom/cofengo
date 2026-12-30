import AdminShell from "@/components/admin/AdminShell";
import ServiceBoard from "./ServiceBoard";
import { getBoardAction } from "./actions";

export default async function ServicePage() {
  const board = await getBoardAction();
  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold">Servis & Kodlar</h1>
      <p className="mt-1 text-sm text-espresso-light">Kasada açık tutun; liste 5 saniyede bir yenilenir.</p>
      <ServiceBoard initial={board} />
    </AdminShell>
  );
}
