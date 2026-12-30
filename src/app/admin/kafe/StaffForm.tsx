"use client";

import { useActionState } from "react";
import { removeStaffAction, saveStaffAction } from "./actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { card, danger, input, label, primary } from "@/components/admin/ui";

export default function StaffForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(saveStaffAction, null);

  return (
    <section className={`${card} mt-4 max-w-2xl`}>
      <h2 className="font-display text-lg font-bold">Personel Girişi</h2>
      <p className="text-xs text-espresso-light">
        Personel aynı giriş sayfasını kullanır, yalnızca Servis &amp; Kodlar ekranını görür.
        Şifreyi değiştirdiğinizde açık personel oturumları kapanır.
      </p>
      <p className="mt-2 text-sm font-semibold">
        {username ? `Tanımlı kullanıcı: ${username}` : "Henüz personel girişi tanımlı değil."}
      </p>
      <form action={action} className="mt-3 space-y-3">
        <label className={label}>
          Personel kullanıcı adı
          <input name="staffUsername" defaultValue={username || "personel"} autoComplete="off" className={input} />
        </label>
        <label className={label}>
          Yeni şifre (en az 6 karakter)
          <input name="staffPassword" type="password" autoComplete="new-password" className={input} />
        </label>
        <button type="submit" disabled={pending} className={primary}>Kaydet</button>
        {state && (
          <p role="status" className={`text-sm font-medium ${state.ok ? "text-sage" : "text-red-600"}`}>{state.message}</p>
        )}
      </form>
      {username && (
        <form action={removeStaffAction} className="mt-3">
          <ConfirmButton confirmMessage="Personel girişi kaldırılsın mı?" className={danger}>Personel girişini kaldır</ConfirmButton>
        </form>
      )}
    </section>
  );
}
