import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { search } from "../src/catalog.mjs";
import { sample } from "../src/sample.mjs";

const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("search ignores accents and capitals", () => {
  const { products } = sample();
  assert.deepEqual(search(products, "cafe").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "CAFÉ").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "creme brulee").map((p) => p.name), ["Crème Brûlée Beans"]);
});

test("search ignores stray spaces and matches words in any order", () => {
  const { products } = sample();
  assert.deepEqual(search(products, "  blend   cafe  ").map((p) => p.name), ["Café Blend"]);
  assert.deepEqual(search(products, "beans   creme").map((p) => p.name), ["Crème Brûlée Beans"]);
});

test("search page finds Café Blend for cafe", () => {
  const { status, body } = open()({ url: "/search?q=cafe" });
  assert.equal(status, 200);
  assert.match(body, /Café Blend/);
});

test("empty search says nothing matched and shows a few products", () => {
  const { status, body } = open()({ url: "/search?q=teapot" });
  assert.equal(status, 200);
  assert.match(body, /No results for “teapot”/);
  assert.match(body, /Nothing matched/);
  assert.match(body, /Campfire Mug/);
  assert.match(body, /Café Blend/);
  assert.match(body, /Mug &amp; Saucer/);
});
