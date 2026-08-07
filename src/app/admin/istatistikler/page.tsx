import AdminShell from "@/components/admin/AdminShell";
import { getVisitStats } from "@/lib/analytics";
import { getSiteStats, getTopLikedItems, getPendingCommentCount } from "@/lib/data";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayLabel(dateKey: string) {
  const d = new Date(`${dateKey}T00:00:00`);
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-cardline bg-cream p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-espresso-light">{label}</p>
      <p className="font-display mt-1 text-3xl font-bold text-espresso">{value}</p>
    </div>
  );
}

export default async function AdminStatsPage() {
  const visits = getVisitStats();
  const site = getSiteStats();
  const topLiked = getTopLikedItems(5);
  const pendingComments = getPendingCommentCount();

  const maxDaily = Math.max(1, ...visits.dailySeries.map((d) => d.count));

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-espresso">İstatistikler</h1>
        {pendingComments > 0 && (
          <a
            href="/admin/yorumlar"
            className="rounded-lg border border-caramel bg-caramel/10 px-3 py-1.5 text-xs font-semibold text-caramel-dark hover:bg-caramel/20"
          >
            {pendingComments} yorum onay bekliyor →
          </a>
        )}
      </div>

      {/* Ziyaret sayilari */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Bugün" value={visits.today} />
        <StatCard label="Son 7 Gün" value={visits.last7Days} />
        <StatCard label="Son 30 Gün" value={visits.last30Days} />
        <StatCard label="Tüm Zamanlar" value={visits.allTime} />
      </div>

      {/* Gunluk grafik */}
      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Son 14 Gün
        </h2>
        <div className="mt-4 flex h-32 items-end gap-1.5">
          {visits.dailySeries.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-caramel/70"
                style={{ height: `${Math.max(4, (d.count / maxDaily) * 100)}%` }}
                title={`${formatDayLabel(d.date)}: ${d.count} ziyaret`}
              />
              <span className="text-[10px] text-espresso-light">{formatDayLabel(d.date)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* En cok ziyaret edilen sayfalar */}
        <section className="rounded-2xl border border-cardline bg-cream p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
            En Çok Ziyaret Edilen Sayfalar
          </h2>
          {visits.topPaths.length === 0 ? (
            <p className="mt-3 text-sm text-espresso-light">Henüz veri yok.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {visits.topPaths.map((p) => (
                <li key={p.path} className="flex items-center justify-between text-sm">
                  <span className="text-espresso">{p.path === "/" ? "Ana Sayfa" : p.path}</span>
                  <span className="font-semibold text-caramel-dark">{p.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Ulkeler */}
        <section className="rounded-2xl border border-cardline bg-cream p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
            Ziyaretçilerin Bölgesi
          </h2>
          {visits.topCountries.length === 0 ? (
            <p className="mt-3 text-sm text-espresso-light">Henüz veri yok.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {visits.topCountries.map((c) => (
                <li key={c.country} className="flex items-center justify-between text-sm">
                  <span className="text-espresso">{c.country}</span>
                  <span className="font-semibold text-caramel-dark">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Genel site istatistikleri */}
      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Menü Özeti
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-espresso-light">Kategori</p>
            <p className="text-xl font-bold text-espresso">{site.totalCategories}</p>
          </div>
          <div>
            <p className="text-xs text-espresso-light">Ürün</p>
            <p className="text-xl font-bold text-espresso">{site.totalItems}</p>
          </div>
          <div>
            <p className="text-xs text-espresso-light">Etkinlik</p>
            <p className="text-xl font-bold text-espresso">{site.totalEvents}</p>
          </div>
          <div>
            <p className="text-xs text-espresso-light">Galeri Fotoğrafı</p>
            <p className="text-xl font-bold text-espresso">{site.totalGalleryImages}</p>
          </div>
        </div>

        <div className="mt-5 border-t border-cardline pt-4">
          <p className="text-sm text-espresso">
            Genel ortalama fiyat:{" "}
            <span className="font-semibold text-caramel-dark">
              {site.averagePrice.toFixed(0)} ₺
            </span>
          </p>
          {site.perCategory.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {site.perCategory.map((c) => (
                <li key={c.name} className="flex items-center justify-between text-sm">
                  <span className="text-espresso-light">
                    {c.name} ({c.count} ürün)
                  </span>
                  <span className="font-semibold text-caramel-dark">
                    {c.count > 0 ? `${c.average.toFixed(0)} ₺` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* En begenilen urunler */}
      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          En Beğenilen Ürünler
        </h2>
        {topLiked.length === 0 ? (
          <p className="mt-3 text-sm text-espresso-light">Henüz beğeni yok.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {topLiked.map((item) => (
              <li key={item.itemId} className="flex items-center justify-between text-sm">
                <span className="text-espresso">{item.name}</span>
                <span className="font-semibold text-caramel-dark">♥ {item.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Son ziyaretler */}
      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Son Ziyaretler
        </h2>
        <p className="mt-1 text-xs text-espresso-light">
          IP adresleri kişisel veridir; bu bilgiyi yalnızca kötüye kullanım/güvenlik amacıyla
          kullanmanı ve gereksiz yere paylaşmamanı öneririz.
        </p>
        {visits.recentVisits.length === 0 ? (
          <p className="mt-3 text-sm text-espresso-light">Henüz ziyaret kaydı yok.</p>
        ) : (
          <div className="mt-3 max-h-96 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-espresso-light">
                  <th className="pb-2 pr-3">Sayfa</th>
                  <th className="pb-2 pr-3">Bölge</th>
                  <th className="pb-2 pr-3">IP</th>
                  <th className="pb-2">Zaman</th>
                </tr>
              </thead>
              <tbody>
                {visits.recentVisits.map((v) => (
                  <tr key={v.id} className="border-t border-cardline/70">
                    <td className="py-1.5 pr-3 text-espresso">
                      {v.path === "/" ? "Ana Sayfa" : v.path}
                    </td>
                    <td className="py-1.5 pr-3 text-espresso-light">
                      {[v.city, v.region, v.country].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="py-1.5 pr-3 text-espresso-light">{v.ip ?? "—"}</td>
                    <td className="py-1.5 text-espresso-light">{formatDate(v.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
