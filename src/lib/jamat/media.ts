import "server-only";
import { randomUUID } from "node:crypto";
import { AwsClient } from "aws4fetch";
import sharp from "sharp";

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_R2_ACCESS_KEY_ID: accessKeyId, CLOUDFLARE_R2_SECRET_ACCESS_KEY: secretAccessKey, CLOUDFLARE_R2_BUCKET: bucket, JAMAT_MEDIA_URL: base } = process.env;
export const uploadsReady = Boolean(account && accessKeyId && secretAccessKey && bucket && base);

export type Picture = { url: string; path: string; type: "image"; size: number; width: number; height: number };

const send = async (method: "PUT" | "DELETE", path: string, body?: Uint8Array) => {
  const client = new AwsClient({ accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey!, service: "s3", region: "auto" });
  const res = await client.fetch(`https://${account}.r2.cloudflarestorage.com/${bucket}/${path}`, {
    method, body: body as BodyInit | undefined, headers: body ? { "Content-Type": "image/webp" } : undefined,
  });
  if (!res.ok) throw new Error(`Storage ${method} failed (${res.status})`);
};

export const removePictures = (list: Picture[]) => Promise.allSettled(list.map((p) => send("DELETE", p.path)));

/** Converts to WebP (which also drops camera location data) and stores in the app's folder layout. */
export async function uploadPictures(postId: string, files: File[]): Promise<Picture[]> {
  const done: Picture[] = [];
  try {
    for (const file of files) {
      const { data, info } = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      const path = `posts/${postId}/${randomUUID()}.webp`;
      await send("PUT", path, data);
      done.push({ url: `${base!.replace(/\/$/, "")}/m/${path}`, path, type: "image", size: data.length, width: info.width, height: info.height });
    }
    return done;
  } catch (e) {
    await removePictures(done);
    throw e;
  }
}
