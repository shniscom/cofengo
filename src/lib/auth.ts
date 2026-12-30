import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "cofengo_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 gun

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET tanimli degil ya da cok kisa. .env dosyasina en az 16 karakterlik rastgele bir deger ekleyin."
    );
  }
  return new TextEncoder().encode(secret);
}

export type Role = "admin" | "staff";

export async function createSessionToken(
  username: string,
  role: Role = "admin",
  version = ""
): Promise<string> {
  return new SignJWT({ username, role, version })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<{ username: string; role: Role; version: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.username === "string") {
      // Rol bilgisi olmayan eski oturumlar yalnizca admine verilmisti.
      return {
        username: payload.username,
        role: payload.role === "staff" ? "staff" : "admin",
        version: typeof payload.version === "string" ? payload.version : "",
      };
    }
    return null;
  } catch {
    return null;
  }
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Uzunluk farkli olsa bile sabit sureli bir karsilastirma yap
    // (zamanlama saldirilarina karsi), ardindan false don.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function checkCredentials(username: string, password: string): boolean {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return false;
  }

  const usernameOk = safeStringEqual(username, expectedUsername);
  const passwordOk = safeStringEqual(password, expectedPassword);
  return usernameOk && passwordOk;
}

export const SESSION_MAX_AGE = SESSION_DURATION_SECONDS;
