import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default async function Page() {
  if (await getSession()) redirect("/dashboard");
  return <AuthForm mode="forgot" />;
}
