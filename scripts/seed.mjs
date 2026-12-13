// Imports the SAMPLE content into an empty Firestore for testing. Never overwrites existing documents.
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { sampleArticleList, sampleCauseList, sampleProjectList } from "../src/config/sample-content.ts";

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
});
const db = getFirestore();
const sets = { causes: sampleCauseList, projects: sampleProjectList, news: sampleArticleList };
for (const [name, items] of Object.entries(sets)) {
  for (const item of items) {
    const data = { ...item, published: true, deleted: false, ...(name === "news" ? { publishedAt: new Date(item.publishedAt) } : {}) };
    await db.collection(name).doc(item.slug).create(data).then(() => console.log("added", name, item.slug), (e) => {
      if (e.code !== 6) throw e; // 6 = already exists
    });
  }
}

// Sample sidebar ads so the homepage sidebar can be tested.
for (const [i, p] of sampleProjectList.filter((x) => x.status === "in-progress").slice(0, 3).entries()) {
  await db.collection("sidebarAds").doc(p.slug).create({ projectSlug: p.slug, order: i, published: true, deleted: false }).catch((e) => {
    if (e.code !== 6) throw e;
  });
}
