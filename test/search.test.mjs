import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { search } from "../src/catalog.mjs";
import { sample } from "../src/sample.mjs";

const { products } = sample();
const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("search ignores accents and capitals", () => {
  assert.deepEqual(search(products, "cafe").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "CAFE").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "creme brulee").map((p) => p.name), ["Crème Brûlée Beans"]);
});

test("search ignores stray spaces and matches words in any order", () => {
  assert.deepEqual(search(products, "  blend   cafe  ").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "beans creme").map((p) => p.name), ["Crème Brûlée Beans"]);
  assert.deepEqual(search(products, "mug campfire").map((p) => p.name), ["Campfire Mug"]);
});

test("empty search results say nothing matched and show a few products", () => {
  const { status, body } = open()({ url: "/search?q=teapot" });
  assert.equal(status, 200);
  assert.match(body, /No results for “teapot”/);
  assert.match(body, /Nothing matched/);
  const tiles = body.match(/class="tile"/g) ?? [];
  assert.equal(tiles.length, 3);
});

test("matching search shows results via HTTP", () => {
  const { status, body } = open()({ url: "/search?q=cafe" });
  assert.equal(status, 200);
  assert.match(body, /Café Blend/);
  assert.doesNotMatch(body, /No results/);
});
