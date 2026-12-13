import test from "node:test";
import assert from "node:assert/strict";
import { allowedImage, matchesType } from "../src/lib/media/rules.ts";
import { sameOrigin } from "../src/lib/auth/origin.ts";

const req = (headers) => new Request("https://example.org/api", { headers });

test("sameOrigin accepts only a matching Origin", () => {
  assert.equal(sameOrigin(req({ origin: "https://example.org", host: "example.org" })), true);
  assert.equal(sameOrigin(req({ origin: "https://evil.test", host: "example.org" })), false);
  assert.equal(sameOrigin(req({ host: "example.org" })), false);
});

test("uploads must match their declared type", () => {
  assert.equal(matchesType("application/pdf", new TextEncoder().encode("%PDF-1.7")), true);
  assert.equal(matchesType("image/png", new TextEncoder().encode("<svg></svg>")), false);
});

test("only local or own-bucket images are allowed", () => {
  process.env.R2_PUBLIC_URL = "https://media.example.org";
  assert.equal(allowedImage("/logo.png"), true);
  assert.equal(allowedImage("https://media.example.org/a.webp"), true);
  assert.equal(allowedImage("//evil.test/a.png"), false);
  assert.equal(allowedImage("https://evil.test/a.png"), false);
});
