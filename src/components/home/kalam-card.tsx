"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import s from "./kalam-card.module.css";
import { startKalamEffects } from "./kalam-effects";

const img = (name: string, alt: string, className?: string) => (
  <Image src={`/images/kalam/${name}.webp`} alt={alt} width={600} height={600} unoptimized className={className} style={{ height: "auto" }} />
);

export function KalamCard() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? startKalamEffects(ref.current) : undefined), []);

  return (
    <div ref={ref} className={s.card} role="img" aria-label="Animated calligraphy: Hoo, Allah, Muhammad">
      <div className={s.rays} aria-hidden>
        {[s.ra, s.rb, s.rc].map((c) => (
          <canvas key={c} data-ray className={`${s.rl} ${c}`} width={720} height={720} />
        ))}
      </div>
      <div className={s.halo} aria-hidden />
      <canvas data-dust className={s.dust} aria-hidden />
      <div className={`${s.part} ${s.hoo}`}><div className={s.beat}>{img("hoo", "")}</div></div>
      <div className={`${s.part} ${s.allah}`}><div className={s.beat}>{img("allah-heart", "")}{img("allah", "", s.lt)}</div></div>
      <div className={`${s.part} ${s.muh}`}><div className={s.beat}>{img("muhammad-heart", "")}{img("muhammad", "", s.lt)}</div></div>
    </div>
  );
}
