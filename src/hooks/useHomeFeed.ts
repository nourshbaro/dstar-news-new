import { fetchCategories, fetchPosts } from "@/services/wordpress";
import { WpCategory, WpPost } from "@/types/wordpress";
import { useCallback, useEffect, useMemo, useState } from "react";

type UseHomeFeedOptions = {
  onError: (message: string) => void;
};

export function useHomeFeed({ onError }: UseHomeFeedOptions) {
  const [posts, setPosts] = useState<WpPost[]>([]);
  const [categories, setCategories] = useState<WpCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHome = useCallback(async () => {
    const [nextPosts, nextCategories] = await Promise.all([fetchPosts(), fetchCategories()]);
    setPosts(nextPosts);
    setCategories(nextCategories.filter((category) => category.count > 0));
  }, []);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [nextPosts, nextCategories] = await Promise.all([fetchPosts(), fetchCategories()]);
        if (!mounted) {
          return;
        }
        setPosts(nextPosts);
        setCategories(nextCategories.filter((category) => category.count > 0));
      } catch (nextError) {
        if (mounted) {
          onError(nextError instanceof Error ? nextError.message : "Could not load news.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [onError]);

  const value = useMemo(
    () => ({
      categories,
      loadHome,
      loading,
      posts,
    }),
    [categories, loadHome, loading, posts],
  );

  return value;
}
