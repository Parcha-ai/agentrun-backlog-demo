import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { cartTotal, lineTotal } from "../src/cart.mjs";
import { price } from "../src/money.mjs";
import { sample } from "../src/sample.mjs";

const mug = { price: 1850 };

test("three mugs cost three times one mug", () => {
  assert.equal(cartTotal([{ product: mug, qty: 3 }]), 5550);
});

test("a discount is a percentage of the whole line", () => {
  assert.equal(lineTotal({ product: { price: 1450 }, qty: 2, discount: 10 }), 2610);
});

test("a line is whole cents, and the total is the sum of the lines", () => {
  const line = { product: { price: 995 }, qty: 1, discount: 10 };
  assert.equal(lineTotal(line), 896);
  assert.equal(cartTotal([line, line]), 1792);
});

test("an empty cart costs nothing", () => {
  assert.equal(cartTotal([]), 0);
});

test("the cart page shows each line's discount and total above the cart's total", () => {
  const { body } = shop(sample())({ url: "/cart" });
  const [, mugs, coffee] = body.split("<tr>");
  assert.ok(mugs.includes(`<td>${price(5550)}</td></tr>`));
  assert.ok(!mugs.includes("% off"));
  assert.ok(coffee.includes(`<td>10% off</td><td>${price(2610)}</td></tr>`));
  assert.ok(coffee.includes(`</table><p class="price">Total ${price(8160)}</p>`));
});
