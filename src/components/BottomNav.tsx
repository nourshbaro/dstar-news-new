import { AppTheme } from "@/constants/theme";
import { navItems, TabKey } from "@/types/navigation";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

export function BottomNav({
  activeTab,
  maxWidth,
  onChange,
  theme,
}: {
  activeTab: TabKey;
  maxWidth: number;
  onChange: (tab: TabKey) => void;
  theme: AppTheme;
}) {
  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View
        style={[
          styles.nav,
          {
            backgroundColor: theme.panel,
            borderColor: theme.line,
            maxWidth,
          },
        ]}
      >
        {navItems.map((item) => {
          const active = activeTab === item.key;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              key={item.key}
              onPress={() => onChange(item.key)}
              style={styles.item}
            >
              <Text style={[styles.icon, { color: active ? theme.accent : theme.faint }]}>
                {item.icon}
              </Text>
              <Text style={[styles.label, { color: active ? theme.text : theme.muted }]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    bottom: 14,
    left: 0,
    pointerEvents: "box-none",
    position: Platform.OS === "web" ? ("fixed" as "absolute") : "absolute",
    right: 0,
    zIndex: 1000,
  },
  nav: {
    alignSelf: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    paddingBottom: 8,
    paddingTop: 7,
    width: "92%",
  },
  item: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  icon: {
    fontSize: 17,
    fontWeight: "900",
    lineHeight: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: "900",
  },
});
