import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { card, input, label, primary } from "@/components/admin/ui";
import { getConfig } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { saveCafeAction } from "./actions";
import StaffForm from "./StaffForm";

export default async function CafeSettingsPage() {
  const c = getConfig();
  const field = (name: keyof typeof c, title: string, placeholder = "", type = "text") => (
    <label className={label}>
      {title}
      <input name={name} type={type} defaultValue={c[name]} placeholder={placeholder} className={input} />
    </label>
  );
  const flag = (name: keyof typeof c, title: string, hint: string) => (
    <label className="flex items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={c[name] === "1"} key={c[name]} className="mt-1 h-4 w-4" />
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-espresso-light">{hint}</span>
      </span>
    </label>
  );
  const secret = (name: "tmdbKey" | "omdbKey", title: string) => (
    <label className={label}>
      {title}
      <input name={name} type="text" autoComplete="off" spellCheck={false} data-1p-ignore data-lpignore="true" style={{ WebkitTextSecurity: "disc" } as React.CSSProperties} placeholder={c[name] ? "Kayıtlı ✓ (değiştirmek için yazın)" : "Henüz girilmedi"} className={input} />
    </label>
  );

  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold">Kafe Ayarları</h1>
      <p className="mt-1 text-sm text-espresso-light">
        Facebook ve WhatsApp bilgileri <Link href="/admin/ayarlar" className="underline">Site Ayarları</Link> sayfasındadır.
      </p>
      <form action={saveCafeAction} className="mt-4 max-w-2xl space-y-4">
        <section className={`${card} space-y-3`}>
          <h2 className="font-display text-lg font-bold">Özellikler</h2>
          {flag("giftEnabled", "Hediye kutusu", "QR sayfasında görünür.")}
          {flag("giftRequireCode", "Hediye için sipariş kodu iste", "Kapatılırsa herkes siparişsiz açabilir; gizli sekmeyle tekrar tekrar denenebilir.")}
          {flag("stampEnabled", "Dijital damga kartı", "Damgalar sipariş koduyla verilir.")}
          {flag("waiterEnabled", "Garson çağır", "Açmadan önce Servis ekranını takip edecek biri olsun.")}
          {flag("orderEnabled", "Masadan sipariş", "Siparişler Servis ekranına düşer, ödeme kasada yapılır.")}
          <div className="grid grid-cols-2 gap-3">
            {field("tableCount", "Masa sayısı", "", "number")}
            {field("stampGoal", "Ödül için damga sayısı", "", "number")}
          </div>
          {field("stampReward", "Damga kartı ödülü")}
        </section>
        <section className={`${card} space-y-3`}>
          <h2 className="font-display text-lg font-bold">Müşteri bağlantıları</h2>
          {field("wifiName", "Wi-Fi adı")}
          {field("wifiPassword", "Wi-Fi şifresi")}
          {field("googleReviewUrl", "Google değerlendirme linki", "https://g.page/r/…/review")}
          <label className={label}>
            Instagram linki
            <input name="instagram" defaultValue={getSettings().instagram} placeholder="https://instagram.com/…" className={input} />
          </label>
          {field("tiktok", "TikTok linki", "https://tiktok.com/@…")}
          <p className="text-xs text-espresso-light">Boş bırakılan bağlantı müşteriye gösterilmez.</p>
        </section>
        <section className={`${card} space-y-3`}>
          <h2 className="font-display text-lg font-bold">Film bilgisi servisleri</h2>
          <p className="text-xs text-espresso-light">
            Ücretsiz anahtarlar: themoviedb.org (Ayarlar → API) film bilgisi için, omdbapi.com/apikey.aspx IMDb puanı için.
          </p>
          {secret("tmdbKey", "TMDB API anahtarı")}
          {secret("omdbKey", "OMDb API anahtarı")}
        </section>
        <button className={primary}>Kaydet</button>
      </form>
      <StaffForm username={c.staffUsername} />
    </AdminShell>
  );
}
