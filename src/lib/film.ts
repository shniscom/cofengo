import { getConfig } from "./config";
import type { FilmMeta } from "./content";

export type FilmSearchResult = { id: number; title: string; year: string; poster: string | null };
export type FilmDetails = { title: string; overview: string; meta: FilmMeta };

const IMG = "https://image.tmdb.org/t/p/w500";

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const { tmdbKey } = getConfig();
  if (!tmdbKey) throw new Error("TMDB anahtarı girilmemiş (Kafe Ayarları sayfasından ekleyin).");
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  // Hem kisa "API Key" hem uzun "Read Access Token" kabul edilir.
  const isToken = tmdbKey.length > 40;
  if (!isToken) url.searchParams.set("api_key", tmdbKey);
  url.searchParams.set("language", "tr-TR");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: isToken ? { Authorization: `Bearer ${tmdbKey}` } : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Film servisi yanıt vermedi (${response.status}).`);
  return response.json() as Promise<T>;
}

export async function searchFilms(query: string): Promise<FilmSearchResult[]> {
  const data = await tmdb<{
    results: { id: number; title: string; release_date?: string; poster_path: string | null }[];
  }>("/search/movie", { query });
  return data.results.slice(0, 6).map((r) => ({
    id: r.id,
    title: r.title,
    year: r.release_date?.slice(0, 4) ?? "",
    poster: r.poster_path ? IMG + r.poster_path : null,
  }));
}

export async function filmDetails(id: number): Promise<FilmDetails> {
  const film = await tmdb<{
    title: string;
    overview: string;
    release_date?: string;
    runtime?: number;
    vote_average?: number;
    poster_path: string | null;
    genres: { name: string }[];
    imdb_id?: string;
    credits: { cast: { name: string }[]; crew: { name: string; job: string }[] };
  }>(`/movie/${id}`, { append_to_response: "credits" });

  // IMDb puani TMDB'de yoktur; OMDb anahtari varsa oradan alinir.
  let imdb = "";
  const { omdbKey } = getConfig();
  if (omdbKey && film.imdb_id) {
    try {
      const url = `https://www.omdbapi.com/?i=${encodeURIComponent(film.imdb_id)}&apikey=${encodeURIComponent(omdbKey)}`;
      const data = (await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json()) as {
        imdbRating?: string;
      };
      if (data.imdbRating && data.imdbRating !== "N/A") imdb = data.imdbRating;
    } catch {}
  }

  return {
    title: film.title,
    overview: film.overview,
    meta: {
      poster: film.poster_path ? IMG + film.poster_path : "",
      year: film.release_date?.slice(0, 4) ?? "",
      runtime: film.runtime ? `${film.runtime} dk` : "",
      genres: film.genres.map((g) => g.name).join(", "),
      cast: film.credits.cast.slice(0, 5).map((c) => c.name).join(", "),
      director: film.credits.crew.filter((c) => c.job === "Director").map((c) => c.name).join(", "),
      imdb,
      tmdb: film.vote_average ? film.vote_average.toFixed(1) : "",
    },
  };
}
