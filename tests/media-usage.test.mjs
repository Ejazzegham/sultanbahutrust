import test from "node:test";
import assert from "node:assert/strict";
import { scanUsage } from "../src/lib/media/usage-scan.ts";

const A = "uploads/2026/11111111-1111-4111-8111-111111111111.webp";
const B = "uploads/2026/22222222-2222-4222-8222-222222222222.jpg";
const C = "uploads/2025/33333333-3333-4333-8333-333333333333.pdf";
const D = "uploads/2026/44444444-4444-4444-8444-444444444444.png";

test("finds files used in plain fields, galleries, branch photos and pdf fields", () => {
  const used = scanUsage([
    { label: "Sidebar ads: Ad 1", data: { imageUrl: `https://cdn.example.com/${A}` } },
    { label: "Projects: School", data: { imageUrl: "/images/x.webp", gallery: [{ url: `https://cdn.example.com/${B}`, alt: "b" }], branches: [{ imageUrl: `https://cdn.example.com/${A}` }] } },
    { label: "Reports: 2025", data: { pdfUrl: `https://cdn.example.com/${C}` } },
  ]);
  assert.deepEqual([...used.keys()].sort(), [A, B, C].sort());
  assert.deepEqual(used.get(A), ["Sidebar ads: Ad 1", "Projects: School"]);
  assert.equal(used.has(D), false);
});

test("matches by storage key, so a changed public address does not make a file look unused", () => {
  const used = scanUsage([{ label: "Causes: Water", data: { imageUrl: `https://old-bucket.example.org/${A}` } }]);
  assert.equal(used.has(A), true);
});

test("a place is listed once even if it uses the same file twice", () => {
  const used = scanUsage([{ label: "Projects: School", data: { imageUrl: `https://x/${A}`, pageHero: { imageUrl: `https://x/${A}` } } }]);
  assert.deepEqual(used.get(A), ["Projects: School"]);
});

test("ignores other links and text that only looks similar", () => {
  const used = scanUsage([{ label: "News: Post", data: { body: "see /uploads/abc.jpg and https://example.com/uploads/2026/not-a-uuid.jpg", imageUrl: "/images/hero/volunteer.webp" } }]);
  assert.equal(used.size, 0);
});
