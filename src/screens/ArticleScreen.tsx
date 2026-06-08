import { ErrorBanner, LoadingState } from "@/components/StatusStates";
import { SerifText } from "@/components/Themed";
import { AppTheme } from "@/constants/theme";
import { useResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpPost } from "@/types/wordpress";
import {
  formatDate,
  postArticleBlocks,
  postAuthor,
  postImage,
  postImageAlt,
  postSubtitle,
  postTerms,
  postTitle,
} from "@/utils/content";
import { Image } from "expo-image";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

export function ArticleScreen({
  error,
  loading,
  onBack,
  onRefresh,
  onRetry,
  post,
  refreshing = false,
  theme,
}: {
  error: string | null;
  loading: boolean;
  onBack: () => void;
  onRefresh?: () => void;
  onRetry: () => void;
  post: WpPost | null;
  refreshing?: boolean;
  theme: AppTheme;
}) {
  const image = postImage(post ?? undefined);
  const author = postAuthor(post ?? undefined);
  const categories = postTerms(post ?? undefined, "category");
  const categoryLabel = categories.map((item) => item.name).join(", ");
  const responsive = useResponsiveLayout();
  const subtitle = postSubtitle(post ?? undefined);
  const articleBlocks = postArticleBlocks(post ?? undefined);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        {
          backgroundColor: theme.bg,
          paddingHorizontal: responsive.contentPadding,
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
      <View style={[styles.articleShell, { maxWidth: responsive.isTablet ? 820 : 680 }]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={[styles.back, { backgroundColor: theme.panelAlt }]}>
          <Text style={[styles.backText, { color: theme.text }]}>‹ Back</Text>
        </Pressable>
        {/* <SerifText style={[styles.brand, { color: theme.text }]}>THE DIGITAL STAR</SerifText> */}
      </View>

      {loading ? <LoadingState label="Opening story..." theme={theme} /> : null}
      {error && !loading ? <ErrorBanner message={error} onRetry={onRetry} theme={theme} /> : null}

      {post && !loading ? (
        <View>
          <Text style={[styles.meta, { color: theme.accent }]}>
            {[categoryLabel, formatDate(post.date)].filter(Boolean).join(" | ")}
          </Text>
          <SerifText style={[styles.title, { color: theme.text }]}>{postTitle(post)}</SerifText>
          {subtitle ? <Text style={[styles.subtitle, { color: theme.muted }]}>{subtitle}</Text> : null}
          {categories.length ? (
            <View style={styles.actions}>
              {categories.map((item) => (
                <View key={item.id} style={[styles.action, { backgroundColor: theme.panel, borderColor: theme.line }]}>
                  <Text style={[styles.actionText, { color: theme.text }]}>{item.name}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {image ? (
            <Image
              accessibilityLabel={postImageAlt(post)}
              cachePolicy="memory-disk"
              contentFit="cover"
              source={image}
              style={[styles.image, { backgroundColor: theme.imageBg }]}
              transition={250}
            />
          ) : null}
          {author ? <Text style={[styles.byline, { color: theme.muted }]}>By {author}</Text> : null}
          <View style={styles.articleBlocks}>
            {articleBlocks.map((block, index) => {
              if (block.type === "heading") {
                return (
                <SerifText key={`${block.type}-${index}`} style={[styles.articleHeading, { color: theme.text }]}>
                  {block.text}
                </SerifText>
                );
              }

              if (block.type === "image") {
                return (
                  <View key={`${block.type}-${block.source}-${index}`} style={styles.inlineImageBlock}>
                    <Image
                      accessibilityLabel={block.alt || postTitle(post)}
                      cachePolicy="memory-disk"
                      contentFit="cover"
                      source={block.source}
                      style={[
                        styles.inlineImage,
                        {
                          aspectRatio: block.aspectRatio ?? 4 / 3,
                          backgroundColor: theme.imageBg,
                        },
                      ]}
                      transition={250}
                    />
                    {block.caption ? (
                      <Text style={[styles.caption, { color: theme.muted }]}>{block.caption}</Text>
                    ) : null}
                  </View>
                );
              }

              return (
                <Text key={`${block.type}-${index}`} style={[styles.article, { color: theme.text }]}>
                  {block.text}
                </Text>
              );
            })}
          </View>
        </View>
      ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 36,
    paddingTop: 16,
  },
  articleShell: {
    alignSelf: "center",
    width: "100%",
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
  meta: {
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 24,
    marginTop: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  action: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: {
    fontSize: 11,
    fontWeight: "900",
  },
  image: {
    borderRadius: 8,
    height: 244,
    marginTop: 18,
    width: "100%",
  },
  byline: {
    fontSize: 12,
    fontWeight: "800",
    marginTop: 12,
  },
  articleBlocks: {
    marginTop: 12,
  },
  article: {
    fontSize: 17,
    lineHeight: 27,
    marginTop: 10,
  },
  inlineImageBlock: {
    marginTop: 18,
  },
  inlineImage: {
    borderRadius: 8,
    width: "100%",
  },
  caption: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
    marginTop: 8,
  },
  articleHeading: {
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 29,
    marginTop: 24,
  },
});
