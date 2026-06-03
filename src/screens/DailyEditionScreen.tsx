import { ArticleRow, LeadStory } from "@/components/StoryCards";
import { SerifText } from "@/components/Themed";
import { AppTheme } from "@/constants/theme";
import { WpPost } from "@/types/wordpress";
import { formatEditionDate } from "@/utils/content";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

export function DailyEditionScreen({
  date,
  onBack,
  onOpenPost,
  onRefresh,
  posts,
  refreshing = false,
  theme,
}: {
  date: Date;
  onBack: () => void;
  onOpenPost: (id: number) => void;
  onRefresh?: () => void;
  posts: WpPost[];
  refreshing?: boolean;
  theme: AppTheme;
}) {
  const lead = posts[0];

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { backgroundColor: theme.bg }]}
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
      <View style={styles.header}>
        <Pressable onPress={onBack} style={[styles.back, { backgroundColor: theme.panelAlt }]}>
          <Text style={[styles.backText, { color: theme.text }]}>‹ E-paper</Text>
        </Pressable>
        <SerifText style={[styles.brand, { color: theme.text }]}>THE DIGITAL STAR</SerifText>
      </View>

      <Text style={[styles.kicker, { color: theme.accent }]}>Daily Edition</Text>
      <SerifText style={[styles.title, { color: theme.text }]}>{formatEditionDate(date)}</SerifText>

      {lead ? <LeadStory onOpen={onOpenPost} post={lead} theme={theme} /> : null}

      <SerifText style={[styles.section, { color: theme.text }]}>All Stories From This Day</SerifText>
      {posts.length ? (
        posts.map((post) => <ArticleRow key={post.id} onOpen={onOpenPost} post={post} theme={theme} />)
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.panel, borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            No stories were found for this date.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  back: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backText: {
    fontSize: 13,
    fontWeight: "900",
  },
  brand: {
    fontSize: 16,
    fontWeight: "900",
  },
  kicker: {
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  title: {
    fontSize: 31,
    fontWeight: "900",
    lineHeight: 38,
    marginTop: 4,
  },
  section: {
    fontSize: 21,
    fontWeight: "900",
    marginBottom: 12,
    marginTop: 26,
  },
  empty: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
