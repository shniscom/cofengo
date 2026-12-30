import AdminShell from "@/components/admin/AdminShell";
import ConfirmButton from "@/components/admin/ConfirmButton";
import EditModal from "@/components/admin/EditModal";
import { card, danger, ghost, input, label, primary } from "@/components/admin/ui";
import { categoryKinds, GIFT_TIERS, listGifts, type Gift } from "@/lib/games";
import {
  addSampleGiftsAction, createGiftAction, deleteGiftAction, setCategoryKindsAction,
  toggleGiftAction, updateGiftAction,
} from "./actions";

function GiftFields({ gift }: { gift?: Gift }) {
  return (
    <>
      <label className={label}>Hediye adı<input name="name" required defaultValue={gift?.name} className={input} /></label>
      <label className={label}>Açıklama<input name="description" defaultValue={gift?.description ?? ""} className={input} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Etiket
          <select name="tier" defaultValue={gift?.tier ?? "ikram"} className={input}>
            {Object.entries(GIFT_TIERS).map(([value, t]) => <option key={value} value={value}>{t.emoji} {t.label}</option>)}
          </select>
        </label>
        <label className={label}>Çıkma ağırlığı<input name="weight" type="number" min={0} max={1000} defaultValue={gift?.weight ?? 10} className={input} /></label>
        <label className={label}>Günlük en fazla<input name="dailyLimit" type="number" min={0} defaultValue={gift?.dailyLimit ?? ""} placeholder="sınırsız" className={input} /></label>
        <label className={label}>Geçerlilik (gün)<input name="validDays" type="number" min={0} defaultValue={gift?.validDays ?? 0} className={input} /></label>
      </div>
      <p className="text-xs text-espresso-light">Geçerlilik 0 ise yalnızca kazanıldığı gün kullanılır.</p>
    </>
  );
}

export default async function GiftAdminPage() {
  const gifts = listGifts();
  const totalWeight = gifts.filter((g) => g.isActive).reduce((s, g) => s + g.weight, 0);
  const categories = categoryKinds();

  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold">Hediye & Oyunlar</h1>
      <p className="mt-1 text-sm text-espresso-light">
        Ağırlığı yüksek hediye daha sık çıkar. Yandaki yüzde, o hediyenin çıkma ihtimalidir.
      </p>
      <div className="mt-4 space-y-4">
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Hediyeler ({gifts.length})</h2>
            <form action={addSampleGiftsAction}><button className={ghost}>💡 Önerilen hediyeleri ekle</button></form>
          </div>
          {gifts.length === 0 && <p className="mt-2 text-sm text-espresso-light">Hediye yok; kutu müşteriye kapalı görünür.</p>}
          <ul className="mt-3 space-y-2">
            {gifts.map((g) => (
              <li key={g.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cardline p-3 ${g.isActive ? "" : "opacity-50"}`}>
                <div>
                  <p className="font-semibold">{GIFT_TIERS[g.tier].emoji} {g.name}</p>
                  <p className="text-xs text-espresso-light">
                    {GIFT_TIERS[g.tier].label} · %{g.isActive && totalWeight ? Math.round((g.weight / totalWeight) * 100) : 0}
                    {g.dailyLimit != null && ` · günde en fazla ${g.dailyLimit}`}
                    {g.validDays > 0 && ` · ${g.validDays} gün geçerli`}
                  </p>
                </div>
                <div className="flex gap-1">
                  <form action={toggleGiftAction}><input type="hidden" name="id" value={g.id} /><button className={ghost}>{g.isActive ? "Kapat" : "Aç"}</button></form>
                  <EditModal trigger="Düzenle" title="Hediyeyi Düzenle" action={updateGiftAction}>
                    <input type="hidden" name="id" value={g.id} />
                    <GiftFields gift={g} />
                  </EditModal>
                  <form action={deleteGiftAction}>
                    <input type="hidden" name="id" value={g.id} />
                    <ConfirmButton confirmMessage="Bu hediye silinsin mi?" className={danger}>Sil</ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <form action={createGiftAction} className={`${card} space-y-3`}>
          <h2 className="font-display text-lg font-bold">Yeni Hediye</h2>
          <GiftFields />
          <button className={primary}>Ekle</button>
        </form>

        <form action={setCategoryKindsAction} className={card}>
          <h2 className="font-display text-lg font-bold">Ne Yesem / Ne İçsem</h2>
          <p className="text-sm text-espresso-light">Her menü kategorisi hangi listeden çıksın? Tükenen ürünler ve ekstralar zaten çıkmaz.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {categories.map((c) => (
              <label key={c.id} className={label}>
                {c.name}
                <select name={`kind_${c.id}`} defaultValue={c.kind} key={c.kind} className={input}>
                  <option value="food">🍰 Ne yesem</option>
                  <option value="drink">☕ Ne içsem</option>
                  <option value="none">Çıkmasın</option>
                </select>
              </label>
            ))}
          </div>
          <button className={`${primary} mt-4`}>Kaydet</button>
        </form>
      </div>
    </AdminShell>
  );
}
