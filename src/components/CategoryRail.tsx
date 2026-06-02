import { AppTheme } from "@/constants/theme";
import { WpCategory } from "@/types/wordpress";
import { stripHtml } from "@/utils/content";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export function CategoryRail({
  categories,
  contentPadding = 16,
  onSelect,
  selectedId,
  theme,
}: {
  categories: WpCategory[];
  contentPadding?: number;
  onSelect: (category: WpCategory | null) => void;
  selectedId?: number;
  theme: AppTheme;
}) {
  return (
    <View
      style={[
        styles.shell,
        {
          backgroundColor: theme.bg,
          borderBottomColor: theme.line,
          marginHorizontal: -contentPadding,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.rail}
        contentContainerStyle={{ paddingHorizontal: contentPadding }}
      >
        <Pressable onPress={() => onSelect(null)} style={styles.tab}>
          <Text style={[styles.text, { color: !selectedId ? theme.text : theme.muted }]}>
            Top Stories
          </Text>
          {!selectedId ? <View style={[styles.indicator, { backgroundColor: theme.text }]} /> : null}
        </Pressable>

        {categories.slice(0, 12).map((category) => {
          const selected = category.id === selectedId;
          return (
            <Pressable key={category.id} onPress={() => onSelect(category)} style={styles.tab}>
              <Text style={[styles.text, { color: selected ? theme.text : theme.muted }]}>
                {stripHtml(category.name)}
              </Text>
              {selected ? <View style={[styles.indicator, { backgroundColor: theme.text }]} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderBottomWidth: 1,
    paddingTop: 7,
    zIndex: 10,
  },
  rail: {
    flexGrow: 0,
  },
  tab: {
    marginRight: 30,
    paddingBottom: 12,
    paddingTop: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: "900",
  },
  indicator: {
    bottom: 0,
    height: 3,
    left: 0,
    position: "absolute",
    right: 0,
  },
});
