import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { getConfig, setConfig } from "./config";

export function checkStaffCredentials(username: string, password: string): string | null {
  const { staffUsername, staffPasswordHash, staffVersion } = getConfig();
  if (!staffUsername || !staffPasswordHash || username !== staffUsername) return null;
  return bcrypt.compareSync(password, staffPasswordHash) ? staffVersion : null;
}

// Her degisiklikte surum yenilenir; eski personel oturumlari gecersiz olur.
export function setStaff(username: string, password: string) {
  setConfig({
    staffUsername: username,
    staffPasswordHash: bcrypt.hashSync(password, 10),
    staffVersion: randomUUID(),
  });
}

export function removeStaff() {
  setConfig({ staffUsername: "", staffPasswordHash: "", staffVersion: "" });
}
