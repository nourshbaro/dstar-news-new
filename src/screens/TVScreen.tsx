import { EmptyState, LoadingState } from "@/components/StatusStates";
import { SerifText } from "@/components/Themed";
import YouTubePlayer from "@/components/YouTubePlayer.dom";
import { AppTheme } from "@/constants/theme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { TvVideo } from "@/types/tv";
import { formatDate } from "@/utils/content";
import { Image } from "expo-image";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

const GRID_GAP = 12;

export function TVScreen({
  loading,
  onLoadMore,
  onOpenVideo,
  theme,
  videos,
}: {
  loading: boolean;
  onLoadMore?: () => void;
  onOpenVideo: (video: TvVideo) => void;
  theme: AppTheme;
  videos: TvVideo[];
}) {
  const responsive = useResponsiveLayout();
  const columns = getGridColumns(responsive.width);
  const gridWidth = Math.min(responsive.width, responsive.contentMaxWidth) - responsive.contentPadding * 2;
  const cardWidth = (gridWidth - GRID_GAP * (columns - 1)) / columns;

  if (loading && !videos.length) {
    return <LoadingState label="Loading DSTAR TV..." theme={theme} />;
  }

  if (!videos.length) {
    return <EmptyState label="No videos are available yet." theme={theme} />;
  }

  return (
    <View style={styles.list}>
      <View style={styles.grid}>
        {videos.map((video) => (
          <VideoCard
            cardWidth={cardWidth}
            key={video.videoId}
            onOpenVideo={onOpenVideo}
            theme={theme}
            video={video}
          />
        ))}
      </View>
      {onLoadMore ? (
        <Pressable onPress={onLoadMore} style={[styles.loadMore, { borderColor: theme.line }]}>
          <Text style={[styles.loadMoreText, { color: theme.text }]}>
            {loading ? "Loading..." : "Load More"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function TVWatchScreen({
  onBack,
  onRefresh,
  theme,
  refreshing = false,
  video,
}: {
  onBack: () => void;
  onRefresh?: () => void;
  theme: AppTheme;
  refreshing?: boolean;
  video: TvVideo;
}) {
  const youtubeUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`;
  const responsive = useResponsiveLayout();
  const isWideWatch = responsive.width >= 900 && responsive.isLandscape;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.watchScroll,
        {
          paddingHorizontal: responsive.contentPadding,
          paddingVertical: responsive.isTablet ? 22 : 14,
        },
      ]}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            colors={[theme.accent]}
            onRefresh={onRefresh}
            refreshing={refreshing}
            tintColor={theme.accent}
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.watchContent,
          { maxWidth: isWideWatch ? 1320 : 720 },
        ]}
      >
        <View style={styles.watchTopBar}>
          <Pressable onPress={onBack} style={[styles.backButton, { backgroundColor: theme.panelAlt }]}>
            <Text style={[styles.backText, { color: theme.text }]}>‹ Back</Text>
          </Pressable>
          <Text style={[styles.watchKicker, { color: theme.accent }]}>DSTAR TV</Text>
        </View>

        <View style={[styles.watchLayout, isWideWatch && styles.watchLayoutWide]}>
          <View style={styles.playerColumn}>
            <View style={[styles.playerShell, { backgroundColor: theme.imageBg, borderColor: theme.line }]}>
              <YouTubePlayer
                dom={{
                  allowsFullscreenVideo: true,
                  scrollEnabled: false,
                  style: styles.player,
                }}
                title={video.title}
                videoId={video.videoId}
              />
            </View>
          </View>

          <View
            style={[
              styles.watchDetails,
              isWideWatch && styles.watchDetailsSide,
              { backgroundColor: theme.panel, borderColor: theme.line },
            ]}
          >
            <Text style={[styles.meta, styles.watchMeta, { color: theme.accent }]}>
              {formatDate(video.published)}
            </Text>
            <SerifText style={[styles.watchTitle, { color: theme.text }]}>{video.title}</SerifText>
            {/* <View style={[styles.divider, { backgroundColor: theme.line }]} /> */}
            {/* <Pressable
              onPress={() => void WebBrowser.openBrowserAsync(youtubeUrl)}
              style={[styles.youtubeButton, { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.youtubeButtonText, { color: theme.accentText }]}>
                Open on YouTube
              </Text>
            </Pressable> */}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function VideoCard({
  cardWidth,
  onOpenVideo,
  theme,
  video,
}: {
  cardWidth: number;
  onOpenVideo: (video: TvVideo) => void;
  theme: AppTheme;
  video: TvVideo;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onOpenVideo(video)}
      style={[
        styles.card,
        { width: cardWidth },
        { backgroundColor: theme.panel, borderColor: theme.line },
      ]}
    >
      <View style={[styles.thumbnail, { backgroundColor: theme.imageBg }]}>
        <Image
          accessibilityLabel={video.title}
          cachePolicy="memory-disk"
          contentFit="cover"
          source={video.thumbnail}
          style={styles.fill}
          transition={200}
        />
        <View style={styles.playBadge}>
          <View style={styles.playTriangle} />
        </View>
      </View>
      <View style={styles.cardCopy}>
        <Text style={[styles.meta, styles.cardMeta, { color: theme.accent }]}>
          {formatDate(video.published)}
        </Text>
        <SerifText numberOfLines={3} style={[styles.cardTitle, { color: theme.text }]}>
          {video.title}
        </SerifText>
      </View>
    </Pressable>
  );
}

function getGridColumns(width: number) {
  if (width >= 1180) {
    return 3;
  }

  if (width >= 720) {
    return 2;
  }

  return 1;
}

const styles = StyleSheet.create({
  list: {
    paddingTop: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
  },
  card: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  thumbnail: {
    aspectRatio: 16 / 9,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    height: "100%",
    width: "100%",
  },
  playBadge: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    borderRadius: 999,
    height: 42,
    justifyContent: "center",
    left: "50%",
    marginLeft: -21,
    marginTop: -21,
    position: "absolute",
    top: "50%",
    width: 42,
  },
  playTriangle: {
    borderBottomColor: "transparent",
    borderBottomWidth: 7,
    borderLeftColor: "#FFFFFF",
    borderLeftWidth: 11,
    borderTopColor: "transparent",
    borderTopWidth: 7,
    height: 0,
    marginLeft: 3,
    width: 0,
  },
  cardCopy: {
    padding: 12,
  },
  meta: {
    fontSize: 10,
    fontWeight: "900",
    marginBottom: 5,
    marginTop: 14,
    textTransform: "uppercase",
  },
  cardMeta: {
    marginTop: 0,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 22,
  },
  loadMore: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    paddingVertical: 12,
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: "900",
  },
  watchScroll: {
    flexGrow: 1,
  },
  watchContent: {
    alignSelf: "center",
    width: "100%",
  },
  watchTopBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  watchKicker: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0,
  },
  watchLayout: {
    gap: 14,
  },
  watchLayoutWide: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  playerColumn: {
    flex: 1.9,
    minWidth: 0,
  },
  backButton: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backText: {
    fontSize: 13,
    fontWeight: "900",
  },
  playerShell: {
    aspectRatio: 16 / 9,
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
    width: "100%",
  },
  player: {
    height: "100%",
    width: "100%",
  },
  watchDetails: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 14,
    width: "100%",
  },
  watchDetailsSide: {
    flex: 0.9,
    justifyContent: "flex-start",
    padding: 20,
    width: "auto",
  },
  watchMeta: {
    marginTop: 0,
  },
  watchTitle: {
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 29,
  },
  divider: {
    height: 1,
    marginVertical: 14,
    width: "100%",
  },
  youtubeButton: {
    alignSelf: "flex-start",
    borderRadius: 8,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  youtubeButtonText: {
    fontSize: 13,
    fontWeight: "900",
  },
});
