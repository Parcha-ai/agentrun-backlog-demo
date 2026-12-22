import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { slug } from "../src/catalog.mjs";
import { sample } from "../src/sample.mjs";

test("product addresses fold accents and trim repeated separators", () => {
  assert.equal(slug("  Crème Brûlée Beans!"), "creme-brulee-beans");
  assert.equal(slug("Cafe\u0301 & Tea"), "cafe-tea");
  assert.equal(slug("The Big One (1 L)"), "the-big-one-1-l");
});

test("newsletter links redirect once to the addresses shown in the shop", () => {
  const get = shop(sample());
  const home = get({ url: "/" }).body;
  for (const [old, current] of [
    ["cr-me-br-l-e-beans", "creme-brulee-beans"],
    ["the-big-one--1-l-", "the-big-one-1-l"],
    ["caf--blend", "cafe-blend"],
    ["mug---saucer", "mug-saucer"],
  ]) {
    const response = get({ url: `/products/${old}` });
    assert.equal(response.status, 301);
    assert.equal(response.headers.location, `/products/${current}`);
    assert.ok(home.includes(`href="${response.headers.location}"`));
    assert.equal(get({ url: response.headers.location }).status, 200);
  }
  assert.equal(get({ url: "/products/campfire-mug" }).status, 200);
});
