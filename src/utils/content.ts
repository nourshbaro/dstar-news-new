import { WpPost } from "@/types/wordpress";

export type TextArticleBlock = {
  text: string;
  type: "heading" | "paragraph";
};

export type ImageArticleBlock = {
  alt?: string;
  aspectRatio?: number;
  caption?: string;
  source: string;
  type: "image";
};

export type ArticleBlock = TextArticleBlock | ImageArticleBlock;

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

export function postSubtitle(post?: WpPost) {
  const explicitSubtitle =
    typeof post?.subtitle === "string" ? post.subtitle : post?.subtitle?.rendered;
  const subtitle = stripHtml(explicitSubtitle ?? post?.acf?.subtitle);
  if (subtitle && !isTableOfContentsText(subtitle)) {
    return subtitle;
  }

  const fallbackSubtitle = stripHtml(firstParagraph(post?.content?.rendered));
  return isTableOfContentsText(fallbackSubtitle) ? "" : fallbackSubtitle;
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
  const blocks = postArticleBlocks(post);
  if (blocks.length) {
    return blocks
      .filter((block) => block.type !== "image")
      .map((block) => block.text)
      .join("\n\n");
  }

  return stripHtml(post?.excerpt.rendered);
}

export function postArticleBlocks(post?: WpPost): ArticleBlock[] {
  const rawContent = removeTableOfContents(post?.content?.rendered ?? "");
  const content = removeSubtitleParagraph(rawContent, postSubtitle(post), hasExplicitSubtitle(post));
  const blocks = Array.from(content.matchAll(/<(h[2-4]|p|figure)\b[^>]*>([\s\S]*?)<\/\1>|<img\b[^>]*>/gi))
    .flatMap((match) => {
      const tag = match[1]?.toLowerCase();
      const html = match[0];

      if (tag === "figure" || !tag) {
        const imageBlock = imageBlockFromHtml(html);
        return imageBlock ? [imageBlock] : [];
      }

      const images = imageBlocksFromHtml(match[2]);
      const text = stripHtml(removeImages(match[2]));

      if (!text || isTableOfContentsText(text)) {
        return images;
      }

      return [
        ...images,
        {
          text,
          type: tag.startsWith("h") ? "heading" : "paragraph",
        } satisfies ArticleBlock,
      ];
    })
    .filter((block): block is ArticleBlock => Boolean(block));

  if (blocks.length) {
    return blocks;
  }

  const fallback = stripHtml(content || post?.excerpt.rendered);
  return fallback ? [{ text: fallback, type: "paragraph" }] : [];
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

function firstParagraph(html?: string) {
  return html?.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[0];
}

function removeTableOfContents(html: string) {
  return html
    .replace(/<div\b[^>]*\bid=(["'])ez-toc-container\1[^>]*>[\s\S]*?<\/nav>\s*<\/div>\s*<\/div>/gi, "")
    .replace(/<div\b[^>]*\bid=(["'])ez-toc-container\1[^>]*>[\s\S]*?<\/nav>\s*<\/div>/gi, "")
    .replace(/<div\b[^>]*\bclass=(["'])[^"']*\bez-toc-[^"']*\1[^>]*>[\s\S]*?<\/div>/gi, "");
}

function hasExplicitSubtitle(post?: WpPost) {
  const subtitle = typeof post?.subtitle === "string" ? post.subtitle : post?.subtitle?.rendered;
  return Boolean(stripHtml(subtitle ?? post?.acf?.subtitle));
}

function removeSubtitleParagraph(html: string, subtitle: string, hasExplicit: boolean) {
  const first = firstParagraph(html);
  if (!first) {
    return html;
  }

  if (!hasExplicit || stripHtml(first) === subtitle) {
    return html.replace(first, "");
  }

  return html;
}

function isTableOfContentsText(text: string) {
  return text === "Table of Contents" || text === "Toggle";
}

function imageBlocksFromHtml(html: string) {
  return Array.from(html.matchAll(/<img\b[^>]*>/gi))
    .map((match) => imageBlockFromHtml(match[0]))
    .filter((block): block is ImageArticleBlock => Boolean(block));
}

function imageBlockFromHtml(html: string): ImageArticleBlock | null {
  const image = html.match(/<img\b[^>]*>/i)?.[0];
  if (!image) {
    return null;
  }

  const source = imageAttribute(image, "src");
  if (!source) {
    return null;
  }

  const width = Number(imageAttribute(image, "width"));
  const height = Number(imageAttribute(image, "height"));
  const caption = stripHtml(html.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1]);
  const aspectRatio = width > 0 && height > 0 ? width / height : undefined;

  return {
    alt: stripHtml(imageAttribute(image, "alt")),
    aspectRatio,
    caption: caption || undefined,
    source: decodeEntities(source),
    type: "image",
  };
}

function imageAttribute(html: string, attribute: string) {
  const pattern = new RegExp(`${attribute}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i");
  return decodeEntities(html.match(pattern)?.[2] ?? "");
}

function removeImages(html: string) {
  return html.replace(/<img\b[^>]*>/gi, "");
}
