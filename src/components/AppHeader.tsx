import { AppTheme } from "@/constants/theme";
import { formatDate } from "@/utils/content";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

export function AppHeader({
  section = "Top Stories",
  theme,
}: {
  section?: string;
  theme: AppTheme;
}) {
  const logoSource =
    theme.name === "dark"
      ? require("../../assets/images/abyad-01.png")
      : require("../../assets/images/aswad-01.png");

  return (
    <View style={styles.header}>
      <View style={styles.topLine}>
        <Text style={[styles.section, { color: theme.muted }]}>{section}</Text>
      </View>

      <Text style={[styles.edition, { color: theme.accent }]}>Middle East & World</Text>
      <Image
        accessibilityLabel="The Digital Star News"
        contentFit="contain"
        source={logoSource}
        style={styles.logo}
      />
      <Text style={[styles.dateline, { color: theme.muted }]}>
        {formatDate(new Date().toISOString())} | Middle East & World
      </Text>
      <View style={[styles.rule, { backgroundColor: theme.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 6,
    paddingBottom: 10,
  },
  topLine: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 28,
  },
  section: {
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center",
  },
  edition: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginTop: 2,
    textAlign: "center",
    textTransform: "uppercase",
  },
  logo: {
    alignSelf: "center",
    height: 36,
    marginTop: 1,
    maxWidth: 360,
    width: "88%",
  },
  dateline: {
    fontSize: 10,
    textAlign: "center",
  },
  rule: {
    height: 2,
    marginTop: 10,
  },
});
