import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";
import { homePage, productPage, searchPage } from "../src/pages.mjs";
import { sample } from "../src/sample.mjs";

const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("price formats cents with two decimals and thousands separators", () => {
  assert.equal(price(1850), "$18.50");
  assert.equal(price(123400), "$1,234.00");
  assert.equal(price(0), "$0.00");
  assert.equal(price(5), "$0.05");
  assert.equal(price(100000000), "$1,000,000.00");
});

test("pages and export format prices consistently", () => {
  const app = open();
  const home = app({ url: "/" }).body;
  assert.match(home, /\$18\.50/);
  assert.match(home, /\$1,234\.00/);
  assert.doesNotMatch(home, /\$18\.5</);
  assert.doesNotMatch(home, /\$1234</);

  const mug = app({ url: "/products/campfire-mug" }).body;
  assert.match(mug, /\$18\.50/);

  const csv = ordersCsv([
    { id: "1", date: "2027-01-01", customer: "Ada", total: 1850 },
    { id: "2", date: "2027-01-02", customer: "Grace", total: 123400 },
    { id: "3", date: "2027-01-03", customer: "Lin", total: 500 },
  ]);
  assert.match(csv, /\$18\.50/);
  assert.match(csv, /\$1,234\.00/);
});

test("sold out product says Sold out on its tile", () => {
  const { products } = sample();
  const soldOut = products.find((p) => p.stock === 0);
  const inStock = products.find((p) => p.stock > 0);

  const home = homePage([soldOut]);
  assert.match(home, /Sold out/);

  const search = searchPage("Crème", [soldOut]);
  assert.match(search, /Sold out/);

  assert.doesNotMatch(homePage([inStock]), /Sold out/);
});

test("sold out product says Sold out on its page with no add button", () => {
  const { products } = sample();
  const soldOut = products.find((p) => p.stock === 0);
  const inStock = products.find((p) => p.stock > 0);

  const soldOutHtml = productPage(soldOut);
  assert.match(soldOutHtml, /Sold out/);
  assert.doesNotMatch(soldOutHtml, /<button>/);
  assert.doesNotMatch(soldOutHtml, /Add to cart/);

  const inStockHtml = productPage(inStock);
  assert.doesNotMatch(inStockHtml, /Sold out/);
  assert.match(inStockHtml, /<button>Add to cart<\/button>/);
});
