import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";

const header = "id,date,customer,total";
const orders = [
  { id: 1, date: "2027-01-03", customer: "Ada", total: 100 },
  { id: 2, date: "2027-01-04", customer: "Bean, Bean", total: 200 },
  { id: 3, date: "2027-01-05", customer: 'Jo "Joe"', total: 300 },
  { id: 4, date: "2027-01-06", customer: "Grace", total: 400 },
];
const commaRow = `2,2027-01-04,"Bean, Bean",${price(200)}`;
const quoteRow = `3,2027-01-05,"Jo ""Joe""",${price(300)}`;
const lastRow = `4,2027-01-06,Grace,${price(400)}`;
const answer = shop({ orders });

test("the full export quotes special fields and includes the last order", () => {
  const response = answer({ url: "/admin/orders.csv" });
  assert.equal(response.status, 200);
  assert.equal(response.body, [header, `1,2027-01-03,Ada,${price(100)}`, commaRow, quoteRow, lastRow].join("\n"));
});

test("a single order with a multiline name stays in one CSV record", () => {
  const order = { ...orders[0], customer: "Ada\r\nLee" };
  assert.equal(ordersCsv([order]), `${header}\n1,2027-01-03,"Ada\r\nLee",${price(100)}`);
});

test("date ranges include both endpoints and exclude surrounding orders", () => {
  const response = answer({ url: "/admin/orders.csv?from=2027-01-04&to=2027-01-05" });
  assert.equal(response.body, [header, commaRow, quoteRow].join("\n"));
});

test("equal bounds select just one day, even on the last day", () => {
  const response = answer({ url: "/admin/orders.csv?from=2027-01-06&to=2027-01-06" });
  assert.equal(response.body, `${header}\n${lastRow}`);
});
