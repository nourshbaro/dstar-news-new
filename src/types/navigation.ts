export type TabKey = "home" | "briefing" | "tv" | "epaper" | "profile";

export const navItems: { key: TabKey; label: string; icon: string }[] = [
  { key: "home", label: "Home", icon: "⌂" },
  { key: "briefing", label: "Briefing", icon: "⌕" },
  { key: "tv", label: "TV", icon: "TV" },
  { key: "epaper", label: "E-paper", icon: "▣" },
  { key: "profile", label: "myDST", icon: "profile" },
];
