// Yazim hatasini tolere eden film eslestirme. TMDB aramasi harf hatasini
// affetmedigi icin yakin yazimlar denenir ve sonuclar benzerlige gore siralanir.

export function normalize(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// Komsu harf yer degistirmesini de tek hata sayan duzenleme mesafesi.
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

// 0..1 arasi: sorgu, film adinin basina veya icindeki bir kelimeye ne kadar benziyor.
export function similarity(query: string, title: string): number {
  const q = normalize(query);
  const t = normalize(title);
  if (!q || !t) return 0;
  const words = t.split(" ");
  const starts = words.map((_, i) => words.slice(i).join(" "));
  let best = Infinity;
  for (const start of starts) {
    for (const length of [q.length - 1, q.length, q.length + 1]) {
      best = Math.min(best, distance(q, start.slice(0, Math.max(1, length))));
    }
  }
  return Math.max(0, 1 - best / q.length);
}

// Denenecek alternatif yazimlar: sesli harf karisikligi, fazla harf,
// yer degistirme ve sonu kisaltma.
export function variants(query: string, limit = 40): string[] {
  const q = query.trim().toLocaleLowerCase("tr");
  if (q.length < 4) return [];
  const found = new Set<string>();
  const vowels = "aeiouıöü";
  for (let i = 0; i < q.length; i++) {
    if (!vowels.includes(q[i])) continue;
    for (const v of "aeiou") found.add(q.slice(0, i) + v + q.slice(i + 1));
  }
  for (let i = 1; i < q.length - 1; i++) found.add(q.slice(0, i) + q[i + 1] + q[i] + q.slice(i + 2));
  for (let i = 1; i < q.length; i++) found.add(q.slice(0, i) + q.slice(i + 1));
  const shorter = [q.slice(0, -1), q.slice(0, -2)].filter((s) => s.length >= 3);
  // Turkce karakter kullanmadan yazilmis adlar (yildiz -> yıldız).
  const turkish = [q.replace(/i/g, "ı"), q.replace(/s/g, "ş"), q.replace(/c/g, "ç"), q.replace(/o/g, "ö"), q.replace(/u/g, "ü")];
  const all = new Set([...turkish, ...shorter, ...found]);
  all.delete(q);
  return [...all].slice(0, limit);
}

export type Candidate = { id: number; title: string; originalTitle: string; popularity: number };

export function score(query: string, film: Candidate): number {
  return Math.max(similarity(query, film.title), similarity(query, film.originalTitle));
}

export async function fuzzySearch<T extends Candidate>(
  query: string,
  search: (q: string) => Promise<T[]>,
  max = 8
): Promise<T[]> {
  const direct = await search(query);
  const found = new Map<number, T>(direct.map((f) => [f.id, f]));
  // Dogrudan sonuclar zayifsa alternatif yazimlari da dene.
  if (!direct.some((f) => score(query, f) >= 0.9)) {
    const extra = await Promise.all(variants(query).map((v) => search(v).catch(() => [] as T[])));
    for (const film of extra.flat()) {
      if (!found.has(film.id) && score(query, film) >= 0.7) found.set(film.id, film);
    }
  }
  const directIds = new Set(direct.map((f) => f.id));
  const rank = (f: T) => score(query, f) + (directIds.has(f.id) ? 0.05 : 0) + Math.min(f.popularity, 200) / 1000;
  return [...found.values()].sort((a, b) => rank(b) - rank(a)).slice(0, max);
}
