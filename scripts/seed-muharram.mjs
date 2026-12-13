// Adds the Muharram appeal to Firestore so it can be edited in the admin dashboard. Never overwrites.
import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
});
const data = JSON.parse(readFileSync(new URL("../src/config/muharram.json", import.meta.url), "utf8"));
try {
  await getFirestore().collection("appeals").doc(data.slug).create({ ...data, showInSidebar: true, order: 0, raised: 0, published: true, deleted: false });
  console.log("Muharram appeal added.");
} catch (e) {
  if (e.code !== 6) throw e;
  console.log("Muharram appeal already exists.");
}
