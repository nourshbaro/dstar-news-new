import { APP_API_URL, WORDPRESS_API_URL } from "@/constants/config";
import { PlaylistResponse } from "@/types/tv";
import { WpCategory, WpEpaperDatesResponse, WpEpaperEdition, WpPost } from "@/types/wordpress";

async function getJson<T>(baseUrl: string, path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json();
}

export function fetchPosts(limit = 24) {
  return getJson<WpPost[]>(WORDPRESS_API_URL, `/posts?_embed=1&per_page=${limit}`);
}

export function fetchPost(id: number) {
  return getJson<WpPost>(WORDPRESS_API_URL, `/posts/${id}?_embed=1`);
}

export function fetchCategories(limit = 100) {
  return getJson<WpCategory[]>(WORDPRESS_API_URL, `/categories?per_page=${limit}`);
}

export function fetchPostsByCategory(categoryId: number, limit = 18) {
  return getJson<WpPost[]>(WORDPRESS_API_URL, `/posts?categories=${categoryId}&_embed=1&per_page=${limit}`);
}

export function fetchPostsByDate(date: Date, limit = 24) {
  const after = new Date(date);
  after.setHours(0, 0, 0, 0);

  const before = new Date(date);
  before.setHours(23, 59, 59, 999);

  return getJson<WpPost[]>(
    WORDPRESS_API_URL,
    `/posts?_embed=1&per_page=${limit}&after=${after.toISOString()}&before=${before.toISOString()}`,
  );
}

export function fetchEpaperDates() {
  return getJson<WpEpaperDatesResponse>(APP_API_URL, "/epaper/dates");
}

export function fetchEpaperEdition(date: string) {
  return getJson<WpEpaperEdition>(APP_API_URL, `/epaper?date=${encodeURIComponent(date)}`);
}

export function fetchPlaylist(pageToken?: string | null) {
  const query = pageToken ? `?pageToken=${encodeURIComponent(pageToken)}` : "";
  return getJson<PlaylistResponse>(APP_API_URL, `/playlist${query}`);
}
