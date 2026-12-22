import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";
import { productPage } from "../src/pages.mjs";
import { sample } from "../src/sample.mjs";

const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("price formats cents with two decimals and thousands separators", () => {
  assert.equal(price(1850), "$18.50");
  assert.equal(price(123400), "$1,234.00");
  assert.equal(price(0), "$0.00");
  assert.equal(price(5), "$0.05");
  assert.equal(price(-1850), "-$18.50");
});

test("prices are formatted on pages and in the orders export", () => {
  const app = open();
  const home = app({ url: "/" }).body;
  assert.match(home, /\$18\.50/);
  assert.match(home, /\$1,234\.00/);
  assert.doesNotMatch(home, /\$18\.5</);
  assert.doesNotMatch(home, /\$1234</);

  const csv = ordersCsv([
    { id: "1", date: "2027-01-04", customer: "Ada", total: 1850 },
    { id: "2", date: "2027-01-05", customer: "Grace", total: 123400 },
  ]);
  assert.match(csv, /\$18\.50/);
});

test("a sold-out product says Sold out on its tile", () => {
  const home = open()({ url: "/" }).body;
  const soldOutTile = home.match(/<a class="tile"[^>]*>[^]*?Crème Brûlée Beans[^]*?<\/a>/)?.[0] ?? "";
  assert.match(soldOutTile, /Sold out/);

  const inStockTile = home.match(/<a class="tile"[^>]*>[^]*?Campfire Mug[^]*?<\/a>/)?.[0] ?? "";
  assert.doesNotMatch(inStockTile, /Sold out/);
});

test("a sold-out product page says Sold out with no add button", () => {
  const soldOut = sample().products.find((p) => p.stock === 0);
  const html = productPage(soldOut);
  assert.match(html, /Sold out/);
  assert.doesNotMatch(html, /<button>/);
  assert.doesNotMatch(html, /Add to cart/);

  const inStock = sample().products.find((p) => p.stock > 0);
  const inStockHtml = productPage(inStock);
  assert.match(inStockHtml, /<button>Add to cart<\/button>/);
  assert.doesNotMatch(inStockHtml, /Sold out/);
});
