// Bellekte basit deneme siniri (tek sunucu icin yeterli).
const hits = new Map<string, number[]>();

export function tooMany(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowSeconds * 1000);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}
