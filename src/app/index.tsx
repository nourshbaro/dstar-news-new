import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { BriefingSearchBar } from "@/components/BriefingSearchBar";
import { CategoryRail } from "@/components/CategoryRail";
import { EditionDatePicker } from "@/components/EditionDatePicker";
import { ErrorBanner, LoadingState } from "@/components/StatusStates";
import { layout } from "@/constants/theme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { ArticleScreen } from "@/screens/ArticleScreen";
import { BriefingScreen } from "@/screens/BriefingScreen";
import { EpaperScreen } from "@/screens/EpaperScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { TVScreen, TVWatchScreen } from "@/screens/TVScreen";
import { useCategoryFeed } from "@/hooks/useCategoryFeed";
import { useDeepLinkedPost } from "@/hooks/useDeepLinkedPost";
import { toEpaperDateString, useEpaper } from "@/hooks/useEpaper";
import { useHomeFeed } from "@/hooks/useHomeFeed";
import { useThemePreference } from "@/hooks/useThemePreference";
import { useTvPlaylist } from "@/hooks/useTvPlaylist";
import {
  oneSignalConfigured,
  requestNotificationPermission,
} from "@/services/notifications";
import { TabKey } from "@/types/navigation";
import { postExcerpt, postTitle, stripHtml } from "@/utils/content";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

