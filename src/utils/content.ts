import { WpPost } from "@/types/wordpress";

export function stripHtml(value?: string) {
  return decodeEntities((value ?? "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function decodeEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8212;/g, "-")
    .replace(/&#8230;/g, "...")
    .replace(/&nbsp;/g, " ")
    .replace(/&hellip;/g, "...");
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Today";
  }

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatEditionDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function sameCalendarDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

export function editionDays(center = new Date()) {
  const start = new Date(center);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 3);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function postTitle(post?: WpPost) {
  return stripHtml(post?.title.rendered);
}

export function postExcerpt(
  post?: WpPost,
  fallback = "",
) {
  const text = stripHtml(post?.excerpt.rendered);
  if (text) {
    return text;
  }

  const body = stripHtml(post?.content?.rendered);
  if (!body) {
    return fallback;
  }

  return body.length > 180 ? `${body.slice(0, 177).trim()}...` : body;
}

export function postBody(post?: WpPost) {
  return stripHtml(post?.content?.rendered ?? post?.excerpt.rendered);
}

export function postAuthor(post?: WpPost) {
  const author = post?._embedded?.author?.[0]?.name;
  return author ? stripHtml(author) : undefined;
}

export function postImage(post?: WpPost) {
  const media = post?._embedded?.["wp:featuredmedia"]?.[0];
  return (
    media?.media_details?.sizes?.large?.source_url ??
    media?.media_details?.sizes?.medium_large?.source_url ??
    media?.media_details?.sizes?.medium?.source_url ??
    media?.source_url
  );
}

export function postImageAlt(post?: WpPost) {
  const media = post?._embedded?.["wp:featuredmedia"]?.[0];
  return stripHtml(media?.alt_text) || stripHtml(media?.title?.rendered) || postTitle(post);
}

export function postImageCaption(post?: WpPost) {
  const media = post?._embedded?.["wp:featuredmedia"]?.[0];
  return stripHtml(media?.caption?.rendered);
}

export function postTerms(post?: WpPost, taxonomy?: string) {
  return (post?._embedded?.["wp:term"] ?? [])
    .flat()
    .filter((term) => !taxonomy || term.taxonomy === taxonomy)
    .map((term) => ({ ...term, name: stripHtml(term.name) }))
    .filter((term) => term.name);
}

export function postPrimaryCategory(post?: WpPost) {
  return postTerms(post, "category")[0]?.name;
}
