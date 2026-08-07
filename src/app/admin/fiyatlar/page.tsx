import AdminShell from "@/components/admin/AdminShell";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { getMenuWithItems } from "@/lib/data";
import { bulkUpdatePricesAction, applyBulkPercentAction } from "./actions";

export default async function AdminPricesPage() {
  const categories = getMenuWithItems();
  const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-espresso">Toplu Fiyat Güncelle</h1>
        <a
          href="/admin/menu"
          className="rounded-lg border border-cardline px-3 py-1.5 text-xs font-medium text-espresso hover:bg-cream-dark"
        >
          ← Menü Yönetimine Dön
        </a>
      </div>

      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Yüzdesel Toplu Zam / İndirim
        </h2>
        <p className="mt-1 text-sm text-espresso-light">
          Menüdeki TÜM {totalItems} ürünün fiyatını girdiğin yüzde kadar artırır (veya eksi
          değer girerek indirir). Bu işlem geri alınamaz.
        </p>
        <form action={applyBulkPercentAction} className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <input
              name="percent"
              type="number"
              step="0.1"
              required
              placeholder="Örn. 10"
              className="w-28 rounded-lg border border-cardline bg-cream px-3 py-2 text-sm text-espresso"
            />
            <span className="text-sm text-espresso-light">%</span>
          </div>
          <ConfirmButton
            confirmMessage="Tüm ürünlerin fiyatı girdiğin yüzdeye göre değişecek. Emin misin?"
            className="rounded-lg bg-espresso px-4 py-2 text-sm font-semibold text-cream hover:bg-espresso-light"
          >
            Tüm Fiyatlara Uygula
          </ConfirmButton>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Fiyatları Tek Tek Düzenle
        </h2>
        <p className="mt-1 text-sm text-espresso-light">
          Aşağıda değiştirdiğin fiyatlar, en alttaki tek butonla toplu kaydedilir.
        </p>

        {totalItems === 0 ? (
          <p className="mt-4 text-sm text-espresso-light">Henüz ürün eklenmedi.</p>
        ) : (
          <form action={bulkUpdatePricesAction} className="mt-4 space-y-8">
            {categories.map(
              (category) =>
                category.items.length > 0 && (
                  <div key={category.id}>
                    <h3 className="font-display border-b border-cardline pb-2 text-base font-bold text-espresso">
                      {category.name}
                    </h3>
                    <div className="mt-3 space-y-2">
                      {category.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-cardline/70 px-3 py-2"
                        >
                          <span className="min-w-0 truncate text-sm text-espresso">
                            {item.name}
                            {!item.isAvailable && (
                              <span className="ml-2 text-xs text-espresso-light">(Tükendi)</span>
                            )}
                          </span>
                          <div className="flex flex-none items-center gap-1.5">
                            <input
                              name={`price_${item.id}`}
                              type="number"
                              step="0.01"
                              min="0"
                              defaultValue={item.price}
                              className="w-24 rounded-lg border border-cardline bg-cream px-2 py-1.5 text-right text-sm text-espresso"
                            />
                            <span className="text-sm text-espresso-light">₺</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
            )}

            <button
              type="submit"
              className="sticky bottom-4 w-full rounded-lg bg-espresso px-4 py-3 text-sm font-semibold text-cream shadow-lg hover:bg-espresso-light"
            >
              Tüm Fiyatları Kaydet
            </button>
          </form>
        )}
      </section>
    </AdminShell>
  );
}
