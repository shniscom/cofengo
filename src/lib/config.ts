import { getDb } from "./db";

// Kafe ayarlari: anahtar/deger tablosu, eksik anahtarlar varsayilana duser.
const DEFAULTS = {
  wifiName: "",
  wifiPassword: "",
  googleReviewUrl: "",
  tiktok: "",
  tableCount: "12",
  waiterEnabled: "0",
  orderEnabled: "0",
  giftEnabled: "1",
  giftRequireCode: "1",
  stampEnabled: "1",
  stampGoal: "10",
  stampReward: "Dilediğin kahve bizden",
  staffUsername: "",
  staffPasswordHash: "",
  staffVersion: "",
  vapidPublicKey: "",
  vapidPrivateKey: "",
  tmdbKey: "",
  omdbKey: "",
  posterTitle: "Menü ve size özel sürprizler için tarayın",
  posterNote: "Telefonunuzun kamerasını kodun üzerine tutun",
};

export type Config = typeof DEFAULTS;
export type ConfigKey = keyof Config;

export function getConfig(): Config {
  const rows = getDb().prepare("SELECT key, value FROM app_settings").all() as {
    key: string;
    value: string;
  }[];
  const config = { ...DEFAULTS };
  for (const row of rows) {
    if (row.key in config) config[row.key as ConfigKey] = row.value;
  }
  return config;
}

export function setConfig(values: Partial<Config>) {
  const statement = getDb().prepare(
    `INSERT INTO app_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  );
  for (const [key, value] of Object.entries(values)) statement.run(key, value);
}
