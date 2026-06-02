import { EditionDatePicker } from "@/components/EditionDatePicker";
import { EpaperPreview } from "@/components/EpaperPreview";
import { EmptyState, LoadingState } from "@/components/StatusStates";
import { SerifText } from "@/components/Themed";
import { AppTheme } from "@/constants/theme";
import { ResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpPost } from "@/types/wordpress";
import { StyleSheet, Text, View } from "react-native";

export function EpaperScreen({
  lead,
  layout,
  loading,
  onSelectDate,
  posts,
  selectedDate,
  theme,
}: {
  lead?: WpPost;
  layout: ResponsiveLayout;
  loading: boolean;
  onSelectDate: (date: Date) => void;
  posts: WpPost[];
  selectedDate: Date;
  theme: AppTheme;
}) {
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <SerifText style={[styles.title, { color: theme.text }]}>E-Paper</SerifText>
        <Text style={[styles.calendarIcon, { color: theme.text }]}>▣</Text>
      </View>

      <EditionDatePicker onSelectDate={onSelectDate} selectedDate={selectedDate} theme={theme} />

      {loading ? <LoadingState label="Loading selected edition..." theme={theme} /> : null}
      {!loading && !posts.length ? (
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  calendarIcon: {
    fontSize: 20,
    fontWeight: "900",
    position: "absolute",
    right: 2,
  },
});
