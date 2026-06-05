import { fetchEpaperDates, fetchEpaperEdition } from "@/services/wordpress";
import { WpEpaperEdition } from "@/types/wordpress";
import { enhanceEpaperHtml } from "@/utils/epaperHtml";
import { assetToDataUri, inlineImagesInHtml } from "@/utils/imageDataUri";
import { saveEpaperPdf } from "@/utils/pdfExport";
import { Asset } from "expo-asset";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Platform } from "react-native";

const mastheadLogo = Asset.fromModule(require("../../assets/images/aswad-01.png"));

type UseEpaperOptions = {
  onError: (message: string) => void;
  onStart?: () => void;
};

export function useEpaper({ onError, onStart }: UseEpaperOptions) {
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dates, setDates] = useState<string[]>([]);
  const [datesLoading, setDatesLoading] = useState(false);
  const [edition, setEdition] = useState<WpEpaperEdition | null>(null);
  const [exporting, setExporting] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadEditionDate = useCallback(async (date: Date) => {
    onStart?.();
    setSelectedDate(date);
    setDailyLoading(true);

    try {
      setEdition(await fetchEpaperEdition(toEpaperDateString(date)));
    } catch (nextError) {
      onError(nextError instanceof Error ? nextError.message : "Could not load this edition.");
      setEdition(null);
    } finally {
      setDailyLoading(false);
    }
  }, [onError, onStart]);

  const loadDates = useCallback(async (selectLatest = false) => {
    onStart?.();
    setDatesLoading(true);

    try {
      const nextDates = await fetchEpaperDates();
      setDates(nextDates.dates);

      const latestDate = parseEpaperDate(nextDates.dates[0]);
      if (selectLatest && latestDate) {
        await loadEditionDate(latestDate);
      }
    } catch (nextError) {
      onError(nextError instanceof Error ? nextError.message : "Could not load e-paper dates.");
      setDates([]);
    } finally {
      setDatesLoading(false);
    }
  }, [loadEditionDate, onError, onStart]);

  const clearEditionDate = useCallback(() => {
    setSelectedDate(null);
    setEdition(null);
    setDailyLoading(false);
  }, []);

  const refreshEdition = useCallback(async () => {
    if (!selectedDate) {
      return;
    }

    setEdition(await fetchEpaperEdition(toEpaperDateString(selectedDate)));
  }, [selectedDate]);

  const refreshDates = useCallback(async () => {
    const nextDates = await fetchEpaperDates();
    setDates(nextDates.dates);
  }, []);

  const markScrolling = useCallback(() => {
    setScrolling(true);

    if (scrollTimer.current) {
      clearTimeout(scrollTimer.current);
    }

    scrollTimer.current = setTimeout(() => {
      setScrolling(false);
      scrollTimer.current = null;
    }, 360);
  }, []);

  const stopScrolling = useCallback(() => {
    if (scrollTimer.current) {
      clearTimeout(scrollTimer.current);
      scrollTimer.current = null;
    }

    setScrolling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollTimer.current) {
        clearTimeout(scrollTimer.current);
      }
    };
  }, []);

  const exportPdf = useCallback(async () => {
    if (!edition?.html || !edition.found || exporting) {
      return;
    }

    setExporting(true);
    try {
      const mastheadLogoSrc = await assetToDataUri(mastheadLogo);
      const printableHtml = await inlineImagesInHtml(
        enhanceEpaperHtml(edition.html, mastheadLogoSrc),
      );

      if (Platform.OS === "web") {
        const saved = await saveEpaperPdf(printableHtml, edition.title || "DSTAR e-paper");
        if (!saved) {
          throw new Error("Could not create the PDF download.");
        }
        return;
      }

      const { uri } = await Print.printToFileAsync({
        html: printableHtml,
        height: 792,
        margins: {
          bottom: 36,
          left: 28,
          right: 28,
          top: 36,
        },
        width: 612,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          dialogTitle: edition.title || "DSTAR e-paper",
          mimeType: "application/pdf",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("PDF ready", `The PDF was created at:\n${uri}`);
      }
    } catch (nextError) {
      Alert.alert(
        "Download failed",
        nextError instanceof Error ? nextError.message : "Could not create the e-paper PDF.",
      );
    } finally {
      setExporting(false);
    }
  }, [edition, exporting]);

  return {
    canExport: Boolean(edition?.found && edition.html && !exporting),
    clearEditionDate,
    dailyLoading,
    dates,
    datesLoading,
    edition,
    exportPdf,
    exporting,
    loadDates,
    loadEditionDate,
    markScrolling,
    refreshDates,
    refreshEdition,
    scrolling,
    selectedDate,
    stopScrolling,
  };
}

export function parseEpaperDate(value?: string) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

export function toEpaperDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
