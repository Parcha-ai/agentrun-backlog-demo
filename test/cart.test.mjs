import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { cartTotal, lineTotal } from "../src/cart.mjs";
import { price } from "../src/money.mjs";
import { sample } from "../src/sample.mjs";

const mug = { name: "Campfire Mug", price: 1850 };
const beans = { name: "Café Blend", price: 1450 };

test("three mugs cost three times one mug", () => {
  assert.equal(cartTotal([{ product: mug, qty: 3 }]), 5550);
});

test("a discount is a percentage of the whole line", () => {
  assert.equal(lineTotal({ product: beans, qty: 2, discount: 10 }), 2610);
});

test("a line is whole cents, and the total is the sum of the lines", () => {
  const line = { product: { price: 999 }, qty: 1, discount: 15 };
  assert.equal(lineTotal(line), 849);
  assert.equal(cartTotal([line, line]), 1698);
});

test("an empty cart costs nothing", () => {
  assert.equal(cartTotal([]), 0);
});

test("the cart page shows each line's cost and discount above the total", () => {
  const { body } = shop(sample())({ url: "/cart" });
  const [mugs, coffee] = body.match(/<tr>.*?<\/tr>/g);
  assert.ok(mugs.includes(`<td>${price(5550)}</td>`));
  assert.ok(!mugs.includes("% off"));
  assert.ok(coffee.includes("10% off"));
  assert.ok(coffee.includes(`<td>${price(2610)}</td>`));
  assert.ok(body.indexOf(`Total ${price(8160)}<`) > body.indexOf("</table>"));
});
