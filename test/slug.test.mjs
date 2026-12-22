import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { slug } from "../src/catalog.mjs";
import { sample } from "../src/sample.mjs";

test("slugs strip combining accents and trim runs of symbols", () => {
  assert.equal(slug("**Cafe\u0301 & Tea!"), "cafe-tea");
});

for (const [old, current, name] of [
  ["cr-me-br-l-e-beans", "creme-brulee-beans", "Crème Brûlée Beans"],
  ["the-big-one--1-l-", "the-big-one-1-l", "The Big One (1 L)"],
  ["caf--blend", "cafe-blend", "Café Blend"],
  ["mug---saucer", "mug-saucer", "Mug &amp; Saucer"],
]) {
  test(`${old} redirects permanently to the product linked from home`, () => {
    const answer = shop(sample());
    const url = `/products/${current}`;
    assert.ok(answer({ url: "/" }).body.includes(`href="${url}"`));
    const redirect = answer({ url: `/products/${old}` });
    assert.equal(redirect.status, 301);
    assert.equal(redirect.headers.location, url);
    const page = answer({ url });
    assert.equal(page.status, 200);
    assert.ok(page.body.includes(`<h1>${name}</h1>`));
  });
}
