import type { Metadata } from "next";
import Scene from "@/components/ui/Scene";
import CategoryRail from "@/components/ui/CategoryRail";
import { getGalleryImages, getMenuWithItems, getLikeCounts, getApprovedCommentsByItem } from "@/lib/data";
import ImageOrPlaceholder from "@/components/site/ImageOrPlaceholder";
import ItemSocial from "@/components/site/ItemSocial";
import { logPageView } from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Menü | Cofengo",
  description: "Cofengo'nun güncel menüsü: sıcak ve soğuk içecekler, tatlılar ve daha fazlası.",
};

function formatPrice(price: number) {
  return `${price.toFixed(0)} ₺`;
}

export default async function MenuPage() {
  logPageView("/menu");
  const categories = getMenuWithItems();
  const likeCounts = getLikeCounts();
  const commentsByItem = getApprovedCommentsByItem();

  return (
    <div>
      <Scene photo={getGalleryImages()[0]?.imageUrl} className="px-6 pb-28 pt-16 text-center">
        <p className="font-script text-3xl text-[#ffdcae]">afiyet olsun</p>
        <h1 className="font-display text-5xl font-bold">Menümüz</h1>
        <p className="mt-3 opacity-90">Taze malzemelerle, özenle hazırladığımız lezzetlerimiz.</p>
      </Scene>
      <div className="mx-auto max-w-4xl px-6 pb-16">
      {categories.length === 0 && (
        <p className="mt-12 text-center text-espresso-light">
          Menü henüz eklenmedi. Admin panelinden kategori ve ürün ekleyebilirsiniz.
        </p>
      )}

      {categories.length > 1 && (
        <div className="sticky top-16 z-30 -mx-6 bg-cream/95 backdrop-blur">
          <CategoryRail categories={categories} />
        </div>
      )}

      <div className="mt-8 space-y-12">
        {categories.map((category) => (
          <section key={category.id} id={`kategori-${category.id}`} className="scroll-mt-44">
            <h2 className="font-display text-2xl font-bold text-espresso">{category.name}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {category.items.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-3xl border border-cardline bg-white/70 p-3 shadow-[0_14px_30px_-20px_rgba(90,52,28,0.5)]">
                  <div className="relative h-28 w-28 flex-none overflow-hidden rounded-2xl">
                    <ImageOrPlaceholder src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-espresso">
                        {item.name}
                        {!item.isAvailable && (
                          <span className="ml-2 rounded-full bg-espresso/10 px-2 py-0.5 text-xs font-medium text-espresso-light">
                            Tükendi
                          </span>
                        )}
                      </h3>
                      <span className="whitespace-nowrap rounded-full bg-cream-dark px-2.5 py-0.5 text-sm font-bold text-caramel-dark">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    {item.description && <p className="mt-1 text-sm text-espresso-light">{item.description}</p>}
                    {item.allergens && <p className="mt-1 text-xs italic text-espresso-light/80">Alerjen: {item.allergens}</p>}
                    <ItemSocial itemId={item.id} initialLikeCount={likeCounts[item.id] ?? 0} comments={commentsByItem[item.id] ?? []} />
                  </div>
                </div>
              ))}
              {category.items.length === 0 && <p className="text-sm text-espresso-light">Bu kategoride henüz ürün yok.</p>}
            </div>
          </section>
        ))}
      </div>
      </div>
    </div>
  );
}
