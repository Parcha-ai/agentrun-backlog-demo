import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

for (const [oldSlug, newSlug] of [
  ["cr-me-br-l-e-beans", "creme-brulee-beans"],
  ["the-big-one--1-l-", "the-big-one-1-l"],
  ["caf--blend", "cafe-blend"],
  ["mug---saucer", "mug-saucer"],
]) {
  test(`the shop links to ${newSlug} and permanently redirects ${oldSlug}`, () => {
    const request = shop(sample());
    const url = `/products/${newSlug}`;
    assert.ok(request({ url: "/" }).body.includes(`href="${url}"`));
    const redirect = request({ url: `/products/${oldSlug}` });
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.location, url);
    assert.equal(request({ url }).status, 200);
  });
}
