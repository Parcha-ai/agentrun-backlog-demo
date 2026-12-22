import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { cartTotal, lineTotal } from "../src/cart.mjs";
import { price } from "../src/money.mjs";
import { sample } from "../src/sample.mjs";

const mug = { name: "Campfire Mug", price: 1850 };

test("three mugs cost three times one mug", () => {
  assert.equal(cartTotal([{ product: mug, qty: 3 }]), 5550);
});

test("a discount is a percentage of the whole line", () => {
  assert.equal(lineTotal({ product: { price: 1450 }, qty: 2, discount: 10 }), 2610);
});

test("the total is the sum of the lines, each in whole cents", () => {
  const line = { product: { price: 333 }, qty: 1, discount: 10 };
  assert.equal(lineTotal(line), 300);
  assert.equal(cartTotal([line, line]), 600);
});

test("an empty cart costs nothing", () => {
  assert.equal(cartTotal([]), 0);
});

test("the cart page shows each line's discount and total above the cart's total", () => {
  const { body } = shop(sample())({ url: "/cart" });
  const rows = body.match(/<tr>.*?<\/tr>/g);
  assert.equal(rows.length, 2);
  assert.ok(rows[0].endsWith(`<td></td><td>${price(5550)}</td></tr>`));
  assert.ok(rows[1].endsWith(`<td>10% off</td><td>${price(2610)}</td></tr>`));
  assert.ok(body.indexOf(`Total ${price(8160)}`) > body.indexOf("</table>"));
});
