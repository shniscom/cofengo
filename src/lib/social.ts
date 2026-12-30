// Sosyal medya linkleri: "instagram.com/x" gibi protokolsuz yazilanlar da calissin.
export function socialUrl(value: string): string {
  const v = value.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v) ? `https://${v}` : "";
}
