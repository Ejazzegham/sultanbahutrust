/** Library page sections, in the order they appear. `key` is what the admin picks under "Section". */
export const librarySections = [
  { key: "quran", label: "Quran Pak", text: "Read or download the Holy Quran.", action: "Read" },
  { key: "tarjuma", label: "Tarjuma", text: "Translations of the Holy Quran.", action: "Read" },
  { key: "tafseer", label: "Tafseer", text: "Commentaries that explain the Quran.", action: "Read" },
  { key: "books", label: "Books", text: "Books on faith, Tasawwuf and the teachings of Hazrat Sultan Bahu.", action: "Read" },
  { key: "mobile-apps", label: "Mobile Apps", text: "Apps for Android and iPhone.", action: "Open" },
  { key: "desktop-software", label: "Desktop Software", text: "Programs for your computer.", action: "Download" },
  { key: "other-links", label: "Useful Links", text: "Other websites and resources.", action: "Visit" },
] as const;

export type LibrarySection = (typeof librarySections)[number]["key"];
