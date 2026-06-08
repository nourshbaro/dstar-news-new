import { AppTheme } from "@/constants/theme";
import { navItems, TabKey } from "@/types/navigation";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

export function BottomNav({
  activeTab,
  bottomOffset,
  maxWidth,
  onChange,
  theme,
}: {
  activeTab: TabKey;
  bottomOffset: number;
  maxWidth: number;
  onChange: (tab: TabKey) => void;
  theme: AppTheme;
}) {
  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: bottomOffset }]}>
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
          const color = active ? theme.accent : theme.faint;
          const selectTab = () => onChange(item.key);
          return (
            <Pressable
              {...(Platform.OS === "web"
                ? ({
                    onClick: selectTab,
                    onMouseDown: selectTab,
                    onPointerDown: selectTab,
                    onTouchStart: selectTab,
                  } as object)
                : {})}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              key={item.key}
              onPress={selectTab}
              style={styles.item}
            >
              <View style={styles.iconSlot}>
                {item.icon === "profile" ? (
                  <ProfileNavIcon color={color} />
                ) : (
                  <Text style={[styles.icon, { color }]}>{item.icon}</Text>
                )}
              </View>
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

function ProfileNavIcon({ color }: { color: string }) {
  return (
    <View style={styles.profileShell}>
      <View style={[styles.profileHead, { borderColor: color }]} />
      <View style={[styles.profileShoulders, { borderColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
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
  iconSlot: {
    alignItems: "center",
    height: 20,
    justifyContent: "center",
  },
  icon: {
    fontSize: 17,
    fontWeight: "900",
    lineHeight: 20,
  },
  profileShell: {
    alignItems: "center",
    height: 18,
    justifyContent: "center",
    width: 18,
  },
  profileHead: {
    borderRadius: 999,
    borderWidth: 2,
    height: 6,
    marginTop: 2,
    width: 6,
  },
  profileShoulders: {
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderTopWidth: 2,
    height: 7,
    marginTop: 2,
    width: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: "900",
  },
});
