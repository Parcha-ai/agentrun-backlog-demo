import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";

const header = "id,date,customer,total";
const orders = [
  { id: "1", date: "2027-01-03", customer: "Ada", total: 100 },
  { id: "2", date: "2027-01-04", customer: "Bean, Bean", total: 200 },
  { id: "3", date: "2027-01-05", customer: 'Grace "G"', total: 300 },
  { id: "4", date: "2027-01-06", customer: "Jo", total: 400 },
];
const fourth = `2,2027-01-04,"Bean, Bean",${price(200)}`;
const fifth = `3,2027-01-05,"Grace ""G""",${price(300)}`;

test("the full export quotes special fields and keeps the last order", () => {
  assert.equal(ordersCsv(orders), [header, `1,2027-01-03,Ada,${price(100)}`, fourth, fifth, `4,2027-01-06,Jo,${price(400)}`].join("\n"));
});

test("a lone order with a multiline name stays one CSV record", () => {
  assert.equal(ordersCsv([{ ...orders[0], customer: "Ada\r\nLee" }]), `${header}\n1,2027-01-03,"Ada\r\nLee",${price(100)}`);
});

test("the export includes both date boundaries, even for one day", () => {
  const request = shop({ orders });
  const csv = (query) => request({ url: `/admin/orders.csv?${query}` }).body;
  assert.equal(csv("from=2027-01-04&to=2027-01-05"), [header, fourth, fifth].join("\n"));
  assert.equal(csv("from=2027-01-05&to=2027-01-05"), `${header}\n${fifth}`);
  assert.equal(csv("from=2027-01-07"), header);
  assert.equal(csv("to=2027-01-02"), header);
});
