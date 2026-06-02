import { AppTheme } from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";
import { SerifText } from "./Themed";

export function SectionTitle({
  action,
  label,
  theme,
}: {
  action?: string;
  label: string;
  theme: AppTheme;
}) {
  return (
    <View style={styles.row}>
      <SerifText style={[styles.title, { color: theme.text }]}>{label}</SerifText>
      <View style={[styles.line, { backgroundColor: theme.line }]} />
      {action ? <Text style={[styles.action, { color: theme.accent }]}>{action}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
    marginTop: 22,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
  },
  line: {
    flex: 1,
    height: 1,
  },
  action: {
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },
});
