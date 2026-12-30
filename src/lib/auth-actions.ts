"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  checkCredentials,
  createSessionToken,
} from "@/lib/auth";
import { tooMany } from "@/lib/rate-limit";
import { checkStaffCredentials } from "@/lib/staff";

export type LoginFormState = {
  error: string | null;
};

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Kullanıcı adı ve şifre gerekli." };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "?";
  if (tooMany(`login:${ip}`, 10, 600)) {
    return { error: "Çok fazla deneme yapıldı, 10 dakika sonra tekrar deneyin." };
  }

  const isAdmin = checkCredentials(username, password);
  const staffVersion = isAdmin ? null : checkStaffCredentials(username, password);
  if (!isAdmin && staffVersion === null) {
    return { error: "Kullanıcı adı veya şifre hatalı." };
  }

  const token = isAdmin
    ? await createSessionToken(username)
    : await createSessionToken(username, "staff", staffVersion!);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect(isAdmin ? "/admin" : "/admin/servis");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/admin/login");
}
