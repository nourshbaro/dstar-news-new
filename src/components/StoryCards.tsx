import { AppTheme } from "@/constants/theme";
import { WpPost } from "@/types/wordpress";
import { formatDate, postExcerpt, postImage, postImageAlt, postTerms, postTitle } from "@/utils/content";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SerifText } from "./Themed";

type StoryProps = {
  onOpen: (id: number) => void;
  post: WpPost;
  theme: AppTheme;
};

export function LeadStory({ onOpen, post, theme }: StoryProps) {
  const image = postImage(post);
  const meta = storyMeta(post);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onOpen(post.id)}
      style={[styles.lead, { backgroundColor: theme.panel, borderColor: theme.line }]}
    >
      <View style={[styles.leadImageWrap, { backgroundColor: theme.imageBg }]}>
        {image ? (
          <Image
            accessibilityLabel={postImageAlt(post)}
            cachePolicy="memory-disk"
            contentFit="cover"
            source={image}
            style={styles.fill}
            transition={250}
          />
        ) : (
          <Fallback theme={theme} />
        )}
      </View>
      <View style={styles.leadCopy}>
        <Text style={[styles.meta, { color: theme.accent }]}>{meta}</Text>
        <SerifText style={[styles.leadTitle, { color: theme.text }]}>{postTitle(post)}</SerifText>
        <Text numberOfLines={3} style={[styles.excerpt, { color: theme.muted }]}>
          {postExcerpt(post)}
        </Text>
      </View>
    </Pressable>
  );
}

export function CompactStory({ onOpen, post, theme }: StoryProps) {
  return (
    <Pressable
      onPress={() => onOpen(post.id)}
      style={[styles.compact, { borderBottomColor: theme.line }]}
    >
      <View style={styles.compactCopy}>
        <Text style={[styles.meta, { color: theme.accent }]}>{storyMeta(post)}</Text>
        <SerifText numberOfLines={2} style={[styles.compactTitle, { color: theme.text }]}>
          {postTitle(post)}
        </SerifText>
        <Text numberOfLines={1} style={[styles.compactExcerpt, { color: theme.muted }]}>
          {postExcerpt(post)}
        </Text>
      </View>
      <StoryThumb post={post} size="small" theme={theme} />
    </Pressable>
  );
}

export function TickerStory({ onOpen, post, theme }: StoryProps) {
  return (
    <Pressable
      onPress={() => onOpen(post.id)}
      style={[styles.ticker, { backgroundColor: theme.panel, borderColor: theme.line }]}
    >
      <View style={[styles.tickerDot, { backgroundColor: theme.accent }]} />
      <SerifText numberOfLines={2} style={[styles.tickerTitle, { color: theme.text }]}>
        {postTitle(post)}
      </SerifText>
    </Pressable>
  );
}

export function FeatureCard({ onOpen, post, theme }: StoryProps) {
  return (
    <Pressable
      onPress={() => onOpen(post.id)}
      style={[styles.feature, { backgroundColor: theme.panel, borderColor: theme.line }]}
    >
      <StoryThumb post={post} size="wide" theme={theme} />
      <View style={styles.featureCopy}>
        <Text style={[styles.meta, { color: theme.accent }]}>{storyMeta(post)}</Text>
        <SerifText numberOfLines={3} style={[styles.featureTitle, { color: theme.text }]}>
          {postTitle(post)}
        </SerifText>
      </View>
    </Pressable>
  );
}

export function ArticleRow({ onOpen, post, theme }: StoryProps) {
  return (
    <Pressable
      onPress={() => onOpen(post.id)}
      style={[styles.articleRow, { backgroundColor: theme.panel, borderColor: theme.line }]}
    >
      <View style={styles.articleCopy}>
        <Text style={[styles.meta, { color: theme.accent }]}>{storyMeta(post)}</Text>
        <SerifText style={[styles.articleTitle, { color: theme.text }]}>{postTitle(post)}</SerifText>
        <Text numberOfLines={2} style={[styles.excerpt, { color: theme.muted }]}>
          {postExcerpt(post)}
        </Text>
      </View>
      <StoryThumb post={post} size="medium" theme={theme} />
    </Pressable>
  );
}

export function StoryThumb({
  post,
  size,
  theme,
}: {
  post: WpPost;
  size: "small" | "medium" | "wide";
  theme: AppTheme;
}) {
  const image = postImage(post);
  const thumbStyle =
    size === "small" ? styles.thumbSmall : size === "medium" ? styles.thumbMedium : styles.thumbWide;

  return (
    <View style={[thumbStyle, { backgroundColor: theme.imageBg }]}>
      {image ? (
        <Image
          accessibilityLabel={postImageAlt(post)}
          cachePolicy="memory-disk"
          contentFit="cover"
          source={image}
          style={styles.fill}
          transition={200}
        />
      ) : (
        <Fallback theme={theme} />
      )}
    </View>
  );
}

function Fallback({ theme }: { theme: AppTheme }) {
  return (
    <View style={styles.fallback}>
      <Text style={[styles.fallbackText, { color: theme.faint }]}>DST</Text>
    </View>
  );
}

function storyMeta(post: WpPost) {
  const categoryLabel = postTerms(post, "category")
    .map((category) => category.name)
    .join(", ");

  return [categoryLabel, formatDate(post.date)].filter(Boolean).join(" | ");
}

const styles = StyleSheet.create({
  lead: {
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    overflow: "hidden",
  },
  leadImageWrap: {
    height: 228,
    width: "100%",
  },
  fill: {
    height: "100%",
    width: "100%",
  },
  fallback: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  fallbackText: {
    fontFamily: "serif",
    fontSize: 24,
    fontWeight: "900",
  },
  leadCopy: {
    padding: 14,
  },
  meta: {
    fontSize: 10,
    fontWeight: "900",
    marginBottom: 5,
    textTransform: "uppercase",
  },
  leadTitle: {
    fontSize: 25,
    fontWeight: "900",
    lineHeight: 30,
  },
  excerpt: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },
  compact: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 11,
    paddingVertical: 11,
  },
  compactCopy: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 16,
    fontWeight: "900",
    lineHeight: 20,
  },
  compactExcerpt: {
    fontSize: 11,
    marginTop: 4,
  },
  thumbSmall: {
    borderRadius: 4,
    height: 60,
    overflow: "hidden",
    width: 78,
  },
  thumbMedium: {
    borderRadius: 4,
    height: 80,
    overflow: "hidden",
    width: 96,
  },
  thumbWide: {
    height: 116,
    overflow: "hidden",
    width: "100%",
  },
  ticker: {
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    marginRight: 10,
    padding: 11,
    width: 210,
  },
  tickerDot: {
    borderRadius: 999,
    height: 7,
    marginTop: 6,
    width: 7,
  },
  tickerTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    lineHeight: 19,
  },
  feature: {
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 11,
    overflow: "hidden",
    width: 174,
  },
  featureCopy: {
    padding: 10,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: "900",
    lineHeight: 19,
  },
  articleRow: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
    padding: 12,
  },
  articleCopy: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 22,
  },
});
