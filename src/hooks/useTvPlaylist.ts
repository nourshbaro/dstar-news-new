import { fetchPlaylist } from "@/services/wordpress";
import { TvVideo } from "@/types/tv";
import { useCallback, useState } from "react";

type UseTvPlaylistOptions = {
  onError: (message: string) => void;
  onStart?: () => void;
};

export function useTvPlaylist({ onError, onStart }: UseTvPlaylistOptions) {
  const [videos, setVideos] = useState<TvVideo[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<TvVideo | null>(null);

  const loadPlaylist = useCallback(async (pageToken?: string | null) => {
    onStart?.();
    setLoading(true);

    try {
      const nextPlaylist = await fetchPlaylist(pageToken);
      setVideos((current) =>
        pageToken ? [...current, ...nextPlaylist.items] : nextPlaylist.items,
      );
      setNextPageToken(nextPlaylist.nextPageToken);
      setLoaded(true);
    } catch (nextError) {
      onError(nextError instanceof Error ? nextError.message : "Could not load DSTAR TV.");
    } finally {
      setLoading(false);
    }
  }, [onError, onStart]);

  return {
    loadPlaylist,
    loaded,
    loading,
    nextPageToken,
    selectedVideo,
    setSelectedVideo,
    videos,
  };
}
