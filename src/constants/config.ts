const FALLBACK_BASE_URL = process.env.EXPO_PUBLIC_DSTAR_BASE_URL?? ""

function normalizeUrl(url?: string) {
  if (!url || url === "undefined" || url === "null") {
    return FALLBACK_BASE_URL;
  }

  return url.replace(/\/$/, "");
}

export const DSTAR_BASE_URL = normalizeUrl(process.env.EXPO_PUBLIC_DSTAR_BASE_URL);

export const WORDPRESS_API_URL = `${DSTAR_BASE_URL}/wp-json/wp/v2`;
export const APP_API_URL = `${DSTAR_BASE_URL}/wp-json/app/v1`;

export const ONESIGNAL_APP_ID = process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID?.trim() ?? "";
