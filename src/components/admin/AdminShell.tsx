import { BellRingingIcon, FilmSlateIcon, GearSixIcon, GiftIcon, QrCodeIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { logoutAction } from "@/lib/auth-actions";
import { getSession } from "@/lib/guard";

const GROUPS = [
  {
    title: "Kafe",
    items: [
      { href: "/admin", label: "Panel" },
      { href: "/admin/servis", icon: BellRingingIcon, label: "Servis & Kodlar" },
      { href: "/admin/icerik", icon: FilmSlateIcon, label: "Video · Söz · Film" },
      { href: "/admin/hediye", icon: GiftIcon, label: "Hediye & Oyunlar" },
      { href: "/admin/qr", icon: QrCodeIcon, label: "QR Baskı" },
      { href: "/admin/kafe", icon: GearSixIcon, label: "Kafe Ayarları" },
    ],
  },
  {
    title: "Web sitesi",
    items: [
      { href: "/admin/menu", label: "Menü" },
      { href: "/admin/fiyatlar", label: "Fiyatlar" },
      { href: "/admin/etkinlikler", label: "Etkinlikler" },
      { href: "/admin/galeri", label: "Galeri" },
      { href: "/admin/yorumlar", label: "Yorumlar" },
      { href: "/admin/istatistikler", label: "İstatistikler" },
      { href: "/admin/ayarlar", label: "Site Ayarları" },
    ],
  },
];

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const staff = (await getSession())?.role === "staff";
  const groups = staff
    ? [{ title: "Personel", items: GROUPS[0].items.filter((i) => i.href === "/admin/servis") }]
    : GROUPS;
  const link =
    "flex-none whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-espresso-light transition-colors hover:bg-cream-dark hover:text-espresso";
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 md:flex-row md:gap-8 md:px-6 md:py-10 print:block print:p-0">
      <aside className="flex-none md:w-56 print:hidden">
        <div className="rounded-2xl border border-cardline bg-cream p-3">
          <div className="flex items-center justify-between px-2">
            <p className="font-display text-lg font-bold text-espresso">Cofengo</p>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <Link href="/qr" target="_blank" className="text-caramel-dark hover:underline">QR sayfası ↗</Link>
              <form action={logoutAction}>
                <button type="submit" className="text-espresso-light hover:underline">Çıkış</button>
              </form>
            </div>
          </div>
          <nav className="mt-2 flex gap-1 overflow-x-auto md:flex-col">
            {groups.map((group) => (
              <div key={group.title} className="flex gap-1 md:flex-col">
                <p className="hidden px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-widest text-caramel md:block">{group.title}</p>
                {group.items.map((item) => (
                  <Link key={item.href} href={item.href} className={link}>
                    {"icon" in item && item.icon && <item.icon size={17} weight="fill" className="mr-2 inline align-[-3px] text-caramel-dark" />}
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
