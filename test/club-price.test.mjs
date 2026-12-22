import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { clubPrice } from "../src/club.mjs";
import { price } from "../src/money.mjs";
import { sample } from "../src/sample.mjs";

const clubOn = (now) => shop({ ...sample(), now: () => Date.parse(now) })({ url: "/club" }).body;
const prices = (body) => body.match(/\$[\d.,]+/g);

test("the club goes from $9 to $12 on 2027-01-01", () => {
  assert.equal(clubPrice("2026-12-31"), 900);
  assert.equal(clubPrice("2027-01-01"), 1200);
});

test("the club page shows $9 for new and current members until the year ends in UTC", () => {
  assert.deepEqual(prices(clubOn("2026-12-31T23:59:59Z")), Array(3).fill(price(900)));
});

test("the club page shows $12 for new and current members from 2027-01-01", () => {
  assert.deepEqual(prices(clubOn("2027-01-01T00:00:00Z")), Array(3).fill(price(1200)));
});
