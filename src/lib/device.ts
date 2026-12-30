import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "cf_device";

// Telefonu tanimak icin rastgele, kisisel veri icermeyen bir kimlik.
export async function readDeviceId(): Promise<string | null> {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

// Cerez yalnizca Server Action icinde yazilabilir.
export async function ensureDeviceId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  const id = randomUUID();
  store.set(COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}
