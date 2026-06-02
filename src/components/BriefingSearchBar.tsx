import { AppTheme } from "@/constants/theme";
import { StyleSheet, Text, TextInput, View } from "react-native";

export function BriefingSearchBar({
  query,
  setQuery,
  theme,
}: {
  query: string;
  setQuery: (query: string) => void;
  theme: AppTheme;
}) {
  return (
    <View style={[styles.stickyShell, { backgroundColor: theme.bg }]}>
      <View style={[styles.searchShell, { backgroundColor: theme.panel, borderColor: theme.line }]}>
        <Text style={[styles.searchIcon, { color: theme.faint }]}>{"?"}</Text>
        <TextInput
          autoCapitalize="none"
          onChangeText={setQuery}
          placeholder="Search The Digital Star"
          placeholderTextColor={theme.faint}
          style={[styles.searchInput, { color: theme.text }]}
          value={query}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stickyShell: {
    paddingBottom: 8,
    paddingTop: 10,
    zIndex: 10,
  },
  searchShell: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
  },
  searchIcon: {
    fontSize: 16,
    fontWeight: "900",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 13,
  },
});
