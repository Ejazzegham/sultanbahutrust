import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;

export const FacebookIcon = (p: P) => (
  <svg {...base} {...p}><path d="M13.5 21v-7.5h2.5l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5H16.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.400-3.8 3.900v2.300H8v3h2.500V21h3z" /></svg>
);
export const XIcon = (p: P) => (
  <svg {...base} {...p}><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.300L5.300 21H2.200l7.300-8.300L2 3h6.400l4.400 5.800L17.800 3zm-1.100 16.200h1.700L7.400 4.700H5.600l11.100 14.500z" /></svg>
);
export const YoutubeIcon = (p: P) => (
  <svg {...base} {...p}><path d="M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800zM10 15V9l5.200 3L10 15z" /></svg>
);
export const LinkedinIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4.500 8.800h3V20h-3V8.800zM6 4a1.700 1.700 0 1 1 0 3.500A1.700 1.700 0 0 1 6 4zm3.700 4.800h2.900v1.500c.4-.8 1.400-1.700 3-1.700 3.100 0 3.700 2 3.700 4.700V20h-3v-5.900c0-1.400 0-3.200-2-3.200s-2.200 1.500-2.200 3.100V20h-3V8.800z" /></svg>
);
export const InstagramIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...p}>
    <rect x="3.500" y="3.500" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.200" cy="6.800" r="0.600" fill="currentColor" />
  </svg>
);
