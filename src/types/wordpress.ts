export type WpCategory = {
  id: number;
  count: number;
  name: string;
  slug: string;
};

export type WpMedia = {
  source_url?: string;
  media_details?: {
    sizes?: Record<string, { source_url?: string }>;
  };
};

export type WpPost = {
  id: number;
  date: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content?: { rendered: string };
  categories: number[];
  _embedded?: {
    "wp:featuredmedia"?: WpMedia[];
  };
};
