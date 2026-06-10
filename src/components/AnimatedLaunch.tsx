import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, StyleSheet, useColorScheme, View } from "react-native";

export function AnimatedLaunch() {
  const scheme = useColorScheme();
  const dark = scheme !== "light";
  const [visible, setVisible] = useState(true);
  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [markScale] = useState(() => new Animated.Value(0.86));
  const [markOpacity] = useState(() => new Animated.Value(0));
  const [wordmarkOpacity] = useState(() => new Animated.Value(0));
  const [wordmarkY] = useState(() => new Animated.Value(14));
  const [lineScale] = useState(() => new Animated.Value(0));

  const assets = useMemo(
    () => ({
      mark: dark
        ? require("../../assets/images/abyad.png")
        : require("../../assets/images/aswad.png"),
      wordmark: dark
        ? require("../../assets/images/abyad-01.png")
        : require("../../assets/images/aswad-01.png"),
      glow: require("../../assets/images/logo-glow.png"),
    }),
    [dark],
  );

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(markOpacity, {
          duration: 260,
          easing: Easing.out(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.spring(markScale, {
          damping: 14,
          mass: 0.7,
          stiffness: 120,
          toValue: 1,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          duration: 320,
          easing: Easing.out(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkY, {
          duration: 320,
          easing: Easing.out(Easing.cubic),
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.timing(lineScale, {
          duration: 380,
          easing: Easing.out(Easing.cubic),
          toValue: 1,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(520),
      Animated.timing(containerOpacity, {
        duration: 420,
        easing: Easing.inOut(Easing.cubic),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished) {
        setVisible(false);
      }
    });

    return () => animation.stop();
  }, [containerOpacity, lineScale, markOpacity, markScale, wordmarkOpacity, wordmarkY]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.overlay,
        { backgroundColor: dark ? "#000000" : "#FFFFFF", opacity: containerOpacity },
      ]}
    >
      <View style={styles.center}>
        {/**dark ? (
          <Animated.View style={[styles.glowWrap, { opacity: markOpacity, transform: [{ scale: markScale }] }]}>
            <Image contentFit="contain" source={assets.glow} style={styles.glow} />
          </Animated.View>
        ) : null**/}

        {/* {dark ? (
          <Animated.View style={[styles.glowWrap, { opacity: markOpacity, transform: [{ scale: markScale }] }]}>
            <Image contentFit="contain" source={assets.glow} style={styles.glow} />
          </Animated.View>
        ) : <Animated.View style={[styles.glowWrap, { opacity: markOpacity, transform: [{ scale: markScale }] }]}>
          <Image contentFit="contain" source={assets.glow} style={styles.glow} />
        </Animated.View>} */}

        <Animated.View style={{ opacity: markOpacity, transform: [{ scale: markScale }] }}>
          <Image contentFit="contain" source={assets.mark} style={styles.mark} />
        </Animated.View>

        <Animated.View style={{ opacity: wordmarkOpacity, transform: [{ translateY: wordmarkY }] }}>
          <Image contentFit="contain" source={assets.wordmark} style={styles.wordmark} />
        </Animated.View>

        <Animated.View style={[styles.accent, { transform: [{ scaleX: lineScale }] }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 1000,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  glowWrap: {
    height: 230,
    position: "absolute",
    top: -34,
    width: 230,
  },
  glow: {
    height: "100%",
    width: "100%",
  },
  mark: {
    height: 128,
    width: 128,
  },
  wordmark: {
    height: 68,
    marginTop: 24,
    width: 330,
  },
  accent: {
    backgroundColor: "#004DFF",
    height: 4,
    marginTop: 18,
    width: 170,
  },
});
