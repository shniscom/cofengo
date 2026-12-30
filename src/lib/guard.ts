import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";

// Server Action'lar sayfadan bagimsiz POST ile cagrilabilir; bu yuzden
// her admin islemi kendi icinde oturumu dogrular.
export async function requireAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token || !(await verifySessionToken(token))) redirect("/admin/login");
}
