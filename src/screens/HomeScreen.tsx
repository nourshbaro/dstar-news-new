import { AppTheme } from "@/constants/theme";
import { EmptyState } from "@/components/StatusStates";
import { SectionTitle } from "@/components/SectionTitle";
import { ArticleRow, CompactStory, FeatureCard, LeadStory, TickerStory } from "@/components/StoryCards";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpCategory, WpPost } from "@/types/wordpress";
import { stripHtml } from "@/utils/content";
import { useEffect, useState } from "react";
import { Animated, Easing, ScrollView, StyleSheet, View } from "react-native";

export function HomeScreen({
  categories,
  feed,
  feedKey,
  isCategoryLoading,
  lead,
  onOpenPost,
  selectedCategory,
  theme,
  transitionDirection,
}: {
  categories: WpCategory[];
  feed: WpPost[];
  feedKey: string;
  isCategoryLoading: boolean;
  lead?: WpPost;
  onOpenPost: (id: number) => void;
  selectedCategory: WpCategory | null;
  theme: AppTheme;
  transitionDirection: 1 | -1;
}) {
  const responsive = useResponsiveLayout();
  const topCount = responsive.isWide ? 5 : 4;
  const topStories = feed.slice(1, 1 + topCount);
  const breakingBriefs = feed.slice(1 + topCount, 6 + topCount);
  const watchList = feed.slice(6 + topCount, 12 + topCount);
  const latestBriefing = feed.slice(12 + topCount, 18 + topCount);
  const [pageProgress] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (isCategoryLoading) {
      return;
    }

    pageProgress.setValue(0);
    Animated.timing(pageProgress, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [feedKey, isCategoryLoading, pageProgress]);

  const pageStyle = {
    opacity: pageProgress,
    transform: [
      {
        translateX: pageProgress.interpolate({
          inputRange: [0, 1],
          outputRange: [transitionDirection * 36, 0],
        }),
      },
    ],
  };

  return (
    <View>
      {isCategoryLoading ? <HomeSkeleton theme={theme} /> : null}
      {!isCategoryLoading ? (
        <Animated.View style={pageStyle}>
          {!lead && !topStories.length ? (
            <EmptyState label="No stories are available in this section yet." theme={theme} />
          ) : null}

          {lead || topStories.length ? (
            <View style={[styles.heroGrid, responsive.isWide && styles.heroGridWide]}>
              {lead ? (
                <View style={styles.leadPane}>
                  <LeadStory onOpen={onOpenPost} post={lead} theme={theme} />
                </View>
              ) : null}

              {topStories.length ? (
                <View style={styles.topPane}>
                  <SectionTitle
                    label={selectedCategory ? stripHtml(selectedCategory.name) : "Top Stories"}
                    theme={theme}
                  />
                  <View style={[styles.list, { borderTopColor: theme.line }]}>
                    {topStories.map((post) => (
                      <CompactStory key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}

          {breakingBriefs.length ? (
            <>
              <SectionTitle action="Live" label="Breaking Briefs" theme={theme} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={[
                  styles.rail,
                  {
                    marginHorizontal: -responsive.contentPadding,
                    paddingHorizontal: responsive.contentPadding,
                  },
                ]}
              >
                {breakingBriefs.map((post) => (
                  <TickerStory key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
                ))}
              </ScrollView>
            </>
          ) : null}

          {watchList.length ? (
            <>
              <SectionTitle label="Move to Watch" theme={theme} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={[
                  styles.rail,
                  {
                    marginHorizontal: -responsive.contentPadding,
                    paddingHorizontal: responsive.contentPadding,
                  },
                ]}
              >
                {watchList.map((post) => (
                  <FeatureCard key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
                ))}
              </ScrollView>
            </>
          ) : null}

          {latestBriefing.length ? (
            <>
              <SectionTitle label="Latest Briefing" theme={theme} />
              {latestBriefing.map((post) => (
                <ArticleRow key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
              ))}
            </>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}
function HomeSkeleton({ theme }: { theme: AppTheme }) {
  return (
    <View style={styles.skeleton}>
      <View style={[styles.skeletonHero, { backgroundColor: theme.panelAlt, borderColor: theme.line }]}>
        <View style={[styles.skeletonImage, { backgroundColor: theme.imageBg }]} />
        <View style={styles.skeletonCopy}>
          <View style={[styles.skeletonLineTiny, { backgroundColor: theme.line }]} />
          <View style={[styles.skeletonLineStrong, { backgroundColor: theme.line }]} />
          <View style={[styles.skeletonLineStrongShort, { backgroundColor: theme.line }]} />
          <View style={[styles.skeletonLine, { backgroundColor: theme.line }]} />
          <View style={[styles.skeletonLineShort, { backgroundColor: theme.line }]} />
        </View>
      </View>

      <View style={styles.skeletonRows}>
        {[0, 1, 2, 3].map((item) => (
          <View key={item} style={[styles.skeletonRow, { borderBottomColor: theme.line }]}>
            <View style={styles.skeletonRowCopy}>
              <View style={[styles.skeletonLineTiny, { backgroundColor: theme.line }]} />
              <View style={[styles.skeletonLineStrong, { backgroundColor: theme.line }]} />
              <View style={[styles.skeletonLine, { backgroundColor: theme.line }]} />
            </View>
            <View style={[styles.skeletonThumb, { backgroundColor: theme.imageBg }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderTopWidth: 1,
  },
  heroGrid: {
    gap: 16,
  },
  heroGridWide: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  leadPane: {
    flex: 1.25,
  },
  topPane: {
    flex: 1,
  },
  rail: {
    flexGrow: 0,
  },
  skeleton: {
    paddingTop: 14,
  },
  skeletonHero: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  skeletonImage: {
    height: 228,
    width: "100%",
  },
  skeletonCopy: {
    gap: 9,
    padding: 14,
  },
  skeletonLineTiny: {
    borderRadius: 999,
    height: 8,
    width: 86,
  },
  skeletonLineStrong: {
    borderRadius: 999,
    height: 18,
    width: "88%",
  },
  skeletonLineStrongShort: {
    borderRadius: 999,
    height: 18,
    width: "68%",
  },
  skeletonLine: {
    borderRadius: 999,
    height: 11,
    width: "92%",
  },
  skeletonLineShort: {
    borderRadius: 999,
    height: 11,
    width: "62%",
  },
  skeletonRows: {
    marginTop: 18,
  },
  skeletonRow: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingVertical: 13,
  },
  skeletonRowCopy: {
    flex: 1,
    gap: 8,
  },
  skeletonThumb: {
    borderRadius: 4,
    height: 64,
    width: 84,
  },
});
