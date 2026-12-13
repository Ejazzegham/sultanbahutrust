import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { findProgram } from "@/config/appeal-programs";
import { allow } from "@/lib/api";
import { sameOrigin } from "@/lib/auth/origin";
import { getSession } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";
import { adminReady, db } from "@/lib/firebase/admin";
import { bankDetails } from "@/lib/payments/methods";
import { published } from "@/services/firestore";
import { currency, formatMoney } from "@/lib/utils";

const schema = z.object({
  target: z.string().regex(/^(general|(projects|causes|appeals|programs):[\w-]{1,100})$/),
  amount: z.coerce.number().int("Enter a whole amount").min(1, "Enter an amount").max(10_000_000),
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  phone: z.string().trim().max(20).default(""),
  message: z.string().trim().max(500).default(""),
  anonymous: z.boolean(),
  website: z.string().max(0).optional(),
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input.", 400);
  const bank = bankDetails();
  if (!adminReady) return fail("Online donation recording is not set up yet. No donation was made.", 503);
  const { website: _honeypot, target, ...data } = parsed.data;
  try {
    if (!(await allow(req, "donations"))) return fail("Too many attempts. Please try again in an hour.", 429);
    let targetPath: string | null = null;
    let targetTitle = "General fund";
    if (target.startsWith("programs:")) {
      // fixed appeals live in the code, so there is no database record to add the amount to
      const program = findProgram(target.slice("programs:".length));
      if (!program) return fail("That appeal is no longer available.", 400);
      targetTitle = program.title;
    } else if (target !== "general") {
      const [collection, slug] = target.split(":") as [string, string];
      const item = (await published(collection)).find((x) => x.slug === slug);
      if (!item) return fail("That project or cause is no longer available.", 400);
      targetPath = `${collection}/${item.id}`;
      targetTitle = item.title;
    }
    const reference = `SBT-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
    await db().collection("donations").doc(reference).create({
      ...data, reference, targetPath, targetTitle, currency, status: "pending", method: "bank-transfer",
      frequency: "one-time", donorId: (await getSession())?.uid ?? null,
      createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
    });
    const emailed = await sendEmail(data.email, "Donation pledge recorded",
      `Reference: ${reference}\nAmount: ${formatMoney(data.amount)}\nFor: ${targetTitle}\n\nTransfer to:\n${bank}\n\nQuote the reference. A receipt is issued after we confirm the payment.`);
    return NextResponse.json({ ok: true, reference, bank, emailed });
  } catch (e) {
    console.error("donation", e);
    return fail("We could not record your donation. Please try again.", 500);
  }
}
