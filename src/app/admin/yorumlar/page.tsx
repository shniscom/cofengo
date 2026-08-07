import AdminShell from "@/components/admin/AdminShell";
import { getPendingComments, getApprovedCommentsAdmin } from "@/lib/data";
import { approveCommentAction, deleteCommentAction } from "./actions";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminCommentsPage() {
  const pending = getPendingComments();
  const approved = getApprovedCommentsAdmin();

  return (
    <AdminShell>
      <h1 className="font-display text-2xl font-bold text-espresso">Ürün Yorumları</h1>
      <p className="mt-1 text-sm text-espresso-light">
        Yeni yorumlar önce burada onay bekler, onaylamadan sitede görünmezler.
      </p>

      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Onay Bekleyenler ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-espresso-light">Onay bekleyen yorum yok.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {pending.map((c) => (
              <div key={c.id} className="rounded-xl border border-cardline/70 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-caramel-dark">
                      {c.itemName}
                    </p>
                    <p className="mt-1 text-sm text-espresso">
                      <span className="font-semibold">{c.authorName}</span>{" "}
                      <span className="text-espresso-light">· {formatDate(c.createdAt)}</span>
                    </p>
                    <p className="mt-1 text-sm text-espresso-light">{c.comment}</p>
                  </div>
                  <div className="flex flex-none gap-2">
                    <form action={approveCommentAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="rounded-lg bg-espresso px-3 py-1.5 text-xs font-semibold text-cream hover:bg-espresso-light"
                      >
                        Onayla
                      </button>
                    </form>
                    <form action={deleteCommentAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Reddet
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-cardline bg-cream p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-espresso-light">
          Yayında Olanlar ({approved.length})
        </h2>
        {approved.length === 0 ? (
          <p className="mt-3 text-sm text-espresso-light">Henüz onaylanmış yorum yok.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {approved.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-cardline/70 p-3"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-caramel-dark">
                    {c.itemName}
                  </p>
                  <p className="mt-1 text-sm text-espresso">
                    <span className="font-semibold">{c.authorName}</span>{" "}
                    <span className="text-espresso-light">· {formatDate(c.createdAt)}</span>
                  </p>
                  <p className="mt-1 text-sm text-espresso-light">{c.comment}</p>
                </div>
                <form action={deleteCommentAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <button
                    type="submit"
                    className="flex-none rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Kaldır
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
