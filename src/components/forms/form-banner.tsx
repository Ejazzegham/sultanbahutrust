import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function FormBanner({ kind, children }: { kind: "info" | "error" | "success"; children: React.ReactNode }) {
  const Icon = kind === "success" ? CheckCircle2 : kind === "error" ? AlertTriangle : Info;
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-2xl border p-4 text-sm",
        kind === "success" && "border-brand-600/30 bg-brand-50 text-brand-900",
        kind === "error" && "border-red-300 bg-red-50 text-red-900",
        kind === "info" && "border-gold-500/40 bg-gold-100 text-[#5a4812]",
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
