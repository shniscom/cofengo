import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";
import { getConfig } from "./config";

export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  if (!session) return null;
  if (session.role === "staff") {
    const { staffVersion } = getConfig();
    if (!staffVersion || session.version !== staffVersion) return null;
  }
  return session;
}

// Server Action'lar sayfadan bagimsiz POST ile cagrilabilir; bu yuzden
// her islem kendi icinde yetkiyi dogrular.
export async function requireAdmin() {
  if ((await getSession())?.role !== "admin") redirect("/admin/login");
}

// Servis ekrani islemleri: admin veya personel.
export async function requireStaff() {
  if (!(await getSession())) redirect("/admin/login");
}