export default function Index() {
  const { theme, themeName, toggleTheme } = useThemePreference();
  const responsive = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const bottomNavOffset = Platform.OS === "web" ? 14 : Math.max(14, insets.bottom + 8);
  const bottomNavSpace = layout.bottomNavHeight + bottomNavOffset + 16;
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reportError = useCallback((message: string) => {
    setError(message);
  }, []);
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const { categories, loadHome, loading, posts } = useHomeFeed({ onError: reportError });
  const {
    categoryLoading,
    categoryPosts,
    openCategory,
    refreshCategory,
    selectedCategory,
    transitionDirection,
  } = useCategoryFeed({ categories, onError: reportError, onStart: clearError, setActiveTab });
  const epaper = useEpaper({ onError: reportError, onStart: clearError });
  const tv = useTvPlaylist({ onError: reportError, onStart: clearError });
  const {
    closePost,
    detailLoading,
    detailPost,
    openPost,
    refreshPost,
    selectedPostId,
  } = useDeepLinkedPost({ onError: reportError, onStart: clearError, setActiveTab, setRefreshing });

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

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const refreshTasks: Promise<unknown>[] = [loadHome()];

      if (selectedCategory) {
        refreshTasks.push(refreshCategory());
      }

      if (epaper.selectedDate) {
        refreshTasks.push(epaper.refreshEdition());
      }

      if (activeTab === "epaper") {
        refreshTasks.push(epaper.refreshDates());
      }

      if (activeTab === "tv" || tv.loaded) {
        refreshTasks.push(tv.loadPlaylist());
      }

      await Promise.all(refreshTasks);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Could not refresh news.");
    } finally {
      setRefreshing(false);
    }
  }, [activeTab, epaper, loadHome, refreshCategory, selectedCategory, tv]);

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
    if (tab === "tv" && !tv.loaded && !tv.loading) {
      setError(null);
      void tv.loadPlaylist();
    }
    if (tab === "epaper" && !epaper.dates.length && !epaper.datesLoading) {
      setError(null);
      void epaper.loadDates(!epaper.selectedDate);
    }
  };

  if (selectedPostId) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
        <ArticleScreen
          error={error}
          loading={detailLoading}
          onBack={closePost}
          onRefresh={() => void refreshPost(selectedPostId)}
          onRetry={() => {
            setError(null);
            void openPost(selectedPostId);
          }}
          post={detailPost}
          refreshing={refreshing}
          theme={theme}
        />
      </SafeAreaView>
    );
  }

  if (tv.selectedVideo) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
        <TVWatchScreen
          onBack={() => {
            tv.setSelectedVideo(null);
          }}
          onRefresh={() => void refresh()}
          refreshing={refreshing}
          theme={theme}
          video={tv.selectedVideo}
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
            {
              paddingBottom: bottomNavSpace,
              paddingHorizontal: responsive.contentPadding,
            },
          ]}
          refreshControl={
            <RefreshControl
              colors={[theme.accent]}
              onRefresh={refresh}
              refreshing={refreshing}
              tintColor={theme.accent}
            />
          }
          onMomentumScrollEnd={activeTab === "epaper" ? epaper.stopScrolling : undefined}
          onScroll={activeTab === "epaper" ? epaper.markScrolling : undefined}
          onScrollBeginDrag={activeTab === "epaper" ? epaper.markScrolling : undefined}
          onScrollEndDrag={activeTab === "epaper" ? epaper.markScrolling : undefined}
          scrollEventThrottle={activeTab === "epaper" ? 80 : undefined}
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
                onSelect={(category) => {
                  setError(null);
                  void openCategory(category);
                }}
                selectedId={selectedCategory?.id}
                theme={theme}
              />
            ) : null}

            {activeTab === "briefing" ? (
              <BriefingSearchBar query={query} setQuery={setQuery} theme={theme} />
            ) : null}

            {activeTab === "epaper" ? (
              <EditionDatePicker
                availableDates={epaper.dates}
                key={epaper.selectedDate ? toEpaperDateString(epaper.selectedDate) : epaper.dates[0] ?? "epaper"}
                loading={epaper.datesLoading}
                onClearDate={epaper.clearEditionDate}
                onSelectDate={(date) => {
                  setError(null);
                  void epaper.loadEditionDate(date);
                }}
                selectedDate={epaper.selectedDate}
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
              onOpenPost={(id) => {
                setError(null);
                void openPost(id);
              }}
              selectedCategory={selectedCategory}
              theme={theme}
              transitionDirection={transitionDirection}
            />
          ) : null}

          {!loading && activeTab === "briefing" ? (
            <BriefingScreen
              categories={categories}
              onOpenCategory={(category) => {
                setError(null);
                void openCategory(category);
              }}
              onOpenPost={(id) => {
                setError(null);
                void openPost(id);
              }}
              posts={searchedPosts}
              theme={theme}
            />
          ) : null}

          {activeTab === "tv" ? (
            <TVScreen
              loading={tv.loading}
              onLoadMore={tv.nextPageToken ? () => void tv.loadPlaylist(tv.nextPageToken) : undefined}
              onOpenVideo={tv.setSelectedVideo}
              theme={theme}
              videos={tv.videos}
            />
          ) : null}

          {!loading && activeTab === "epaper" ? (
            <EpaperScreen
              edition={epaper.edition}
              loading={epaper.dailyLoading}
              selectedDate={epaper.selectedDate}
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
      {activeTab === "epaper" && epaper.edition?.found && epaper.edition.html ? (
        <View
          pointerEvents={epaper.scrolling ? "none" : "box-none"}
          style={[styles.epaperExportWrap, { bottom: layout.bottomNavHeight + bottomNavOffset + 8 }]}
        >
          <Pressable
            accessibilityLabel={Platform.OS === "web" ? "Save e-paper as PDF" : "Download e-paper PDF"}
            accessibilityRole="button"
            disabled={!epaper.canExport}
            onPress={() => void epaper.exportPdf()}
            style={({ pressed }) => [
              styles.epaperExportButton,
              epaper.scrolling ? styles.epaperExportButtonHidden : null,
              !epaper.canExport ? styles.epaperExportButtonDisabled : null,
              pressed && epaper.canExport ? styles.epaperExportButtonPressed : null,
            ]}
          >
            {epaper.exporting ? (
              <View style={styles.epaperExportContent}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.epaperExportText}>SAVING</Text>
              </View>
            ) : (
              <View style={styles.epaperExportContent}>
                <Text style={styles.epaperExportText}>{Platform.OS === "web" ? "SAVE as PDF" : "DOWNLOAD as PDF"}</Text>
                <SymbolView
                  name={{ android: "article", ios: "newspaper.fill", web: "newspaper" }}
                  size={19}
                  tintColor="#FFFFFF"
                />
              </View>
            )}
          </Pressable>
        </View>
      ) : null}
      <BottomNav
        activeTab={activeTab}
        bottomOffset={bottomNavOffset}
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
  content: {},
  epaperExportWrap: {
    alignItems: "center",
    left: 0,
    pointerEvents: "box-none",
    position: Platform.OS === "web" ? ("fixed" as "absolute") : "absolute",
    right: 0,
    zIndex: 1001,
  },
  epaperExportButton: {
    alignItems: "center",
    backgroundColor: "#303033",
    borderRadius: 999,
    elevation: 10,
    justifyContent: "center",
    minHeight: 48,
    minWidth: 196,
    paddingHorizontal: 22,
    paddingVertical: 12,
    shadowColor: "#000000",
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.34,
    shadowRadius: 18,
  },
  epaperExportButtonDisabled: {
    opacity: 0.62,
  },
  epaperExportButtonHidden: {
    opacity: 0,
    transform: [{ translateY: 18 }, { scale: 0.96 }],
  },
  epaperExportButtonPressed: {
    opacity: 0.88,
    transform: [{ translateY: 2 }, { scale: 0.985 }],
  },
  epaperExportContent: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
  },
  epaperExportText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
});
