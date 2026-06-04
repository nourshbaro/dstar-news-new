export type WpCategory = {
  id: number;
  count: number;
  name: string;
  slug: string;
};

export type WpMedia = {
  alt_text?: string;
  caption?: { rendered?: string };
  title?: { rendered?: string };
  source_url?: string;
  media_details?: {
    sizes?: Record<string, { source_url?: string }>;
  };
};

export type WpAuthor = {
  id: number;
  name: string;
};

export type WpTerm = {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
};

export type WpPost = {
  id: number;
  author?: number;
  date: string;
  link: string;
  title: { rendered: string };
  subtitle?: string | { rendered?: string };
  excerpt: { rendered: string };
  content?: { rendered: string };
  acf?: {
    subtitle?: string;
  };
  categories: number[];
  _embedded?: {
    author?: WpAuthor[];
    "wp:featuredmedia"?: WpMedia[];
    "wp:term"?: WpTerm[][];
  };
};

export type WpEpaperDatesResponse = {
  dates: string[];
};

export type WpEpaperEdition = {
  date: string;
  found: boolean;
  count: number;
  title: string;
  html: string;
};
