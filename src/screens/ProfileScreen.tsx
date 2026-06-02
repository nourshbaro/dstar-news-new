import { SerifText } from "@/components/Themed";
import { AppTheme, ThemeName } from "@/constants/theme";
import { Image } from "expo-image";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

const PRIVACY_URL = "https://dstar.news/privacy-policy/";
const CONTACT_EMAIL = "info@dstar.news";

export function ProfileScreen({
  notificationsConfigured,
  onRequestNotifications,
  onToggleTheme,
  theme,
  themeName,
}: {
  notificationsConfigured: boolean;
  onRequestNotifications: () => void;
  onToggleTheme: () => void;
  theme: AppTheme;
  themeName: ThemeName;
}) {
  const nextTheme = themeName === "dark" ? "Light" : "Dark";
  const logoSource =
    theme.name === "dark"
      ? require("../../assets/images/abyad-01.png")
      : require("../../assets/images/aswad-01.png");

  return (
    <View>
      <View style={[styles.hero, { backgroundColor: theme.panel, borderColor: theme.line }]}>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>myDST</Text>
        <Image
          accessibilityLabel="The Digital Star News"
          contentFit="contain"
          source={logoSource}
          style={styles.logo}
        />
        <Text style={[styles.copy, { color: theme.muted }]}>
          Manage the app experience, privacy links, and news alerts.
        </Text>
      </View>

      <View style={[styles.group, { borderColor: theme.line }]}>
        <SettingRow
          actionLabel={`Switch to ${nextTheme}`}
          detail={`Current mode: ${themeName === "dark" ? "Dark" : "Light"}`}
          label="Appearance"
          onPress={onToggleTheme}
          theme={theme}
        />
        {/* <SettingRow
          actionLabel={notificationsConfigured ? "Enable" : "Add App ID"}
          detail={
            notificationsConfigured
              ? "Get breaking news and daily edition updates."
              : "Set EXPO_PUBLIC_ONESIGNAL_APP_ID to activate push notifications."
          }
          label="Notifications"
          onPress={onRequestNotifications}
          theme={theme}
        /> */}
      </View>

      <View style={[styles.group, { borderColor: theme.line }]}>
        <SettingRow
          actionLabel="Open"
          detail="Read how The Digital Star handles privacy."
          label="Privacy Policy"
          onPress={() => void Linking.openURL(PRIVACY_URL)}
          theme={theme}
        />
        <SettingRow
          actionLabel="Email"
          detail={CONTACT_EMAIL}
          label="Contact Us"
          onPress={() => void Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
          theme={theme}
        />
      </View>
    </View>
  );
}

function SettingRow({
  actionLabel,
  detail,
  label,
  onPress,
  theme,
}: {
  actionLabel: string;
  detail: string;
  label: string;
  onPress: () => void;
  theme: AppTheme;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.line, opacity: pressed ? 0.72 : 1 },
      ]}
    >
      <View style={styles.rowCopy}>
        <SerifText style={[styles.rowTitle, { color: theme.text }]}>{label}</SerifText>
        <Text style={[styles.rowDetail, { color: theme.muted }]}>{detail}</Text>
      </View>
      <Text style={[styles.rowAction, { color: theme.accent }]}>{actionLabel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "900",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  logo: {
    height: 36,
    marginTop: 2,
    width: "92%",
  },
  copy: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 7,
  },
  group: {
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
    overflow: "hidden",
  },
  row: {
    alignItems: "center",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 14,
    justifyContent: "space-between",
    minHeight: 76,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 19,
    fontWeight: "900",
  },
  rowDetail: {
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
    marginTop: 4,
  },
  rowAction: {
    fontSize: 12,
    fontWeight: "900",
  },
});
