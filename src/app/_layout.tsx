import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AnimatedLaunch } from "@/components/AnimatedLaunch";
import { initializeNotifications } from "@/services/notifications";

SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

export default function RootLayout() {
  useEffect(() => {
    void initializeNotifications();
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
        <AnimatedLaunch />
      </View>
    </SafeAreaProvider>
  );
}
