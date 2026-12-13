import "server-only";
import { AwsClient } from "aws4fetch";

const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_R2_ACCESS_KEY_ID: accessKeyId, CLOUDFLARE_R2_SECRET_ACCESS_KEY: secretAccessKey, CLOUDFLARE_R2_BUCKET: bucket } = process.env;
export const publicBase = process.env.R2_PUBLIC_URL?.replace(/\/$/, "") ?? "";
export const r2Ready = Boolean(account && accessKeyId && secretAccessKey && bucket && publicBase);

const client = () => new AwsClient({ accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey!, service: "s3", region: "auto" });
const objectUrl = (key: string) => `https://${account}.r2.cloudflarestorage.com/${bucket}/${key}`;

/** Five-minute upload link that is only valid for this exact type and size. */
export async function signUpload(key: string, type: string, size: number) {
  const req = await client().sign(`${objectUrl(key)}?X-Amz-Expires=300`, {
    method: "PUT",
    headers: { "Content-Type": type, "Content-Length": String(size) },
    aws: { signQuery: true, allHeaders: true },
  });
  return req.url;
}
export const readStart = (key: string) => client().fetch(objectUrl(key), { headers: { Range: "bytes=0-15" } });
export const deleteObject = async (key: string) => {
  const res = await client().fetch(objectUrl(key), { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error(`R2 delete failed: ${res.status}`); // 404: already gone, which is the goal
};
