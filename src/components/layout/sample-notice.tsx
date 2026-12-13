import { siteConfig } from "@/config/site";

export function SampleNotice() {
  if (!siteConfig.showSampleNotice) return null;
  return (
    <div className="bg-gold-100 px-4 py-1.5 text-center text-xs font-medium text-[#5a4710]">
      Sample content shown for layout preview. Verified information is added through the admin dashboard.
    </div>
  );
}
