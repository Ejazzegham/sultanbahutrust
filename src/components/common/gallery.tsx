import { MediaImage } from "@/components/common/media-image";
import type { GalleryImage } from "@/types/content";

export function Gallery({ images, title = "Gallery" }: { images: GalleryImage[]; title?: string }) {
  if (images.length === 0) return null;
  return (
    <section aria-label={title}>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <li key={img.url} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line">
            <MediaImage src={img.url} alt={img.alt} sizes="(min-width:1024px) 20vw, 45vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
