import Link from "next/link";
import ImageOrPlaceholder from "@/components/site/ImageOrPlaceholder";
import ItemSocial from "@/components/site/ItemSocial";
import { AddButton, OrderProvider } from "@/components/qr/OrderCart";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import Scene from "@/components/ui/Scene";
import CategoryRail from "@/components/ui/CategoryRail";
import { getGalleryImages, getMenuWithItems, getLikeCounts, getApprovedCommentsByItem } from "@/lib/data";
import { getConfig } from "@/lib/config";
import { logPageView } from "@/lib/analytics";

export default function QrMenuPage() {
  logPageView("/qr/menu");
  const categories = getMenuWithItems();
  const likes = getLikeCounts();
  const comments = getApprovedCommentsByItem();
  const config = getConfig();
  const ordering = config.orderEnabled === "1";

  const content = (
    <main className="flex-1 pb-28">
      <Scene photo={getGalleryImages()[0]?.imageUrl} className="px-4 pb-20 pt-4">
        <div className="mx-auto max-w-2xl">
          <Link href="/qr" className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-espresso shadow">
            <ArrowLeftIcon size={16} weight="bold" /> Kartlar
          </Link>
          <p className="font-script mt-4 text-center text-2xl text-[#ffdcae]">afiyet olsun</p>
          <h1 className="font-display text-center text-4xl font-bold">Menü</h1>
        </div>
      </Scene>
      <div className="sticky top-0 z-30 bg-cream/95 backdrop-blur">
        <div className="mx-auto max-w-2xl">
          <CategoryRail categories={categories} />
        </div>
      </div>
      <div className="mx-auto max-w-2xl space-y-10 px-4 pt-5">
        {categories.map((c) => (
          <section key={c.id} id={`kategori-${c.id}`} className="scroll-mt-32">
            <h2 className="font-display text-2xl font-bold">{c.name}</h2>
            <div className="mt-4 space-y-3">
              {c.items.map((item) => (
                <div key={item.id} id={`urun-${item.id}`} className="menu-item flex scroll-mt-40 gap-4 rounded-3xl border border-cardline bg-white/80 p-3 shadow-[0_14px_30px_-20px_rgba(90,52,28,0.5)]">
                  <div className="relative h-24 w-24 flex-none overflow-hidden rounded-2xl">
                    <ImageOrPlaceholder src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">
                        {item.name}
                        {!item.isAvailable && <span className="ml-2 rounded-full bg-espresso/10 px-2 py-0.5 text-xs">Tükendi</span>}
                      </h3>
                      <span className="whitespace-nowrap rounded-full bg-cream-dark px-2.5 py-0.5 text-sm font-bold text-caramel-dark">{item.price.toFixed(0)} ₺</span>
                    </div>
                    {item.description && <p className="mt-1 text-sm text-espresso-light">{item.description}</p>}
                    {item.allergens && <p className="mt-1 text-xs italic text-espresso-light/80">Alerjen: {item.allergens}</p>}
                    {ordering && item.isAvailable && (
                      <div className="mt-2 flex justify-end">
                        <AddButton item={{ id: item.id, name: item.name, price: item.price }} />
                      </div>
                    )}
                    <ItemSocial itemId={item.id} initialLikeCount={likes[item.id] ?? 0} comments={comments[item.id] ?? []} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );

  return ordering ? <OrderProvider tableCount={Number(config.tableCount)}>{content}</OrderProvider> : content;
}
