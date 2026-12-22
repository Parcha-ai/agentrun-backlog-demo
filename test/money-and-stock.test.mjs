import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";
import { homePage, productPage } from "../src/pages.mjs";
import { sample } from "../src/sample.mjs";

const open = () => shop({ ...sample(), now: () => Date.parse("2027-01-10") });

test("price formats cents with two decimals and thousands separators", () => {
  assert.equal(price(1850), "$18.50");
  assert.equal(price(123400), "$1,234.00");
  assert.equal(price(0), "$0.00");
  assert.equal(price(5), "$0.05");
  assert.equal(price(100000000), "$1,000,000.00");
});

test("pages show formatted prices", () => {
  const home = open()({ url: "/" }).body;
  assert.match(home, /\$18\.50/);
  assert.match(home, /\$1,234\.00/);

  const product = open()({ url: "/products/espresso-machine" }).body;
  assert.match(product, /\$1,234\.00/);
});

test("orders export formats prices", () => {
  const csv = ordersCsv([
    { id: "1001", date: "2027-01-04", customer: "Ada", total: 5550 },
    { id: "1002", date: "2027-01-05", customer: "Grace", total: 123400 },
    { id: "1003", date: "2027-01-06", customer: "Lin", total: 1850 },
  ]);
  assert.match(csv, /\$55\.50/);
  assert.match(csv, /\$1,234\.00/);
});

test("out-of-stock product says Sold out on its tile", () => {
  const inStock = { id: "p1", name: "Campfire Mug", price: 1850, stock: 12, art: "🏕️", about: "Enamel." };
  const outOfStock = { id: "p4", name: "Crème Brûlée Beans", price: 1600, stock: 0, art: "🍮", about: "Dessert." };

  const html = homePage([inStock, outOfStock]);
  assert.match(html, /Crème Brûlée Beans<\/b><span>\$16\.00<\/span><span class="sold-out">Sold out<\/span>/);
  assert.doesNotMatch(html, /Campfire Mug<\/b><span>\$18\.50<\/span><span class="sold-out">/);
});

test("out-of-stock product says Sold out on its page with no add button", () => {
  const outOfStock = { id: "p4", name: "Crème Brûlée Beans", price: 1600, stock: 0, art: "🍮", about: "Dessert." };
  const html = productPage(outOfStock);
  assert.match(html, /Sold out/);
  assert.doesNotMatch(html, /<button>/);
});

test("in-stock product has an Add to cart button and does not say Sold out", () => {
  const inStock = { id: "p1", name: "Campfire Mug", price: 1850, stock: 12, art: "🏕️", about: "Enamel." };
  const html = productPage(inStock);
  assert.match(html, /<button>Add to cart<\/button>/);
  assert.doesNotMatch(html, /Sold out/);
});
