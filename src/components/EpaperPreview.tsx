import { AppTheme } from "@/constants/theme";
import { ResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpPost } from "@/types/wordpress";
import {
  formatEditionDate,
  postAuthor,
  postExcerpt,
  postImage,
  postImageAlt,
  postImageCaption,
  postTerms,
  postTitle,
} from "@/utils/content";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { SerifText } from "./Themed";

export function EpaperPreview({
  lead,
  layout,
  posts,
  selectedDate,
  theme,
}: {
  lead?: WpPost;
  layout: ResponsiveLayout;
  posts: WpPost[];
  selectedDate: Date | null;
  theme: AppTheme;
}) {
  const scale = layout.isTablet ? 1 : 0.92;
  const uniquePosts = dedupePosts(posts);
  const leadPost = lead ?? uniquePosts[0];
  const remainingPosts = uniquePosts.filter((post) => post.id !== leadPost?.id);
  const skylinePosts = remainingPosts.slice(0, 4);
  const railPosts = remainingPosts.slice(4, 10);
  const mainSupportPosts = remainingPosts.slice(10, 12);
  const lowerPosts = remainingPosts.slice(12, 16);
  const leadImage = postImage(leadPost);
  const leadAuthor = postAuthor(leadPost);
  const leadCategory = postCategoryLabel(leadPost);
  const leadCaption = postImageCaption(leadPost);
  const supportParagraphs = [leadPost, mainSupportPosts[0]].filter(Boolean) as WpPost[];
  const hasSkyline = skylinePosts.length > 0;
  const hasLeftRail = railPosts.length > 0;
  const hasLowerStories = lowerPosts.length > 0;
  const hasVisualRow = supportParagraphs.length > 0 || Boolean(leadImage);

  return (
    <View
      style={[
        styles.paper,
        {
          backgroundColor: theme.paper,
          maxWidth: layout.isTablet ? 760 : 430,
          padding: layout.isTablet ? 22 : 12,
        },
        layout.isTablet ? { minHeight: hasLowerStories ? 1040 : 780 } : null,
      ]}
    >
      <View style={styles.meta}>
        <Text style={styles.metaText}>
          {selectedDate ? formatEditionDate(selectedDate) : "No date selected"}
        </Text>
        <Text style={styles.metaText}>Digital Front Page</Text>
      </View>

      <Image
        accessibilityLabel="The Digital Star News"
        contentFit="contain"
        source={require("../../assets/images/aswad-01.png")}
        style={[styles.logo, { height: layout.isTablet ? 72 : 42 }]}
      />
      <View style={styles.ruleHeavy} />

      {hasSkyline ? (
        <>
          <View style={styles.skyline}>
            {skylinePosts.map((post) => (
              <Box
                image={postImage(post)}
                key={post.id}
                label={postCategoryLabel(post)}
                title={postTitle(post)}
              />
            ))}
          </View>

          <View style={styles.ruleHeavy} />
        </>
      ) : null}

      <View style={styles.mainGrid}>
        {hasLeftRail ? (
          <View style={styles.leftRail}>
            <Text style={styles.railHeading}>More From This Edition</Text>
            {railPosts.map((post) => (
              <Brief key={post.id} post={post} />
            ))}
          </View>
        ) : null}

        <View style={[styles.mainColumn, !hasLeftRail && styles.mainColumnFull]}>
          {leadCategory ? <Text style={styles.section}>{leadCategory}</Text> : null}
          <SerifText style={[styles.headline, { fontSize: scale * 28 }]}>
            {leadPost ? postTitle(leadPost) : ""}
          </SerifText>
          {leadAuthor ? <Text style={styles.byline}>By {leadAuthor}</Text> : null}
          {leadPost ? <Text style={styles.deck}>{postExcerpt(leadPost)}</Text> : null}

          {hasVisualRow ? (
            <View style={styles.visualRow}>
              {supportParagraphs.length ? (
                <View style={[styles.textColumn, !leadImage && styles.textColumnFull]}>
                  {supportParagraphs.map((post) => (
                    <Paragraph key={post.id} post={post} />
                  ))}
                </View>
              ) : null}
              {leadImage ? (
                <View style={styles.figure}>
                  <Image
                    accessibilityLabel={postImageAlt(leadPost)}
                    cachePolicy="memory-disk"
                    contentFit="cover"
                    source={leadImage}
                    style={styles.figureImage}
                    transition={200}
                  />
                  {leadCaption ? <Text style={styles.caption}>{leadCaption}</Text> : null}
                </View>
              ) : null}
            </View>
          ) : null}

          {mainSupportPosts[1] ? <SupportStory post={mainSupportPosts[1]} /> : null}
        </View>
      </View>

      {hasLowerStories ? (
        <>
          <View style={styles.ruleThin} />
          <SerifText style={styles.secondaryHeadline}>{postTitle(lowerPosts[0])}</SerifText>
          <View style={styles.lowerColumns}>
            {lowerPosts.map((post) => (
              <ColumnStory key={post.id} post={post} />
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

function dedupePosts(posts: WpPost[]) {
  const seen = new Set<number>();
  return posts.filter((post) => {
    if (seen.has(post.id)) {
      return false;
    }
    seen.add(post.id);
    return true;
  });
}

function Box({ image, label, title }: { image?: string; label?: string; title: string }) {
  return (
    <View style={styles.skyBox}>
      {label ? <Text style={styles.boxLabel}>{label}</Text> : null}
      {image ? <Image cachePolicy="memory-disk" contentFit="cover" source={image} style={styles.boxImage} /> : null}
      <SerifText numberOfLines={4} style={styles.boxTitle}>{title}</SerifText>
    </View>
  );
}

function Brief({ post }: { post: WpPost }) {
  const category = postCategoryLabel(post);

  return (
    <View style={styles.brief}>
      {category ? <Text style={styles.briefLabel}>{category}</Text> : null}
      <SerifText numberOfLines={3} style={styles.briefTitle}>{postTitle(post)}</SerifText>
      <Text numberOfLines={5} style={styles.briefText}>{postExcerpt(post)}</Text>
    </View>
  );
}

function Paragraph({ post }: { post: WpPost }) {
  return <Text style={styles.paragraph}>{postExcerpt(post)}</Text>;
}

function SupportStory({ post }: { post: WpPost }) {
  const category = postCategoryLabel(post);

  return (
    <View style={styles.supportStory}>
      {category ? <Text style={styles.supportLabel}>{category}</Text> : null}
      <SerifText numberOfLines={2} style={styles.supportTitle}>{postTitle(post)}</SerifText>
      <Text numberOfLines={5} style={styles.supportText}>{postExcerpt(post)}</Text>
    </View>
  );
}

function ColumnStory({ post }: { post: WpPost }) {
  const category = postCategoryLabel(post);

  return (
    <View style={styles.columnStory}>
      {category ? <Text style={styles.sectionSmall}>{category}</Text> : null}
      <SerifText numberOfLines={2} style={styles.columnTitle}>{postTitle(post)}</SerifText>
      <Text numberOfLines={12} style={styles.columnText}>{postExcerpt(post)}</Text>
    </View>
  );
}

function postCategoryLabel(post?: WpPost) {
  return postTerms(post, "category")
    .map((category) => category.name)
    .join(", ");
}

const ink = "#080808";
const muted = "#333333";
const blue = "#004DFF";
const line = "#161616";

const styles = StyleSheet.create({
  paper: {
    alignSelf: "center",
    borderColor: "#DDDDDD",
    borderWidth: 1,
    shadowColor: "#000000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    width: "100%",
  },
  meta: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  metaText: {
    color: muted,
    fontSize: 7,
    fontWeight: "900",
  },
  logo: {
    alignSelf: "center",
    marginVertical: 4,
    width: "92%",
  },
  ruleHeavy: {
    backgroundColor: line,
    height: 3,
    marginVertical: 7,
  },
  ruleThin: {
    backgroundColor: "#BFBFBF",
    height: 1,
    marginTop: 12,
  },
  skyline: {
    flexDirection: "row",
    minHeight: 82,
  },
  skyBox: {
    borderRightColor: "#CFCFCF",
    borderRightWidth: 1,
    flex: 1,
    paddingHorizontal: 5,
  },
  boxLabel: {
    color: blue,
    fontSize: 7,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  boxTitle: {
    color: ink,
    fontSize: 9,
    fontWeight: "900",
    lineHeight: 11,
    marginTop: 2,
  },
  boxImage: {
    height: 34,
    marginTop: 3,
    width: "100%",
  },
  mainGrid: {
    flexDirection: "row",
    gap: 9,
    paddingTop: 6,
  },
  leftRail: {
    borderRightColor: "#D6D6D6",
    borderRightWidth: 1,
    flex: 0.42,
    paddingRight: 7,
  },
  railHeading: {
    color: "#B70022",
    fontSize: 8,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  brief: {
    borderBottomColor: "#D8D8D8",
    borderBottomWidth: 1,
    paddingVertical: 5,
  },
  briefLabel: {
    color: blue,
    fontSize: 6,
    fontWeight: "900",
    marginBottom: 2,
    textTransform: "uppercase",
  },
  briefTitle: {
    color: ink,
    fontSize: 8,
    fontWeight: "900",
    lineHeight: 10,
  },
  briefText: {
    color: muted,
    fontSize: 6,
    lineHeight: 9,
    marginTop: 2,
  },
  mainColumn: {
    flex: 1.72,
  },
  mainColumnFull: {
    flex: 1,
  },
  section: {
    color: blue,
    fontSize: 8,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  headline: {
    color: ink,
    fontWeight: "900",
    lineHeight: 31,
    marginTop: 2,
  },
  byline: {
    color: muted,
    fontSize: 7,
    fontWeight: "900",
    marginTop: 4,
  },
  deck: {
    color: muted,
    fontSize: 8,
    lineHeight: 12,
    marginTop: 4,
  },
  visualRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  textColumn: {
    flex: 0.95,
  },
  textColumnFull: {
    flex: 1,
  },
  paragraph: {
    color: muted,
    fontSize: 7,
    lineHeight: 10,
    marginBottom: 6,
    textAlign: "justify",
  },
  figure: {
    flex: 1.05,
  },
  figureImage: {
    height: 110,
    width: "100%",
  },
  caption: {
    color: muted,
    fontSize: 6,
    fontWeight: "800",
    marginTop: 3,
  },
  supportStory: {
    borderTopColor: "#D8D8D8",
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 7,
  },
  supportLabel: {
    color: blue,
    fontSize: 8,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  supportTitle: {
    color: ink,
    fontSize: 12,
    fontWeight: "900",
    lineHeight: 14,
    marginTop: 2,
  },
  supportText: {
    color: muted,
    fontSize: 7,
    lineHeight: 10,
    marginTop: 3,
    textAlign: "justify",
  },
  secondaryHeadline: {
    color: ink,
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 24,
    marginTop: 8,
  },
  lowerColumns: {
    flexDirection: "row",
    gap: 8,
    marginTop: 7,
  },
  columnStory: {
    flex: 1,
  },
  sectionSmall: {
    color: "#B70022",
    fontSize: 7,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  columnTitle: {
    color: ink,
    fontSize: 10,
    fontWeight: "900",
    lineHeight: 12,
  },
  columnText: {
    color: muted,
    fontSize: 6,
    lineHeight: 9,
    marginTop: 3,
    textAlign: "justify",
  },
});
