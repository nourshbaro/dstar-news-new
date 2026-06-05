import { ThemeName, themes } from "@/constants/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { useColorScheme } from "react-native";

const THEME_STORAGE_KEY = "dstar.theme";

export function useThemePreference() {
  const systemScheme = useColorScheme();
  const [forcedTheme, setForcedTheme] = useState<ThemeName | null>(null);
  const themeName: ThemeName = forcedTheme ?? (systemScheme === "light" ? "light" : "dark");
  const theme = themes[themeName];

  useEffect(() => {
    let mounted = true;

    async function loadSavedTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (!mounted) {
          return;
        }

        if (savedTheme === "dark" || savedTheme === "light") {
          setForcedTheme(savedTheme);
        }
      } catch {
        return;
      }
    }

    void loadSavedTheme();

    return () => {
      mounted = false;
    };
  }, []);

  const toggleTheme = () => {
    setForcedTheme((current) => {
      const currentName = current ?? themeName;
      const nextTheme = currentName === "dark" ? "light" : "dark";
      void AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme).catch(() => {
        return;
      });
      return nextTheme;
    });
  };

  return {
    theme,
    themeName,
    toggleTheme,
  };
}
