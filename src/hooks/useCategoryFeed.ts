import { fetchPostsByCategory } from "@/services/wordpress";
import { TabKey } from "@/types/navigation";
import { WpCategory, WpPost } from "@/types/wordpress";
import { useCallback, useRef, useState } from "react";

type UseCategoryFeedOptions = {
  categories: WpCategory[];
  onError: (message: string) => void;
  onStart?: () => void;
  setActiveTab: (tab: TabKey) => void;
};

export function useCategoryFeed({ categories, onError, onStart, setActiveTab }: UseCategoryFeedOptions) {
  const [categoryPosts, setCategoryPosts] = useState<WpPost[]>([]);
  const [categoryCache, setCategoryCache] = useState<Record<number, WpPost[]>>({});
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<WpCategory | null>(null);
  const [transitionDirection, setTransitionDirection] = useState<1 | -1>(1);
  const categoryRequestId = useRef(0);

  const getCategoryIndex = useCallback(
    (category: WpCategory | null) => {
      if (!category) {
        return 0;
      }

      const index = categories.findIndex((item) => item.id === category.id);
      return index >= 0 ? index + 1 : 0;
    },
    [categories],
  );

  const openCategory = useCallback(async (category: WpCategory | null) => {
    const currentIndex = getCategoryIndex(selectedCategory);
    const nextIndex = getCategoryIndex(category);
    if (currentIndex === nextIndex) {
      return;
    }

    onStart?.();
    categoryRequestId.current += 1;
    const requestId = categoryRequestId.current;

    setTransitionDirection(nextIndex >= currentIndex ? 1 : -1);
    setSelectedCategory(category);
    setActiveTab("home");

    if (!category) {
      setCategoryLoading(false);
      setCategoryPosts([]);
      return;
    }

    const cachedPosts = categoryCache[category.id];
    if (cachedPosts) {
      setCategoryLoading(false);
      setCategoryPosts(cachedPosts);
      return;
    }

    setCategoryLoading(true);
    setCategoryPosts([]);
    try {
      const nextPosts = await fetchPostsByCategory(category.id);
      if (requestId !== categoryRequestId.current) {
        return;
      }
      setCategoryCache((current) => ({ ...current, [category.id]: nextPosts }));
      setCategoryPosts(nextPosts);
    } catch (nextError) {
      if (requestId === categoryRequestId.current) {
        onError(nextError instanceof Error ? nextError.message : "Could not load this section.");
      }
    } finally {
      if (requestId === categoryRequestId.current) {
        setCategoryLoading(false);
      }
    }
  }, [categoryCache, getCategoryIndex, onError, onStart, selectedCategory, setActiveTab]);

  const refreshCategory = useCallback(async () => {
    if (!selectedCategory) {
      return;
    }

    const nextCategoryPosts = await fetchPostsByCategory(selectedCategory.id);
    setCategoryPosts(nextCategoryPosts);
    setCategoryCache((current) => ({
      ...current,
      [selectedCategory.id]: nextCategoryPosts,
    }));
  }, [selectedCategory]);

  return {
    categoryLoading,
    categoryPosts,
    openCategory,
    refreshCategory,
    selectedCategory,
    transitionDirection,
  };
}
