import { requireAdmin } from "@/lib/auth/session";
import { adminAuth, db } from "@/lib/firebase/admin";
import { isoDate } from "@/services/firestore";

/** Quotes every cell and defuses values that spreadsheets would run as formulas. */
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const admin = await requireAdmin();
  const q = new URL(req.url).searchParams;
  const type = q.get("type") === "donors" ? "donors" : "donations";
  let rows: unknown[][];
  if (type === "donors") {
    const users = [];
    let token: string | undefined;
    do {
      const page = await adminAuth().listUsers(1000, token);
      users.push(...page.users);
      token = page.pageToken;
    } while (token);
    rows = [["name", "email", "role", "suspended", "joined"], ...users.map((u) => [u.displayName, u.email, u.customClaims?.role ?? "donor", u.disabled, u.metadata.creationTime])];
  } else {
    const [from, to] = [q.get("from") || "0000", q.get("to") || "9999"];
    const snap = await db().collection("donations").orderBy("createdAt", "desc").get();
    rows = [["date", "reference", "name", "email", "amount", "currency", "status", "for", "bank reference"],
      ...snap.docs.map((d) => [isoDate(d.get("createdAt")), d.id, d.get("name"), d.get("email"), d.get("amount"), d.get("currency"), d.get("status"), d.get("targetTitle"), d.get("paymentRef")])
        .filter((r) => String(r[0]) >= from && String(r[0]) <= to)];
  }
  await db().collection("activityLogs").add({ userId: admin.uid, action: `${type}.export`, record: type, change: null, createdAt: new Date() });
  return new Response(rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${type}.csv"`, "Cache-Control": "no-store" },
  });
}
