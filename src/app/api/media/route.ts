import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth/origin";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { MEDIA_TYPES, matchesType, type MediaType } from "@/lib/media/rules";
import { deleteObject, publicBase, r2Ready, readStart, signUpload } from "@/lib/media/r2";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  const user = await getSession();
  if (!user?.verified || (user.role !== "admin" && user.role !== "superadmin")) return fail("Not allowed.", 403);
  if (!r2Ready) return fail("Cloudflare storage is not configured yet.", 503);
  const body = (await req.json().catch(() => ({}))) as { type?: string; size?: number; key?: string; alt?: string };
  const type = body.type as MediaType;
  if (!Object.hasOwn(MEDIA_TYPES, type)) return fail("Use a JPG, PNG, WebP or PDF file.");
  const { ext, max } = MEDIA_TYPES[type];
  try {
    // Step 1: authorise an upload.
    if (!body.key) {
      const size = Number(body.size);
      if (!Number.isInteger(size) || size < 1 || size > max * 1024 * 1024) return fail(`Maximum size is ${max} MB.`);
      const key = `uploads/${new Date().getFullYear()}/${randomUUID()}.${ext}`;
      return NextResponse.json({ key, uploadUrl: await signUpload(key, type, size) });
    }
    // Step 2: inspect what arrived, then record it.
    if (!new RegExp(`^uploads/\\d{4}/[0-9a-f-]{36}\\.${ext}$`).test(body.key)) return fail("Invalid file.");
    const res = await readStart(body.key);
    if (!res.ok) return fail("The upload did not arrive. Please try again.");
    if (!matchesType(type, new Uint8Array(await res.arrayBuffer()))) {
      await deleteObject(body.key);
      return fail("That file is not a valid JPG, PNG, WebP or PDF.");
    }
    const url = `${publicBase}/${body.key}`;
    await db().collection("media").doc(body.key.split("/").pop()!.split(".")[0]!).set({ key: body.key, url, type, alt: String(body.alt ?? "").slice(0, 200), uploadedBy: user.uid, createdAt: new Date() });
    return NextResponse.json({ url });
  } catch (e) {
    console.error("media", e);
    return fail("Upload failed. Please try again.", 500);
  }
}
