export type ThemeName = "light" | "dark";

export type AppTheme = {
  name: ThemeName;
  bg: string;
  panel: string;
  panelAlt: string;
  text: string;
  muted: string;
  faint: string;
  line: string;
  accent: string;
  accentText: string;
  dangerBg: string;
  dangerBorder: string;
  imageBg: string;
  paper: string;
};

export const themes: Record<ThemeName, AppTheme> = {
  dark: {
    name: "dark",
    bg: "#000000",
    panel: "#0D0D0D",
    panelAlt: "#151515",
    text: "#FFFFFF",
    muted: "#A8A8A8",
    faint: "#767676",
    line: "#252525",
    accent: "#004DFF",
    accentText: "#FFFFFF",
    dangerBg: "#120000",
    dangerBorder: "#3D1515",
    imageBg: "#1B1B1B",
    paper: "#FFFFFF",
  },
  light: {
    name: "light",
    bg: "#FFFFFF",
    panel: "#FFFFFF",
    panelAlt: "#F4F4F4",
    text: "#000000",
    muted: "#4E4E4E",
    faint: "#777777",
    line: "#E1E1E1",
    accent: "#004DFF",
    accentText: "#FFFFFF",
    dangerBg: "#FFF3F3",
    dangerBorder: "#F0B7B7",
    imageBg: "#EEEEEE",
    paper: "#FFFFFF",
  },
};

export const layout = {
  pagePadding: 16,
  bottomNavHeight: 74,
  maxPhoneWidth: 430,
  maxTabletWidth: 1040,
};
