import { AppTheme } from "@/constants/theme";
import { ResponsiveLayout } from "@/hooks/useResponsiveLayout";
import { WpPost } from "@/types/wordpress";
import { formatEditionDate, postExcerpt, postImage, postTitle } from "@/utils/content";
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
  selectedDate: Date;
  theme: AppTheme;
}) {
  const scale = layout.isTablet ? 1 : 0.92;
  const uniquePosts = dedupePosts(posts);
  const leadPost = lead ?? uniquePosts[0];
  const remainingPosts = uniquePosts.filter((post) => post.id !== leadPost?.id);
  const skylinePosts = remainingPosts.slice(0, 3);
  const railPosts = remainingPosts.slice(3, 9);
  const mainSupportPosts = remainingPosts.slice(9, 11);
  const lowerPosts = remainingPosts.slice(11, 15);
  const leadImage = postImage(leadPost);
  const hasSkyline = skylinePosts.length > 0;
  const hasLeftRail = railPosts.length > 0;
  const hasLowerStories = lowerPosts.length > 0;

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
        <Text style={styles.metaText}>{formatEditionDate(selectedDate)}</Text>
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
            {skylinePosts.map((post, index) => (
              <Box
                image={index > 0 ? postImage(post) : undefined}
                key={post.id}
                label={skylineLabel(index)}
                title={postTitle(post)}
              />
            ))}
            <MarketBox />
          </View>

          <View style={styles.ruleHeavy} />
        </>
      ) : null}

      <View style={styles.mainGrid}>
        {hasLeftRail ? (
          <View style={styles.leftRail}>
            <Text style={styles.railHeading}>Daily Debrief</Text>
            {railPosts.map((post) => (
              <Brief key={post.id} post={post} />
            ))}
          </View>
        ) : null}

        <View style={[styles.mainColumn, !hasLeftRail && styles.mainColumnFull]}>
          <Text style={styles.section}>Dstar Insights</Text>
          <SerifText style={[styles.headline, { fontSize: scale * 28 }]}>
            {leadPost ? postTitle(leadPost) : "No edition available for this date"}
          </SerifText>
          <Text style={styles.byline}>By The Digital Star News desk</Text>
          <Text style={styles.deck}>{leadPost ? postExcerpt(leadPost) : "Choose another date to view its edition."}</Text>

          <View style={styles.visualRow}>
            <View style={styles.textColumn}>
              <Paragraph post={leadPost} />
              {mainSupportPosts[0] ? <Paragraph post={mainSupportPosts[0]} /> : null}
            </View>
            <View style={styles.figure}>
              {leadImage ? (
                <Image
                  accessibilityLabel={leadPost ? postTitle(leadPost) : "Front-page image"}
                  cachePolicy="memory-disk"
                  contentFit="cover"
                  source={leadImage}
                  style={styles.figureImage}
                  transition={200}
                />
              ) : (
                <ChartMock />
              )}
              <Text style={styles.caption}>Selected edition visual report</Text>
            </View>
          </View>

          {mainSupportPosts[1] ? <TableMock /> : null}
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

function skylineLabel(index: number) {
  return ["Daily Debrief", "The Level Ground", "News Analysis"][index] ?? "Edition Story";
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

function Box({ image, label, title }: { image?: string; label: string; title: string }) {
  return (
    <View style={styles.skyBox}>
      <Text style={styles.boxLabel}>{label}</Text>
      {image ? <Image cachePolicy="memory-disk" contentFit="cover" source={image} style={styles.boxImage} /> : null}
      <SerifText numberOfLines={4} style={styles.boxTitle}>{title}</SerifText>
    </View>
  );
}

function MarketBox() {
  return (
    <View style={styles.skyBox}>
      <Text style={styles.boxLabel}>Markets</Text>
      {["STI 4,099.95", "KL COMP 1,708.50", "NIKKEI 225 45,118.19", "HANG SENG CLOSED"].map((line) => (
        <Text key={line} style={styles.marketLine}>{line}</Text>
      ))}
    </View>
  );
}

function Brief({ post }: { post: WpPost }) {
  return (
    <View style={styles.brief}>
      <SerifText numberOfLines={3} style={styles.briefTitle}>{postTitle(post)}</SerifText>
      <Text numberOfLines={5} style={styles.briefText}>{postExcerpt(post)}</Text>
    </View>
  );
}

function Paragraph({ post }: { post?: WpPost }) {
  return <Text style={styles.paragraph}>{post ? postExcerpt(post) : "Edition story text appears here in dense newspaper columns."}</Text>;
}

function TableMock() {
  return (
    <View style={styles.table}>
      <Text style={styles.tableTitle}>One region, different speeds</Text>
      {Array.from({ length: 5 }, (_, row) => (
        <View key={row} style={styles.tableRow}>
          {Array.from({ length: 6 }, (_, cell) => (
            <View key={cell} style={[styles.tableCell, row === 0 && styles.tableCellHeader]} />
          ))}
        </View>
      ))}
    </View>
  );
}

function ChartMock() {
  return (
    <View style={styles.chart}>
      <View style={styles.chartLineOne} />
      <View style={styles.chartLineTwo} />
    </View>
  );
}

function ColumnStory({ post }: { post: WpPost }) {
  return (
    <View style={styles.columnStory}>
      <Text style={styles.sectionSmall}>News</Text>
      <SerifText numberOfLines={2} style={styles.columnTitle}>{postTitle(post)}</SerifText>
      <Text numberOfLines={12} style={styles.columnText}>{postExcerpt(post)}</Text>
    </View>
  );
}

const ink = "#080808";
const muted = "#333333";
const blue = "#004DFF";
const line = "#161616";
const pale = "#E9EEF5";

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
  marketLine: {
    color: ink,
    fontSize: 7,
    fontWeight: "800",
    marginTop: 4,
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
    backgroundColor: pale,
    height: 110,
    width: "100%",
  },
  caption: {
    color: muted,
    fontSize: 6,
    fontWeight: "800",
    marginTop: 3,
  },
  chart: {
    backgroundColor: pale,
    height: 110,
    justifyContent: "center",
    padding: 10,
  },
  chartLineOne: {
    backgroundColor: "#8CC8D8",
    height: 3,
    transform: [{ rotate: "-16deg" }],
  },
  chartLineTwo: {
    backgroundColor: "#8CC8D8",
    height: 3,
    marginTop: 18,
    transform: [{ rotate: "11deg" }],
  },
  table: {
    marginTop: 8,
  },
  tableTitle: {
    color: blue,
    fontSize: 8,
    fontWeight: "900",
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
  },
  tableCell: {
    backgroundColor: "#F2F2F2",
    borderColor: "#FFFFFF",
    borderWidth: 1,
    flex: 1,
    height: 10,
  },
  tableCellHeader: {
    backgroundColor: "#D8EAF0",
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
