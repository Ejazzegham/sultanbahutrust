import { Logo } from "@/components/common/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center bg-[radial-gradient(40rem_24rem_at_50%_-10%,rgb(19_139_80/0.12),transparent_70%)] bg-brand-50 px-4 py-10">
      <Logo />
      <main id="main" className="mt-8 w-full max-w-md has-[[data-wide]]:max-w-4xl">
        {children}
      </main>
    </div>
  );
}
