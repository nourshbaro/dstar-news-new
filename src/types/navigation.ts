export type TabKey = "home" | "briefing" | "epaper" | "profile";

export const navItems: { key: TabKey; label: string; icon: string }[] = [
  { key: "home", label: "Home", icon: "⌂" },
  { key: "briefing", label: "Briefing", icon: "⌕" },
  { key: "epaper", label: "E-paper", icon: "▣" },
  { key: "profile", label: "myDST", icon: "profile" },
];
