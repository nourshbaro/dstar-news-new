import {
  subscribeToNotificationPostOpen,
} from "@/services/notifications";
import { fetchPost } from "@/services/wordpress";
import { TabKey } from "@/types/navigation";
import { WpPost } from "@/types/wordpress";
import { extractPostIdFromUrl } from "@/utils/deepLinks";
import * as Linking from "expo-linking";
import { useCallback, useEffect, useState } from "react";

type UseDeepLinkedPostOptions = {
  onError: (message: string) => void;
  onStart?: () => void;
  setActiveTab: (tab: TabKey) => void;
  setRefreshing: (refreshing: boolean) => void;
};

export function useDeepLinkedPost({
  onError,
  onStart,
  setActiveTab,
  setRefreshing,
}: UseDeepLinkedPostOptions) {
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [detailPost, setDetailPost] = useState<WpPost | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const openPost = useCallback(async (id: number) => {
    onStart?.();
    setSelectedPostId(id);
    setDetailLoading(true);
    setDetailPost(null);

    try {
      setDetailPost(await fetchPost(id));
    } catch (nextError) {
      onError(nextError instanceof Error ? nextError.message : "Could not load the story.");
    } finally {
      setDetailLoading(false);
    }
  }, [onError, onStart]);

  const closePost = useCallback(() => {
    setSelectedPostId(null);
    setDetailPost(null);
  }, []);

  const refreshPost = useCallback(async (id: number) => {
    onStart?.();
    setRefreshing(true);

    try {
      setDetailPost(await fetchPost(id));
    } catch (nextError) {
      onError(nextError instanceof Error ? nextError.message : "Could not refresh the story.");
    } finally {
      setRefreshing(false);
    }
  }, [onError, onStart, setRefreshing]);

  useEffect(() => {
    return subscribeToNotificationPostOpen((postId) => {
      setActiveTab("home");
      void openPost(postId);
    });
  }, [openPost, setActiveTab]);

  useEffect(() => {
    const openUrl = (url: string | null) => {
      if (!url) {
        return;
      }

      const postId = extractPostIdFromUrl(url);
      if (!postId) {
        return;
      }

      setActiveTab("home");
      void openPost(postId);
    };

    void Linking.getInitialURL().then(openUrl).catch(() => {
      return;
    });

    const subscription = Linking.addEventListener("url", (event) => {
      openUrl(event.url);
    });

    return () => {
      subscription.remove();
    };
  }, [openPost, setActiveTab]);

  return {
    closePost,
    detailLoading,
    detailPost,
    openPost,
    refreshPost,
    selectedPostId,
  };
}
