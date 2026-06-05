import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { Platform } from "react-native";

const IMAGE_SRC_RE = /<img\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>/gi;
const SRC_ATTR_RE = /\bsrc=(["'])(.*?)\1/i;
const SRCSET_ATTR_RE = /\s+srcset=(["'])(.*?)\1/gi;

export async function inlineImagesInHtml(html: string) {
  const sources = Array.from(html.matchAll(IMAGE_SRC_RE))
    .map((match) => decodeHtmlAttribute(match[2]))
    .filter((src) => src && !isInlineImageSource(src));
  const uniqueSources = Array.from(new Set(sources));

  if (!uniqueSources.length) {
    return html;
  }

  const sourceEntries = await Promise.all(
    uniqueSources.map(async (src) => {
      const dataUri = await imageSourceToDataUri(src);
      return [src, dataUri] as const;
    }),
  );
  const dataUris = new Map(sourceEntries.filter((entry): entry is readonly [string, string] => Boolean(entry[1])));

  if (!dataUris.size) {
    return html;
  }

  return html.replace(IMAGE_SRC_RE, (tag) => {
    const srcMatch = tag.match(SRC_ATTR_RE);
    const src = srcMatch ? decodeHtmlAttribute(srcMatch[2]) : "";
    const dataUri = dataUris.get(src);

    if (!dataUri) {
      return tag;
    }

    return tag
      .replace(SRC_ATTR_RE, `src="${escapeHtmlAttribute(dataUri)}"`)
      .replace(SRCSET_ATTR_RE, "");
  });
}

export async function inlineDocumentImages(document: Document) {
  const images = Array.from(document.images);

  await Promise.all(
    images.map(async (image) => {
      const src = image.currentSrc || image.src;
      if (!src || isInlineImageSource(src)) {
        return;
      }

      const dataUri = await imageSourceToDataUri(src);
      if (!dataUri) {
        return;
      }

      image.removeAttribute("srcset");
      image.src = dataUri;
    }),
  );
}

export async function assetToDataUri(asset: Asset) {
  const downloadedAsset = await asset.downloadAsync();
  const src = downloadedAsset.localUri ?? downloadedAsset.uri ?? asset.localUri ?? asset.uri;
  const mimeType = mimeTypeFromAsset(downloadedAsset);

  return (await imageSourceToDataUri(src, mimeType)) ?? src;
}

export async function imageSourceToDataUri(src: string, explicitMimeType = "") {
  if (Platform.OS !== "web") {
    return nativeImageSourceToDataUri(src, explicitMimeType);
  }

  const normalizedSrc = normalizeImageSource(src);
  const sources = [normalizedSrc, corsProxyImageSource(normalizedSrc)].filter(
    (source, index, allSources): source is string => Boolean(source) && allSources.indexOf(source) === index,
  );

  for (const source of sources) {
    const dataUri = await webImageSourceToDataUri(source);
    if (dataUri) {
      return dataUri;
    }
  }

  return null;
}

async function webImageSourceToDataUri(src: string) {
  try {
    const response = await fetch(src);
    if (!response.ok) {
      return null;
    }

    return await blobToDataUri(await response.blob());
  } catch {
    return null;
  }
}

async function nativeImageSourceToDataUri(src: string, explicitMimeType = "") {
  try {
    const normalizedSrc = normalizeImageSource(src);

    if (/^file:\/\//i.test(normalizedSrc)) {
      const file = new File(normalizedSrc);
      const base64 = await file.base64();
      return `data:${mimeTypeFromSource(normalizedSrc, file.name, explicitMimeType || file.type)};base64,${base64}`;
    }

    if (!/^https?:\/\//i.test(normalizedSrc)) {
      return null;
    }

    const { fetch: expoFetch } = await import("expo/fetch");
    const response = await expoFetch(normalizedSrc);
    if (!response.ok) {
      return null;
    }

    const bytes = await response.bytes();
    const contentType = response.headers.get("content-type") ?? "";
    return `data:${mimeTypeFromSource(normalizedSrc, normalizedSrc, explicitMimeType || contentType)};base64,${bytesToBase64(bytes)}`;
  } catch {
    return null;
  }
}

function blobToDataUri(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("Could not read image data."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

function isInlineImageSource(src: string) {
  return /^(?:data|blob):/i.test(src);
}

function extensionFromSource(src: string) {
  const cleanSrc = src.split(/[?#]/)[0];
  const extension = cleanSrc.match(/\.(?:avif|gif|jpe?g|png|webp)$/i)?.[0].toLowerCase();
  return extension ?? ".jpg";
}

function mimeTypeFromSource(src: string, fileName = src, explicitType = "") {
  if (explicitType.startsWith("image/")) {
    return explicitType;
  }

  const extension = extensionFromSource(fileName || src);

  switch (extension) {
    case ".avif":
      return "image/avif";
    case ".gif":
      return "image/gif";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

function mimeTypeFromAsset(asset: Asset) {
  return mimeTypeFromSource(asset.uri, `${asset.name}.${asset.type}`);
}

function normalizeImageSource(src: string) {
  if (src.startsWith("//")) {
    return `https:${src}`;
  }

  return src;
}

function corsProxyImageSource(src: string) {
  if (!/^https?:\/\//i.test(src)) {
    return null;
  }

  return `https://images.weserv.nl/?url=${encodeURIComponent(src.replace(/^https?:\/\//i, ""))}`;
}

function bytesToBase64(bytes: Uint8Array) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  let index = 0;

  for (; index + 2 < bytes.length; index += 3) {
    output += alphabet[bytes[index] >> 2];
    output += alphabet[((bytes[index] & 3) << 4) | (bytes[index + 1] >> 4)];
    output += alphabet[((bytes[index + 1] & 15) << 2) | (bytes[index + 2] >> 6)];
    output += alphabet[bytes[index + 2] & 63];
  }

  if (index < bytes.length) {
    output += alphabet[bytes[index] >> 2];

    if (index + 1 < bytes.length) {
      output += alphabet[((bytes[index] & 3) << 4) | (bytes[index + 1] >> 4)];
      output += alphabet[(bytes[index + 1] & 15) << 2];
      output += "=";
    } else {
      output += alphabet[(bytes[index] & 3) << 4];
      output += "==";
    }
  }

  return output;
}

function decodeHtmlAttribute(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function escapeHtmlAttribute(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
