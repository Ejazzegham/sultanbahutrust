/**
 * Library page sections, in the order they appear. `key` is what the admin picks under "Section".
 * Each section has its own binding colour: `tone` (main), `deep` (dark shade) and `tint` (pale background).
 */
export const librarySections = [
  { key: "quran", label: "Quran Pak", text: "Read or download the Holy Quran.", action: "Read", tone: "#0b6b45", deep: "#053d27", tint: "#eef7f1" },
  { key: "tarjuma", label: "Tarjuma", text: "Translations of the Holy Quran.", action: "Read", tone: "#0e6b79", deep: "#083f48", tint: "#ebf6f7" },
  { key: "tafseer", label: "Tafseer", text: "Commentaries that explain the Quran.", action: "Read", tone: "#8c2f45", deep: "#551a2a", tint: "#fbeff2" },
  { key: "books", label: "Books", text: "Books on faith, Tasawwuf and the teachings of Hazrat Sultan Bahu.", action: "Read", tone: "#33478f", deep: "#1d2a5c", tint: "#eff1fa" },
  { key: "mobile-apps", label: "Mobile Apps", text: "Apps for Android and iPhone.", action: "Open", tone: "#6d3a8c", deep: "#421f57", tint: "#f5eefa" },
  { key: "desktop-software", label: "Desktop Software", text: "Programs for your computer.", action: "Download", tone: "#a04d27", deep: "#642d14", tint: "#fbf1ec" },
  { key: "other-links", label: "Useful Links", text: "Other websites and resources.", action: "Visit", tone: "#85660f", deep: "#523e06", tint: "#faf5e5" },
] as const;

export type LibrarySection = (typeof librarySections)[number]["key"];
