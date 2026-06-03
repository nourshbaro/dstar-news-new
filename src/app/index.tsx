import { AppHeader } from "@/components/AppHeader";
import { BriefingSearchBar } from "@/components/BriefingSearchBar";
import { BottomNav } from "@/components/BottomNav";
import { CategoryRail } from "@/components/CategoryRail";
import { EditionDatePicker } from "@/components/EditionDatePicker";
import { ErrorBanner, LoadingState } from "@/components/StatusStates";
import { layout, ThemeName, themes } from "@/constants/theme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { fetchCategories, fetchPlaylist, fetchPost, fetchPosts, fetchPostsByCategory, fetchPostsByDate } from "@/services/wordpress";
import {
  oneSignalConfigured,
  requestNotificationPermission,
  subscribeToNotificationPostOpen,
} from "@/services/notifications";
import { ArticleScreen } from "@/screens/ArticleScreen";
import { BriefingScreen } from "@/screens/BriefingScreen";
import { EpaperScreen } from "@/screens/EpaperScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { TVScreen, TVWatchScreen } from "@/screens/TVScreen";
import { TabKey } from "@/types/navigation";
import { TvVideo } from "@/types/tv";
import { WpCategory, WpPost } from "@/types/wordpress";
import { postExcerpt, postTitle, stripHtml } from "@/utils/content";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const THEME_STORAGE_KEY = "dstar.theme";

