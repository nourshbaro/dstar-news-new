import { EmptyState, LoadingState } from "@/components/StatusStates";
import { AppTheme } from "@/constants/theme";
import { WpEpaperEdition } from "@/types/wordpress";
import { imageSourceToDataUri } from "@/utils/imageDataUri";
import { Asset } from "expo-asset";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { EpaperHtmlView } from "./EpaperHtmlView";

const mastheadLogo = Asset.fromModule(require("../../assets/images/aswad-01.png"));

export function EpaperScreen({
  edition,
  loading,
  selectedDate,
  theme,
}: {
  edition: WpEpaperEdition | null;
  loading: boolean;
  selectedDate: Date | null;
  theme: AppTheme;
}) {
  const hasEdition = Boolean(edition?.found && edition.html);
  const [mastheadLogoSrc, setMastheadLogoSrc] = useState(mastheadLogo.uri);

  useEffect(() => {
    let mounted = true;

    async function loadMastheadLogo() {
      try {
        await mastheadLogo.downloadAsync();
        const dataUri = await imageSourceToDataUri(mastheadLogo.localUri ?? mastheadLogo.uri);
        if (mounted && dataUri) {
          setMastheadLogoSrc(dataUri);
        }
      } catch {
        if (mounted) {
          setMastheadLogoSrc(mastheadLogo.localUri ?? mastheadLogo.uri);
        }
      }
    }

    void loadMastheadLogo();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.screen}>
      {selectedDate && loading ? <LoadingState label="Loading selected edition..." theme={theme} /> : null}
      {!selectedDate && !loading ? (
        <EmptyState label="Select an available e-paper edition date." theme={theme} />
      ) : null}
      {selectedDate && !loading && !hasEdition ? (
        <EmptyState label="No e-paper edition is available for this date." theme={theme} />
      ) : null}
      {!loading && hasEdition ? (
        <>
          {/* <View style={[styles.editionBar, { backgroundColor: theme.panel, borderColor: theme.line }]}>
            <View style={styles.editionMeta}>
              <Text style={[styles.kicker, { color: theme.accent }]}>Digital Edition</Text>
              <SerifText numberOfLines={2} style={[styles.editionTitle, { color: theme.text }]}>
                {edition?.title || "The Digital Star News"}
              </SerifText>
              <View style={styles.detailRow}>
                {editionDate ? <Text style={[styles.detailText, { color: theme.muted }]}>{editionDate}</Text> : null}
                <View style={[styles.dot, { backgroundColor: theme.line }]} />
                <Text style={[styles.detailText, { color: theme.muted }]}>
                  {edition?.count ?? 0} {edition?.count === 1 ? "story" : "stories"}
                </Text>
              </View>
            </View>

          </View> */}

          <View style={styles.paperFrame}>
            <View
              style={[
                styles.paper,
                {
                  backgroundColor: theme.paper,
                  borderColor: theme.line,
                },
              ]}
            >
              <EpaperHtmlView
                html={edition?.html ?? ""}
                logoSrc={mastheadLogoSrc}
                title={edition?.title ?? "E-paper edition"}
              />
            </View>

          </View>

        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: 0,
  },
  editionBar: {
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  editionMeta: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
    marginBottom: 3,
    textTransform: "uppercase",
  },
  editionTitle: {
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 23,
  },
  detailRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 6,
  },
  detailText: {
    fontSize: 12,
    fontWeight: "800",
  },
  dot: {
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  paperFrame: {
    alignItems: "center",
    marginTop: 4,
    position: "relative",
  },
  paper: {
    alignSelf: "center",
    borderWidth: 1,
    elevation: 8,
    maxWidth: 1040,
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { height: 18, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 30,
    width: "100%",
  },
});
