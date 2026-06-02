import { SectionTitle } from "@/components/SectionTitle";
import { EmptyState } from "@/components/StatusStates";
import { ArticleRow, CompactStory } from "@/components/StoryCards";
import { SerifText } from "@/components/Themed";
import { AppTheme } from "@/constants/theme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpCategory, WpPost } from "@/types/wordpress";
import { stripHtml } from "@/utils/content";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function BriefingScreen({
  categories,
  onOpenCategory,
  onOpenPost,
  posts,
  theme,
}: {
  categories: WpCategory[];
  onOpenCategory: (category: WpCategory) => void;
  onOpenPost: (id: number) => void;
  posts: WpPost[];
  theme: AppTheme;
}) {
  const responsive = useResponsiveLayout();
  const topPosts = posts.slice(0, 5);
  const remainingPosts = posts.slice(5, 12);

  return (
    <View>
      {!topPosts.length && !remainingPosts.length && !categories.length ? (
        <EmptyState label="No briefing items are available yet." theme={theme} />
      ) : null}

      {topPosts.length || categories.length ? (
        <View style={[styles.grid, responsive.isWide && styles.gridWide]}>
          {topPosts.length ? (
            <View style={styles.gridPane}>
              <SectionTitle action={`${posts.length} found`} label="Briefing" theme={theme} />
              {topPosts.map((post) => (
                <CompactStory key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
              ))}
            </View>
          ) : null}

          {categories.length ? (
            <View style={styles.gridPane}>
              <SectionTitle label="Browse By Section" theme={theme} />
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => onOpenCategory(category)}
                  style={[styles.sectionRow, { borderBottomColor: theme.line }]}
                >
                  <View>
                    <SerifText style={[styles.sectionName, { color: theme.text }]}>
                      {stripHtml(category.name)}
                    </SerifText>
                    <Text style={[styles.sectionCount, { color: theme.muted }]}>
                      {category.count} stories
                    </Text>
                  </View>
                  <Text style={[styles.chevron, { color: theme.faint }]}>{">"}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {remainingPosts.length ? (
        <>
          <SectionTitle label="All Stories" theme={theme} />
          {remainingPosts.map((post) => (
            <ArticleRow key={post.id} onOpen={onOpenPost} post={post} theme={theme} />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  grid: {
    gap: 16,
  },
  gridWide: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  gridPane: {
    flex: 1,
  },
  sectionName: {
    fontSize: 18,
    fontWeight: "900",
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: "800",
    marginTop: 3,
  },
  chevron: {
    fontSize: 16,
    fontWeight: "900",
  },
});
