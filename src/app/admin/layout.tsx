import type { Metadata } from "next";
import { AdminShell, type NavGroup } from "@/components/admin/shell";
import { types } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { robots: { index: false } };

const href = (k: string) => (types[k]!.docId ? `/admin/content/${k}/${types[k]!.docId}` : `/admin/content/${k}`);
const item = (k: string) => ({ href: href(k), label: types[k]!.label.replace(/\s*\(.*\)\s*$/, ""), icon: k });
const present = (keys: string[]) => keys.filter((k) => Object.hasOwn(types, k)).map(item);

const known = new Set(["projects", "causes", "appeals", "news", "library", "shajra", "libraryAds", "ads", "testimonials", "reports", "privacy", "terms", "settings"]);

const groups: NavGroup[] = [
  { items: [{ href: "/admin", label: "Overview", icon: "overview" }] },
  { label: "Website content", items: present(["projects", "causes", "appeals", "news", "library", "shajra", "libraryAds", "ads", "testimonials"]) },
  {
    label: "Supporters",
    items: [
      { href: "/admin/donations", label: "Donations", icon: "donations" },
      { href: "/admin/users", label: "Donors and users", icon: "users" },
      { href: "/admin/volunteers", label: "Volunteers", icon: "volunteers" },
      { href: "/admin/jamat", label: "Jamat e Bahu members", icon: "users" },
      { href: "/admin/messages", label: "Contact messages", icon: "messages" },
    ],
  },
  // Any content type added to the schema later still appears in the menu.
  { label: "Pages and documents", items: [...present(["reports", "privacy", "terms"]), ...Object.keys(types).filter((k) => !known.has(k)).map(item)] },
  {
    label: "System",
    items: [
      ...present(["settings"]),
      { href: "/admin/media", label: "Media library", icon: "media" },
      { href: "/admin/logs", label: "Activity logs", icon: "logs" },
    ],
  },
];

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <AdminShell groups={groups} user={{ email: user.email, role: user.role }}>{children}</AdminShell>;
}
