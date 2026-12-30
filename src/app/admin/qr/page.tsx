import AdminShell from "@/components/admin/AdminShell";
import QrStudio from "./QrStudio";
import { getConfig } from "@/lib/config";
import { getSettings } from "@/lib/data";

export default async function QrAdminPage() {
  const config = getConfig();
  const base = (process.env.APP_URL || "https://cofengo.shnai.cloud").replace(/\/+$/, "");

  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold print:hidden">QR Baskı</h1>
      <p className="mt-1 text-sm text-espresso-light print:hidden">
        Bu QR hiç değişmez. İçeriği panelden değiştirdiğinizde aynı baskı yeni hali gösterir.
      </p>
      <QrStudio
        url={`${base}/qr`}
        brand={getSettings().siteName}
        title={config.posterTitle}
        note={config.posterNote}
        tableCount={Number(config.tableCount)}
      />
    </AdminShell>
  );
}
