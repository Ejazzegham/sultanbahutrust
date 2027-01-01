// Copies the Jamat e Bahu app's data into the website's Firebase and R2.
//   Check only (writes nothing):  node --env-file=.env.copy scripts/copy-app-data.mjs
//   Really copy:                  node --env-file=.env.copy scripts/copy-app-data.mjs --write
// It never deletes, and never overwrites something already at the destination.
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { AwsClient } from "aws4fetch";

const write = process.argv.includes("--write");
const need = (k) => process.env[k] || (console.error(`Missing setting: ${k}`), process.exit(1));
const firestore = (p) => getFirestore(initializeApp({ credential: cert({
  projectId: need(`${p}_PROJECT_ID`), clientEmail: need(`${p}_CLIENT_EMAIL`), privateKey: need(`${p}_PRIVATE_KEY`).replace(/\\n/g, "\n"),
}) }, p));
const storage = (p) => {
  const client = new AwsClient({ accessKeyId: need(`${p}_ACCESS_KEY_ID`), secretAccessKey: need(`${p}_SECRET_ACCESS_KEY`), service: "s3", region: "auto" });
  const base = `https://${need(`${p}_ACCOUNT_ID`)}.r2.cloudflarestorage.com/${need(`${p}_BUCKET`)}`;
  return { fetch: (path, init) => client.fetch(`${base}${path}`, init) };
};

const from = firestore("OLD"), to = firestore("NEW");
const oldR2 = storage("OLD_R2"), newR2 = storage("NEW_R2");
if (process.env.OLD_PROJECT_ID === process.env.NEW_PROJECT_ID) { console.error("Old and new project are the same."); process.exit(1); }

const collections = ["countries", "provinces", "districts", "tehsils", "localities", "khalifas", "khalifaAccounts", "members",
  "posts", "events", "systemSettings", "admins", "auditLogs", ["media", "appMedia"]];

for (const entry of collections) {
  const [source, target] = Array.isArray(entry) ? entry : [entry, entry];
  const docs = (await from.collection(source).get()).docs;
  let copied = 0, existing = 0;
  for (const d of docs) {
    const ref = to.collection(target).doc(d.id);
    if ((await ref.get()).exists) existing++;
    else { if (write) await ref.create(d.data()); copied++; }
  }
  console.log(`${target}: ${copied} ${write ? "copied" : "to copy"}, ${existing} already there`);
}

for (const prefix of ["geo/", "posts/", "events/"]) {
  let token = "", copied = 0, existing = 0;
  do {
    const res = await oldR2.fetch(`?list-type=2&prefix=${encodeURIComponent(prefix)}${token && `&continuation-token=${encodeURIComponent(token)}`}`);
    if (!res.ok) throw new Error(`Cannot list old storage (${res.status})`);
    const xml = await res.text();
    for (const [, key] of xml.matchAll(/<Key>([^<]+)<\/Key>/g)) {
      const head = await newR2.fetch(`/${key}`, { method: "HEAD" });
      if (head.ok) { existing++; continue; }
      if (head.status !== 404) throw new Error(`Cannot check new storage (${head.status})`);
      if (write) {
        const file = await oldR2.fetch(`/${key}`);
        if (!file.ok) throw new Error(`Cannot read ${key}`);
        const put = await newR2.fetch(`/${key}`, { method: "PUT", body: await file.arrayBuffer(), headers: { "Content-Type": file.headers.get("content-type") ?? "application/octet-stream" } });
        if (!put.ok) throw new Error(`Cannot write ${key} (${put.status})`);
      }
      copied++;
    }
    token = /<NextContinuationToken>([^<]+)</.exec(xml)?.[1] ?? "";
  } while (token);
  console.log(`${prefix} ${copied} files ${write ? "copied" : "to copy"}, ${existing} already there`);
}
console.log(write ? "Done." : "Check only. Nothing was written.");
