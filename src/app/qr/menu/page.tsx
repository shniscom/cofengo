import Link from "next/link";
import ImageOrPlaceholder from "@/components/site/ImageOrPlaceholder";
import ItemSocial from "@/components/site/ItemSocial";
import { AddButton, OrderProvider } from "@/components/qr/OrderCart";
import { getMenuWithItems, getLikeCounts, getApprovedCommentsByItem } from "@/lib/data";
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
      <div className="sticky top-0 z-30 border-b border-cardline bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link href="/qr" className="rounded-full border border-cardline px-4 py-1.5 text-sm font-semibold">← Kartlar</Link>
          <h1 className="font-display text-xl font-bold">Menü</h1>
        </div>
        <nav aria-label="Kategoriler" className="mx-auto flex max-w-2xl gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {categories.map((c) => (
            <a key={c.id} href={`#kategori-${c.id}`} className="flex-none rounded-full border border-cardline bg-white/60 px-4 py-1.5 text-sm font-medium">
              {c.name}
            </a>
          ))}
        </nav>
      </div>
      <div className="mx-auto max-w-2xl space-y-10 px-4 pt-8">
        {categories.map((c) => (
          <section key={c.id} id={`kategori-${c.id}`} className="scroll-mt-32">
            <h2 className="font-display border-b border-cardline pb-2 text-2xl font-bold">{c.name}</h2>
            <div className="mt-5 space-y-5">
              {c.items.map((item) => (
                <div key={item.id} id={`urun-${item.id}`} className="menu-item flex scroll-mt-40 gap-4">
                  <div className="relative h-24 w-24 flex-none overflow-hidden rounded-xl">
                    <ImageOrPlaceholder src={item.imageUrl} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">
                        {item.name}
                        {!item.isAvailable && <span className="ml-2 rounded-full bg-espresso/10 px-2 py-0.5 text-xs">Tükendi</span>}
                      </h3>
                      <span className="whitespace-nowrap font-semibold text-caramel-dark">{item.price.toFixed(0)} ₺</span>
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
