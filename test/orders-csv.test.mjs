import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { price } from "../src/money.mjs";
import { ordersCsv } from "../src/orders.mjs";

const header = "id,date,customer,total";
const orders = [3, 4, 5, 6].map(day => ({
  id: String(day), date: `2027-01-0${day}`, customer: "Ada", total: 1850
}));

test("the export includes the last order even when it is the only order", () => {
  for (const [customer, field] of [
    ["Bean, Inc", '"Bean, Inc"'],
    ['Ada "Ace"', '"Ada ""Ace"""'],
    ["Ada\nBean", '"Ada\nBean"'],
    ["Ada\rBean", '"Ada\rBean"']
  ]) {
    assert.equal(ordersCsv([{ ...orders[0], customer }]), `${header}\n3,2027-01-03,${field},${price(1850)}`);
  }
});

test("the export route includes both date bounds and defaults to all orders", () => {
  const open = shop({ orders });
  const csv = query => open({ url: `/admin/orders.csv${query}` }).body;
  const rows = orders.map(({ id, date }) => `${id},${date},Ada,${price(1850)}`);
  assert.equal(csv(""), [header, ...rows].join("\n"));
  assert.equal(csv("?from=2027-01-04&to=2027-01-05"), [header, rows[1], rows[2]].join("\n"));
  assert.equal(csv("?from=2027-01-06&to=2027-01-06"), `${header}\n${rows[3]}`);
  assert.equal(csv("?to=2027-01-03"), `${header}\n${rows[0]}`);
  assert.equal(csv("?from=2027-01-07"), header);
});
