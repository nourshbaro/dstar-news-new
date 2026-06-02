import { useMemo } from "react";
import { useWindowDimensions } from "react-native";

export type ResponsiveLayout = {
  contentMaxWidth: number;
  contentPadding: number;
  isLandscape: boolean;
  isTablet: boolean;
  isTwoPane: boolean;
  isWide: boolean;
  paperScale: number;
  width: number;
};

export function useResponsiveLayout(): ResponsiveLayout {
  const { height, width } = useWindowDimensions();

  return useMemo(() => {
    const shortest = Math.min(width, height);
    const isLandscape = width > height;
    const isTablet = shortest >= 768;
    const isWide = width >= 900;
    const isTwoPane = width >= 1080 || (isTablet && isLandscape);
    const contentPadding = isTablet ? 28 : isWide ? 22 : 16;
    const contentMaxWidth = isTablet ? 1040 : isWide ? 900 : 430;
    const paperScale = isTablet ? 1.08 : isLandscape ? 0.92 : 1;

    return {
      contentMaxWidth,
      contentPadding,
      isLandscape,
      isTablet,
      isTwoPane,
      isWide,
      paperScale,
      width,
    };
  }, [height, width]);
}
