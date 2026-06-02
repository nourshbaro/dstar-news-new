import { AppTheme } from "@/constants/theme";
import { ReactNode } from "react";
import { StyleSheet, Text, TextProps, TextStyle, View, ViewStyle } from "react-native";

export function ScreenBand({
  children,
  style,
  theme,
}: {
  children: ReactNode;
  style?: ViewStyle;
  theme: AppTheme;
}) {
  return <View style={[styles.screen, { backgroundColor: theme.bg }, style]}>{children}</View>;
}

export function SerifText({
  children,
  style,
  ...props
}: {
  children: ReactNode;
  style?: TextStyle | TextStyle[];
} & TextProps) {
  return (
    <Text {...props} style={[styles.serif, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  serif: {
    fontFamily: "serif",
  },
});
