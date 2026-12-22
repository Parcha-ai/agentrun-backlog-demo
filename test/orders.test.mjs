import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { ordersCsv } from "../src/orders.mjs";

const header = "id,date,customer,total";
const orders = [
  { id: "1", date: "2027-01-03", customer: "Ada", total: 1125 },
  { id: "2", date: "2027-01-04", customer: "Bean, Inc", total: 1234 },
  { id: "3", date: "2027-01-05", customer: 'Grace "G"', total: 1399 },
  { id: "4", date: "2027-01-06", customer: "Lee", total: 1415 },
];
const open = shop({ orders });

test("the export quotes special fields and includes the final order", () => {
  assert.equal(open({ url: "/admin/orders.csv" }).body, [
    header,
    "1,2027-01-03,Ada,$11.25",
    '2,2027-01-04,"Bean, Inc",$12.34',
    '3,2027-01-05,"Grace ""G""",$13.99',
    "4,2027-01-06,Lee,$14.15",
  ].join("\n"));
});

test("a single order keeps a multiline name in one field", () => {
  assert.equal(ordersCsv([{ ...orders[0], customer: "Ada\r\nLee" }]),
    `${header}\n1,2027-01-03,"Ada\r\nLee",$11.25`);
});

test("the export includes both endpoints and supports a single day", () => {
  const range = open({ url: "/admin/orders.csv?from=2027-01-04&to=2027-01-05" });
  assert.equal(range.body, ordersCsv(orders.slice(1, 3)));
  const day = open({ url: "/admin/orders.csv?from=2027-01-05&to=2027-01-05" });
  assert.equal(day.body, ordersCsv([orders[2]]));
});
