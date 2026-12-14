"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Plays the kalam when the section is on screen and pauses it when the visitor leaves.
 * Browsers block sound until the visitor has clicked, tapped or pressed a key,
 * so in that case playback starts on their first interaction.
 */
export function KalamAudio({ sectionId }: { sectionId: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const visible = useRef(false);
  const stopped = useRef(false); // the visitor pressed pause: do not restart on our own
  const [playing, setPlaying] = useState(false);

  const play = () => {
    audio.current?.play().catch(() => {
      // autoplay blocked: the listeners below retry on the first interaction
    });
  };

  useEffect(() => {
    const el = audio.current;
    const section = document.getElementById(sectionId);
    if (!el || !section) return;

    const auto = () => {
      if (visible.current && !stopped.current && el.paused && !el.ended) el.play().catch(() => {});
    };

    // "on screen" means the section has reached the middle band of the window
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = !!entry?.isIntersecting;
        if (visible.current) auto();
        else el.pause();
      },
      { rootMargin: "-30% 0px -30% 0px" },
    );
    io.observe(section);

    const events = ["pointerup", "keydown", "touchend"] as const;
    events.forEach((e) => window.addEventListener(e, auto));
    return () => {
      io.disconnect();
      events.forEach((e) => window.removeEventListener(e, auto));
      el.pause();
    };
  }, [sectionId]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      stopped.current = false;
      play();
    } else {
      stopped.current = true;
      el.pause();
    }
  };

  return (
    <>
      <audio ref={audio} src="/audio/jo-dam-ghafil.m4a" preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        type="button"
        // keep the window listeners from starting playback just before this click toggles it
        onPointerUp={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        onClick={toggle}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-gold-400 gold-text shadow-card transition-colors hover:bg-brand-800"
      >
        {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
        {playing ? "Pause kalam" : "Listen to the kalam"}
      </button>
    </>
  );
}
