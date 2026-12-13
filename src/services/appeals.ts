import "server-only";
import { adminReady } from "@/lib/firebase/admin";
import { published } from "@/services/firestore";
import type { ContentBlock } from "@/types/content";

export interface Appeal {
  id: string; slug: string; title: string; summary: string; imageUrl?: string; imageAlt?: string; phone?: string;
  options: string[]; body: ContentBlock[]; showInSidebar: boolean; order: number;
}

export async function listAppeals(): Promise<Appeal[]> {
  if (!adminReady) return [];
  return (await published("appeals"))
    .map((a) => ({ ...a, options: Array.isArray(a.options) ? a.options : [], order: Number(a.order) || 0 }) as unknown as Appeal)
    .sort((a, b) => a.order - b.order);
}

export const getAppeal = async (slug: string) => (await listAppeals()).find((a) => a.slug === slug) ?? null;
