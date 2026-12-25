import { env } from "@/lib/env";

export interface RecommendedBook {
  title: string;
  author: string;
  year: number | null;
  url: string;
  coverUrl: string | null;
}

export interface BookRecommendationsResult {
  query: string;
  source: "LIVE_API" | "CACHE" | "FALLBACK";
  provider: string;
  books: RecommendedBook[];
}

const FALLBACK_BOOKS: RecommendedBook[] = [
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    year: 2017,
    url: "https://openlibrary.org/search?q=Designing+Data-Intensive+Applications",
    coverUrl: null,
  },
  {
    title: "Clean Architecture",
    author: "Robert C. Martin",
    year: 2017,
    url: "https://openlibrary.org/search?q=Clean+Architecture",
    coverUrl: null,
  },
  {
    title: "Learning React",
    author: "Alex Banks & Eve Porcello",
    year: 2020,
    url: "https://openlibrary.org/search?q=Learning+React",
    coverUrl: null,
  },
];

const bookCache = new Map<string, { data: BookRecommendationsResult; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30;

export async function getRecommendedBooks(
  keyword: string | null | undefined,
  limit = 4
): Promise<BookRecommendationsResult> {
  const query = (keyword || "software architecture").trim();
  const cacheKey = `${query.toLowerCase()}:${limit}`;
  const cached = bookCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.data, source: "CACHE" };
  }

  const endpoint = `${env.openLibraryApiUrl}/search.json?q=${encodeURIComponent(query)}&limit=${limit}`;
  try {
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      docs?: Array<{
        title?: string;
        author_name?: string[];
        first_publish_year?: number;
        key?: string;
        cover_i?: number;
      }>;
    };

    const books: RecommendedBook[] = (json.docs ?? [])
      .filter((doc) => doc.title)
      .slice(0, limit)
      .map((doc) => ({
        title: doc.title || "Untitled",
        author: doc.author_name?.[0] || "Unknown Author",
        year: doc.first_publish_year ?? null,
        url: doc.key ? `https://openlibrary.org${doc.key}` : `https://openlibrary.org/search?q=${encodeURIComponent(doc.title || query)}`,
        coverUrl: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
          : null,
      }));

    if (books.length === 0) {
      throw new Error("Empty docs from Open Library");
    }

    const result: BookRecommendationsResult = {
      query,
      source: "LIVE_API",
      provider: "Open Library Search API",
      books,
    };

    bookCache.set(cacheKey, { data: result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch {
    return {
      query,
      source: "FALLBACK",
      provider: "Open Library API (curated fallback)",
      books: FALLBACK_BOOKS.slice(0, limit),
    };
  }
}
