import { AppTheme } from "@/constants/theme";
import { StyleSheet, TextInput, View } from "react-native";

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
        <SearchIcon color={theme.faint} />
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

function SearchIcon({ color }: { color: string }) {
  return (
    <View style={styles.searchIcon}>
      <View style={[styles.searchLens, { borderColor: color }]} />
      <View style={[styles.searchHandle, { backgroundColor: color }]} />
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
    height: 17,
    position: "relative",
    width: 17,
  },
  searchLens: {
    borderRadius: 999,
    borderWidth: 2,
    height: 11,
    left: 1,
    position: "absolute",
    top: 1,
    width: 11,
  },
  searchHandle: {
    borderRadius: 999,
    bottom: 2,
    height: 7,
    position: "absolute",
    right: 2,
    transform: [{ rotate: "-45deg" }],
    width: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 13,
  },
});
