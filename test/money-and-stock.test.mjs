import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";
import { productPage } from "../src/pages.mjs";
import { sample } from "../src/sample.mjs";

const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("price formats cents with two decimals and thousands commas", () => {
  assert.equal(price(1850), "$18.50");
  assert.equal(price(123400), "$1,234.00");
  assert.equal(price(0), "$0.00");
  assert.equal(price(5), "$0.05");
  assert.equal(price(100000000), "$1,000,000.00");
  assert.equal(price(-1850), "-$18.50");
});

test("pages and export format prices consistently", () => {
  const app = open();
  const home = app({ url: "/" }).body;
  assert.match(home, /\$18\.50/);
  assert.match(home, /\$1,234\.00/);
  assert.doesNotMatch(home, /\$18\.5</);
  assert.doesNotMatch(home, /\$1234</);

  const espresso = app({ url: "/products/espresso-machine" }).body;
  assert.match(espresso, /\$1,234\.00/);

  const cart = app({ url: "/cart" }).body;
  assert.match(cart, /\$18\.50/);
  assert.match(cart, /\$14\.50/);

  const club = app({ url: "/club" }).body;
  assert.match(club, /\$\d+\.\d{2} a month/);

  const csv = ordersCsv([
    { id: "1", date: "2027-01-01", customer: "Ada", total: 1850 },
    { id: "2", date: "2027-01-02", customer: "Grace", total: 123400 },
  ]);
  assert.match(csv, /\$18\.50/);
});

test("a sold-out product says Sold out on its tile and page with no add button", () => {
  const app = open();
  const home = app({ url: "/" }).body;
  assert.match(home, /Crème Brûlée Beans[\s\S]*?Sold out/);
  assert.doesNotMatch(home, /Campfire Mug<\/b><span>\$18\.50<\/span><span class="sold-out">/);

  const beans = sample().products.find((p) => p.stock === 0);
  const soldOutHtml = productPage(beans);
  assert.match(soldOutHtml, /Sold out/);
  assert.doesNotMatch(soldOutHtml, /<button/i);

  const mug = sample().products.find((p) => p.stock > 0);
  const inStockHtml = productPage(mug);
  assert.doesNotMatch(inStockHtml, /Sold out/);
  assert.match(inStockHtml, /<button>Add to cart<\/button>/);
});
