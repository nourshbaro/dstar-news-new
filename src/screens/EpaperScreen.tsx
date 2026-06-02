import { EpaperPreview } from "@/components/EpaperPreview";
import { EmptyState, LoadingState } from "@/components/StatusStates";
import { AppTheme } from "@/constants/theme";
import { ResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpPost } from "@/types/wordpress";
import { StyleSheet, View } from "react-native";

export function EpaperScreen({
  lead,
  layout,
  loading,
  posts,
  selectedDate,
  theme,
}: {
  lead?: WpPost;
  layout: ResponsiveLayout;
  loading: boolean;
  posts: WpPost[];
  selectedDate: Date | null;
  theme: AppTheme;
}) {
  return (
    <View style={styles.screen}>
      {selectedDate && loading ? <LoadingState label="Loading selected edition..." theme={theme} /> : null}
      {selectedDate && !loading && !posts.length ? (
        <EmptyState label="No e-paper edition is available for this date." theme={theme} />
      ) : null}
      {!loading && posts.length ? (
        <EpaperPreview
          lead={lead}
          layout={layout}
          posts={posts}
          selectedDate={selectedDate}
          theme={theme}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: 0,
  },
});
