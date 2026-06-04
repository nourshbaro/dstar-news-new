import { AppTheme } from "@/constants/theme";
import { formatEditionDate, sameCalendarDay } from "@/utils/content";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SerifText } from "./Themed";

const months = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(2026, month, 1)),
);

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function EditionDatePicker({
  availableDates,
  loading,
  onClearDate,
  onSelectDate,
  selectedDate,
  theme,
}: {
  availableDates?: string[];
  loading?: boolean;
  onClearDate: () => void;
  onSelectDate: (date: Date) => void;
  selectedDate: Date | null;
  theme: AppTheme;
}) {
  const [expanded, setExpanded] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(
    () => monthStart(selectedDate ?? parseEditionDate(availableDates?.[0]) ?? new Date()),
  );

  const availableDateSet = useMemo(() => new Set(availableDates), [availableDates]);

  const yearOptions = useMemo(() => {
    const availableYears = Array.from(
      new Set(
        (availableDates ?? [])
          .map((date) => parseEditionDate(date)?.getFullYear())
          .filter((year): year is number => typeof year === "number"),
      ),
    );
    if (availableYears.length) {
      return availableYears.sort((left, right) => right - left);
    }

    const currentYear = new Date().getFullYear();
    return Array.from({ length: 8 }, (_, index) => currentYear - index);
  }, [availableDates]);

  const dayCells = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = Array.from({ length: firstDay }, () => null);

    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return cells;
  }, [visibleMonth]);

  const moveMonth = (amount: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const setYear = (year: number) => {
    setVisibleMonth((current) => new Date(year, current.getMonth(), 1));
  };

  const setMonth = (month: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), month, 1));
  };

  const hasAvailableDates = !availableDates || availableDates.length > 0;
  const isDateAvailable = (date: Date) =>
    !availableDates || availableDateSet.has(toEditionDateString(date));

  return (
    <View style={[styles.shell, { backgroundColor: theme.bg, borderBottomColor: theme.line }]}>
      <View style={[styles.compactBar, { backgroundColor: theme.panel, borderColor: theme.line }]}>
        <Pressable onPress={() => setExpanded((current) => !current)} style={styles.dateButton}>
          {/* <Text style={[styles.compactLabel, { color: theme.faint }]}>Selected edition</Text> */}
          <SerifText style={[styles.compactDate, { color: theme.text }]}>
            {loading ? "Loading editions..." : selectedDate ? formatEditionDate(selectedDate) : "Choose an edition"}
          </SerifText>
        </Pressable>
        <View style={styles.actionRow}>
          {selectedDate ? (
            <Pressable
              onPress={() => {
                onClearDate();
                setExpanded(false);
              }}
              style={[styles.removeButton, { borderColor: theme.line }]}
            >
              <Text style={[styles.removeText, { color: theme.text }]}>Remove</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => setExpanded((current) => !current)}
            style={[styles.changeButton, { backgroundColor: theme.accent }]}
          >
            <Text style={[styles.changeText, { color: theme.accentText }]}>
              {expanded ? "Close" : "Change date"}
            </Text>
          </Pressable>
        </View>
      </View>

      {expanded ? (
        <>
          <View style={styles.header}>
            <Pressable
              onPress={() => moveMonth(-1)}
              style={[styles.arrow, { borderColor: theme.line }]}
            >
              <Text style={[styles.arrowText, { color: theme.text }]}>{"<"}</Text>
            </Pressable>
            <View style={styles.heading}>
              <SerifText style={[styles.monthTitle, { color: theme.text }]}>
                {new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(visibleMonth)}
              </SerifText>
              <Text style={[styles.selected, { color: theme.muted }]}>
                {selectedDate
                  ? `Selected: ${formatEditionDate(selectedDate)}`
                  : hasAvailableDates
                    ? "Select an available issue date"
                    : "No editions available"}
              </Text>
            </View>
            <Pressable
              onPress={() => moveMonth(1)}
              style={[styles.arrow, { borderColor: theme.line }]}
            >
              <Text style={[styles.arrowText, { color: theme.text }]}>{">"}</Text>
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.yearRail}>
            {yearOptions.map((year) => {
              const active = year === visibleMonth.getFullYear();
              return (
                <Pressable
                  key={year}
                  onPress={() => setYear(year)}
                  style={[
                    styles.yearPill,
                    { borderColor: active ? theme.accent : theme.line },
                    active && { backgroundColor: theme.accent },
                  ]}
                >
                  <Text style={[styles.yearText, { color: active ? theme.accentText : theme.text }]}>
                    {year}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.monthGrid}>
            {months.map((month, index) => {
              const active = index === visibleMonth.getMonth();
              return (
                <Pressable
                  key={month}
                  onPress={() => setMonth(index)}
                  style={[
                    styles.monthPill,
                    { borderColor: active ? theme.accent : theme.line },
                    active && { backgroundColor: theme.accent },
                  ]}
                >
                  <Text style={[styles.monthText, { color: active ? theme.accentText : theme.muted }]}>
                    {month}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.weekGrid}>
            {weekdays.map((day) => (
              <Text key={day} style={[styles.weekday, { color: theme.faint }]}>
                {day}
              </Text>
            ))}
            {dayCells.map((date, index) => {
              const active = date && selectedDate ? sameCalendarDay(date, selectedDate) : false;
              const disabled = !date || !isDateAvailable(date);
              return (
                <Pressable
                  disabled={disabled}
                  key={`${date?.toISOString() ?? "empty"}-${index}`}
                  onPress={() => {
                    if (date) {
                      onSelectDate(date);
                      setExpanded(false);
                    }
                  }}
                  style={[
                    styles.dayCell,
                    { borderColor: active ? theme.accent : theme.line },
                    active && { backgroundColor: theme.accent },
                    disabled && styles.disabledDayCell,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: active ? theme.accentText : disabled ? theme.faint : theme.text },
                    ]}
                  >
                    {date ? date.getDate() : ""}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function parseEditionDate(value?: string) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
}

function toEditionDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const styles = StyleSheet.create({
  shell: {
    paddingBottom: 8,
    paddingTop: 10,
    zIndex: 10,
  },
  compactBar: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 46,
    paddingHorizontal: 14,
  },
  dateButton: {
    flex: 1,
    justifyContent: "center",
    minHeight: 44,
  },
  compactLabel: {
    fontSize: 10,
    fontWeight: "900",
    marginBottom: 2,
    textTransform: "uppercase",
  },
  compactDate: {
    fontSize: 16,
    fontWeight: "900",
  },
  changeButton: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  removeButton: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  removeText: {
    fontSize: 11,
    fontWeight: "900",
  },
  changeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  arrow: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  arrowText: {
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 22,
  },
  heading: {
    flex: 1,
  },
  monthTitle: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  selected: {
    fontSize: 11,
    fontWeight: "800",
    marginTop: 3,
    textAlign: "center",
  },
  yearRail: {
    marginHorizontal: -12,
    marginTop: 12,
    paddingHorizontal: 12,
  },
  yearPill: {
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  yearText: {
    fontSize: 12,
    fontWeight: "900",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 12,
  },
  monthPill: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flexBasis: "23%",
    flexGrow: 1,
    paddingVertical: 8,
  },
  monthText: {
    fontSize: 11,
    fontWeight: "900",
  },
  weekGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 14,
  },
  weekday: {
    flexBasis: "14.285%",
    fontSize: 10,
    fontWeight: "900",
    paddingBottom: 7,
    textAlign: "center",
  },
  dayCell: {
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    flexBasis: "12.6%",
    justifyContent: "center",
    margin: "0.84%",
    minHeight: 36,
  },
  dayText: {
    fontSize: 13,
    fontWeight: "900",
  },
  disabledDayCell: {
    opacity: 0.38,
  },
});