export default function Index() {
  const systemScheme = useColorScheme();
  const [forcedTheme, setForcedTheme] = useState<ThemeName | null>(null);
  const themeName: ThemeName = forcedTheme ?? (systemScheme === "light" ? "light" : "dark");
  const theme = themes[themeName];
  const responsive = useResponsiveLayout();

  const [posts, setPosts] = useState<WpPost[]>([]);
  const [categories, setCategories] = useState<WpCategory[]>([]);
  const [categoryPosts, setCategoryPosts] = useState<WpPost[]>([]);
  const [categoryCache, setCategoryCache] = useState<Record<number, WpPost[]>>({});
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<WpCategory | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [detailPost, setDetailPost] = useState<WpPost | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [dailyPosts, setDailyPosts] = useState<WpPost[] | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [tvVideos, setTvVideos] = useState<TvVideo[]>([]);
  const [tvNextPageToken, setTvNextPageToken] = useState<string | null>(null);
  const [tvLoading, setTvLoading] = useState(false);
  const [tvLoaded, setTvLoaded] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<TvVideo | null>(null);
  const [query, setQuery] = useState("");
  const [selectedEditionDate, setSelectedEditionDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transitionDirection, setTransitionDirection] = useState<1 | -1>(1);
  const categoryRequestId = useRef(0);

  const visibleFeed = selectedCategory ? categoryPosts : posts;
  const lead = visibleFeed[0] ?? posts[0];

  const searchedPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return posts;
    }

    return posts.filter((post) => {
      const haystack = `${postTitle(post)} ${postExcerpt(post)}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [posts, query]);

  const stickyHeaderIndices =
    activeTab === "home" || activeTab === "briefing" || activeTab === "epaper" ? [1] : undefined;

  useEffect(() => {
    let mounted = true;

    async function loadSavedTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (!mounted) {
          return;
        }

        if (savedTheme === "dark" || savedTheme === "light") {
          setForcedTheme(savedTheme);
        }
      } catch {
        return;
      }
    }

    void loadSavedTheme();

    return () => {
      mounted = false;
    };
  }, []);

  const loadHome = useCallback(async () => {
    const [nextPosts, nextCategories] = await Promise.all([fetchPosts(), fetchCategories()]);
    setPosts(nextPosts);
    setCategories(nextCategories.filter((category) => category.count > 0));
  }, []);

  const loadPlaylist = useCallback(async (pageToken?: string | null) => {
    setTvLoading(true);
    setError(null);

    try {
      const nextPlaylist = await fetchPlaylist(pageToken);
      setTvVideos((current) =>
        pageToken ? [...current, ...nextPlaylist.items] : nextPlaylist.items,
      );
      setTvNextPageToken(nextPlaylist.nextPageToken);
      setTvLoaded(true);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not load DSTAR TV.");
    } finally {
      setTvLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const refreshTasks: Promise<unknown>[] = [loadHome()];

      if (selectedCategory) {
        refreshTasks.push(
          fetchPostsByCategory(selectedCategory.id).then((nextCategoryPosts) => {
            setCategoryPosts(nextCategoryPosts);
            setCategoryCache((current) => ({
              ...current,
              [selectedCategory.id]: nextCategoryPosts,
            }));
          }),
        );
      }

      if (selectedEditionDate) {
        refreshTasks.push(
          fetchPostsByDate(selectedEditionDate).then((nextDailyPosts) => {
            setDailyPosts(nextDailyPosts);
          }),
        );
      }

      if (activeTab === "tv" || tvLoaded) {
        refreshTasks.push(loadPlaylist());
      }

      await Promise.all(refreshTasks);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not refresh news.");
    } finally {
      setRefreshing(false);
    }
  }, [activeTab, loadHome, loadPlaylist, selectedCategory, selectedEditionDate, tvLoaded]);

  const refreshPost = useCallback(async (id: number) => {
    setRefreshing(true);
    setError(null);

    try {
      setDetailPost(await fetchPost(id));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not refresh the story.");
    } finally {
      setRefreshing(false);
    }
  }, []);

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

    categoryRequestId.current += 1;
    const requestId = categoryRequestId.current;

    setTransitionDirection(nextIndex >= currentIndex ? 1 : -1);
    setSelectedCategory(category);
    setError(null);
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
        setError(nextError instanceof Error ? nextError.message : "Could not load this section.");
      }
    } finally {
      if (requestId === categoryRequestId.current) {
        setCategoryLoading(false);
      }
    }
  }, [categoryCache, getCategoryIndex, selectedCategory]);

  const openPost = useCallback(async (id: number) => {
    setSelectedPostId(id);
    setDetailLoading(true);
    setDetailPost(null);
    setError(null);

    try {
      setDetailPost(await fetchPost(id));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not load the story.");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    return subscribeToNotificationPostOpen((postId) => {
      setActiveTab("home");
      void openPost(postId);
    });
  }, [openPost]);

  useEffect(() => {
    let mounted = true;

    async function requestStartupNotifications() {
      if (!oneSignalConfigured) {
        return;
      }

      try {
        await requestNotificationPermission({ fallbackToSettings: false });
      } catch (nextError) {
        if (mounted) {
          setError(nextError instanceof Error ? nextError.message : "Could not enable notifications.");
        }
      }
    }

    void requestStartupNotifications();

    return () => {
      mounted = false;
    };
  }, []);

  const loadEditionDate = useCallback(async (date: Date) => {
    setSelectedEditionDate(date);
    setDailyLoading(true);
    setError(null);

    try {
      setDailyPosts(await fetchPostsByDate(date));
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not load this edition.");
      setDailyPosts([]);
    } finally {
      setDailyLoading(false);
    }
  }, []);

  const clearEditionDate = useCallback(() => {
    setSelectedEditionDate(null);
    setDailyPosts(null);
    setDailyLoading(false);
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
          setError(nextError instanceof Error ? nextError.message : "Could not load news.");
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
  }, []);

  const toggleTheme = () => {
    setForcedTheme((current) => {
      const currentName = current ?? themeName;
      const nextTheme = currentName === "dark" ? "light" : "dark";
      void AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme).catch(() => {
        return;
      });
      return nextTheme;
    });
  };

  const requestNotifications = async () => {
    setError(null);

    if (!oneSignalConfigured) {
      setError("Add EXPO_PUBLIC_ONESIGNAL_APP_ID to enable OneSignal notifications.");
      return;
    }

    try {
      await requestNotificationPermission({ fallbackToSettings: true });
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not enable notifications.");
    }
  };

  const changeTab = (tab: TabKey) => {
    setActiveTab(tab);
    if (tab === "tv" && !tvLoaded && !tvLoading) {
      void loadPlaylist();
    }
  };

  if (selectedPostId) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
        <ArticleScreen
          error={error}
          loading={detailLoading}
          onBack={() => {
            setSelectedPostId(null);
            setDetailPost(null);
          }}
          onRefresh={() => void refreshPost(selectedPostId)}
          onRetry={() => openPost(selectedPostId)}
          post={detailPost}
          refreshing={refreshing}
          theme={theme}
        />
      </SafeAreaView>
    );
  }

  if (selectedVideo) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
        <TVWatchScreen
          onBack={() => {
            setSelectedVideo(null);
          }}
          onRefresh={() => void refresh()}
          refreshing={refreshing}
          theme={theme}
          video={selectedVideo}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
      <View style={[styles.centered, { maxWidth: responsive.contentMaxWidth }]}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingHorizontal: responsive.contentPadding },
          ]}
          refreshControl={
            <RefreshControl
              colors={[theme.accent]}
              onRefresh={refresh}
              refreshing={refreshing}
              tintColor={theme.accent}
            />
          }
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={stickyHeaderIndices}
        >
          <AppHeader
            section={selectedCategory ? stripHtml(selectedCategory.name) : currentSection(activeTab)}
            theme={theme}
          />

          <View>
            {activeTab === "home" ? (
              <CategoryRail
                categories={categories}
                contentPadding={responsive.contentPadding}
                onSelect={openCategory}
                selectedId={selectedCategory?.id}
                theme={theme}
              />
            ) : null}

            {activeTab === "briefing" ? (
              <BriefingSearchBar query={query} setQuery={setQuery} theme={theme} />
            ) : null}

            {activeTab === "epaper" ? (
              <EditionDatePicker
                onClearDate={clearEditionDate}
                onSelectDate={(date) => void loadEditionDate(date)}
                selectedDate={selectedEditionDate}
                theme={theme}
              />
            ) : null}
          </View>

          {error ? <ErrorBanner message={error} onRetry={refresh} theme={theme} /> : null}
          {loading ? <LoadingState label="Loading The Digital Star News..." theme={theme} /> : null}

          {!loading && activeTab === "home" ? (
            <HomeScreen
              categories={categories}
              feed={visibleFeed}
              feedKey={`${selectedCategory?.id ?? "top"}-${lead?.id ?? "none"}`}
              isCategoryLoading={categoryLoading}
              lead={lead}
              onOpenPost={openPost}
              selectedCategory={selectedCategory}
              theme={theme}
              transitionDirection={transitionDirection}
            />
          ) : null}

          {!loading && activeTab === "briefing" ? (
            <BriefingScreen
              categories={categories}
              onOpenCategory={(category) => void openCategory(category)}
              onOpenPost={openPost}
              posts={searchedPosts}
              theme={theme}
            />
          ) : null}

          {activeTab === "tv" ? (
            <TVScreen
              loading={tvLoading}
              onLoadMore={tvNextPageToken ? () => void loadPlaylist(tvNextPageToken) : undefined}
              onOpenVideo={setSelectedVideo}
              theme={theme}
              videos={tvVideos}
            />
          ) : null}

          {!loading && activeTab === "epaper" ? (
            <EpaperScreen
              lead={selectedEditionDate ? dailyPosts?.[0] : posts[0]}
              layout={responsive}
              loading={dailyLoading}
              posts={selectedEditionDate ? dailyPosts ?? [] : posts}
              selectedDate={selectedEditionDate}
              theme={theme}
            />
          ) : null}

          {!loading && activeTab === "profile" ? (
            <ProfileScreen
              notificationsConfigured={oneSignalConfigured}
              onRequestNotifications={() => void requestNotifications()}
              onToggleTheme={toggleTheme}
              theme={theme}
              themeName={themeName}
            />
          ) : null}
        </ScrollView>

      </View>
      <BottomNav
        activeTab={activeTab}
        maxWidth={responsive.contentMaxWidth - responsive.contentPadding * 2}
        onChange={changeTab}
        theme={theme}
      />
    </SafeAreaView>
  );
}

function currentSection(tab: TabKey) {
  switch (tab) {
    case "briefing":
      return "Briefing";
    case "tv":
      return "TV";
    case "epaper":
      return "E-paper";
    case "profile":
      return "myDST";
    default:
      return "Top Stories";
  }
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  centered: {
    alignSelf: "center",
    flex: 1,
    width: "100%",
  },
  content: {
    paddingBottom: layout.bottomNavHeight + 28,
  },
});
