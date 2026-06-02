import { AppTheme } from "@/constants/theme";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

export function LoadingState({ label, theme }: { label: string; theme: AppTheme }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={theme.accent} />
      <Text style={[styles.muted, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

export function ErrorBanner({
  message,
  onRetry,
  theme,
}: {
  message: string;
  onRetry: () => void;
  theme: AppTheme;
}) {
  return (
    <View
      style={[
        styles.error,
        {
          backgroundColor: theme.dangerBg,
          borderColor: theme.dangerBorder,
        },
      ]}
    >
      <Text style={[styles.errorText, { color: theme.text }]}>{message}</Text>
      <Pressable onPress={onRetry} style={[styles.retry, { backgroundColor: theme.accent }]}>
        <Text style={[styles.retryText, { color: theme.accentText }]}>Retry</Text>
      </Pressable>
    </View>
  );
}

export function EmptyState({ label, theme }: { label: string; theme: AppTheme }) {
  return (
    <View style={[styles.empty, { borderColor: theme.line }]}>
      <Text style={[styles.emptyText, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 36,
  },
  muted: {
    fontSize: 13,
  },
  error: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    marginTop: 12,
    padding: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
  },
  retry: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  retryText: {
    fontSize: 12,
    fontWeight: "900",
  },
  empty: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 22,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },
});
