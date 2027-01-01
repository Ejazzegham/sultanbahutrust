"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { jamatDb } from "@/lib/jamat/db";
import { type Picture, removePictures, uploadPictures, uploadsReady } from "@/lib/jamat/media";

const done = (msg: string): never => {
  revalidatePath("/jamat-e-bahu");
  return redirect(`/admin/jamat/posts?msg=${msg}`);
};
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const docId = (f: FormData) => {
  const id = text(f, "id", 40);
  return /^[A-Za-z0-9]{10,40}$/.test(id) ? id : done("invalid");
};
const log = (userId: string, action: string, record: string) =>
  db().collection("activityLogs").add({ userId, action, record, createdAt: FieldValue.serverTimestamp() });

function eventFields(f: FormData) {
  const date = new Date(`${text(f, "date", 10)}T12:00:00+05:00`);
  const eventLocation = text(f, "place", 200);
  return Number.isNaN(date.getTime()) || !eventLocation ? done("event") : { eventDate: Timestamp.fromDate(date), eventLocation };
}

/** Creates a post, or edits one when an id is given. A new event becomes the primary event, as in the app. */
export async function savePost(f: FormData) {
  const admin = await requireAdmin();
  const title = text(f, "title", 150);
  const caption = text(f, "caption", 5000);
  if (!title || !caption) done("invalid");
  const d = jamatDb();
  const editing = Boolean(f.get("id"));
  const id = editing ? docId(f) : d.collection("posts").doc().id;
  const isEvent = f.get("type") === "event";
  const event = isEvent ? eventFields(f) : null;
  const now = FieldValue.serverTimestamp();

  const files = editing ? [] : f.getAll("pictures").filter((x): x is File => x instanceof File && x.size > 0);
  let media: Picture[] = [];
  if (files.length) {
    if (!uploadsReady || files.length > 5 || files.some((x) => !["image/jpeg", "image/png", "image/webp"].includes(x.type))) done("picture");
    try { media = await uploadPictures(id, files); } catch { done("picture"); }
  }

  await d.runTransaction(async (t) => {
    const post = d.collection("posts").doc(id);
    const eventRef = d.collection("events").doc(id);
    if (editing) {
      const hasEvent = (await t.get(eventRef)).exists;
      t.update(post, { title, caption, updatedAt: now });
      if (event && hasEvent) t.update(eventRef, { title, description: caption, ...event });
      return;
    }
    const control = d.collection("systemSettings").doc("primaryEvent");
    const current = event ? (await t.get(control)).data() : undefined;
    const old = current?.activeEventId ? await t.get(d.collection("events").doc(current.activeEventId)) : undefined;
    for (const m of media) {
      t.set(d.collection("appMedia").doc(m.path.split("/")[2]!.split(".")[0]!), {
        storagePath: m.path, publicUrl: m.url, mediaType: "image", fileSize: m.size, ownerPostId: id, ownerEventId: isEvent ? id : null,
        uploadStatus: "published", deletionStatus: "none", createdAt: now, publishedAt: now, uploadedBy: admin.uid,
      });
    }
    t.create(post, { title, caption, media, postType: isEvent ? "event" : "text", published: true, archived: false, publishedAt: now, createdBy: admin.uid });
    if (!event) return;
    t.create(eventRef, { title, description: caption, ...event, relatedPostId: id, isPrimary: true, status: "active", publishedAt: now });
    if (old?.exists) t.update(old.ref, { isPrimary: false, status: "replaced", replacedAt: now });
    t.set(control, { activeEventId: id, updatedAt: now, updatedBy: admin.uid, version: (current?.version ?? 0) + 1 });
  }).catch(async (e) => {
    await removePictures(media);
    throw e;
  });
  await log(admin.uid, editing ? "jamat.post.update" : "jamat.post.publish", id);
  done("saved");
}

export async function changePost(f: FormData) {
  const admin = await requireAdmin();
  const id = docId(f);
  const what = text(f, "what", 6);
  const d = jamatDb();
  const ref = d.collection("posts").doc(id);
  if (what === "delete") {
    if (admin.role !== "superadmin" || f.get("confirm") !== "on") done("forbidden");
    const post = (await ref.get()).data();
    if (!post || post.media?.length) done("media"); // files in storage can only be removed safely by the app's server
    const control = d.collection("systemSettings").doc("primaryEvent");
    await d.runTransaction(async (t) => {
      const current = (await t.get(control)).data();
      t.delete(ref);
      t.delete(d.collection("events").doc(id));
      if (current?.activeEventId === id) t.update(control, { activeEventId: null, updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.uid, version: (current.version ?? 0) + 1 });
    });
  } else await ref.update({ archived: what === "hide", updatedAt: FieldValue.serverTimestamp() });
  await log(admin.uid, `jamat.post.${what}`, id);
  done("saved");
}

export async function setLive(f: FormData) {
  const admin = await requireAdmin();
  const ref = jamatDb().collection("systemSettings").doc("live");
  const stamp = { updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.uid };
  if (f.get("what") === "end") await ref.set({ active: false, ...stamp });
  else {
    const title = text(f, "title", 100);
    const link = text(f, "link", 500);
    const videoId = /^(?:https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/))([\w-]{11})(?:[?&#/]|$)/.exec(link)?.[1];
    const source = videoId ? { kind: "youtube", videoId } : /^https:\/\/\S+\.m3u8(\?\S*)?$/i.test(link) ? { kind: "hls", url: link } : done("link");
    if (!title) done("invalid");
    await ref.set({ active: true, title, ...source, startedAt: FieldValue.serverTimestamp(), ...stamp });
  }
  await log(admin.uid, f.get("what") === "end" ? "jamat.live.end" : "jamat.live.start", "live");
  done("saved");
}

/** The newest build live on Google Play. Older installs then show an update banner. */
export async function setAppBuild(f: FormData) {
  const admin = await requireAdmin();
  const androidBuild = Number(f.get("build"));
  if (admin.role !== "superadmin" || !Number.isInteger(androidBuild) || androidBuild < 1) done("build");
  await jamatDb().collection("systemSettings").doc("appVersion").set({ androidBuild, updatedAt: FieldValue.serverTimestamp(), updatedBy: admin.uid });
  await log(admin.uid, "jamat.app.version", String(androidBuild));
  done("saved");
}
