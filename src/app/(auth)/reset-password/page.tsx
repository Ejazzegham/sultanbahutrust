import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "Account action", robots: { index: false } };

/** Firebase uses one action URL for all email links, so this page handles verification too. */
export default async function Page({ searchParams }: { searchParams: Promise<{ mode?: string; oobCode?: string }> }) {
  const { mode, oobCode } = await searchParams;
  if (!oobCode) {
    return <p className="text-center">Open this page from the link in your email, or <Link href="/forgot-password" className="underline">request a new one</Link>.</p>;
  }
  return <AuthForm mode={mode === "verifyEmail" ? "verify" : "reset"} code={oobCode} />;
}
