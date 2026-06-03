export type TvVideo = {
  videoId: string;
  title: string;
  thumbnail: string;
  published: string;
};

export type PlaylistResponse = {
  items: TvVideo[];
  nextPageToken: string | null;
  totalResults: number;
};
