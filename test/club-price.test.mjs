import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { clubPrice } from "../src/club.mjs";
import { price } from "../src/money.mjs";
import { sample } from "../src/sample.mjs";

const club = (today, members) => shop({ ...sample(), members, now: () => Date.parse(today) })({ url: "/club" }).body;

test("who joined before 2027 keeps $9", () => {
  assert.equal(clubPrice({ since: "2025-03-31" }), 900);
  assert.equal(clubPrice({ since: "2026-12-31" }), 900);
});

test("who joins from 2027-01-01 pays $12", () => {
  assert.equal(clubPrice({ since: "2027-01-01" }), 1200);
  assert.equal(clubPrice({ since: "2028-06-15" }), 1200);
});

test("the club page shows each member what they pay", () => {
  const body = club("2027-01-10", [
    { name: "Ada", since: "2026-12-31", renewed: "2026-12-31" },
    { name: "Lin", since: "2027-01-01", renewed: "2027-01-01" },
  ]);
  assert.ok(body.includes(`<td>Ada</td><td>renews 2027-01-31</td><td>${price(900)}</td>`));
  assert.ok(body.includes(`<td>Lin</td><td>renews 2027-02-01</td><td>${price(1200)}</td>`));
});

test("the club page offers the price of joining today", () => {
  assert.ok(club("2026-12-31", []).includes(`${price(900)} a month`));
  assert.ok(club("2027-01-01", []).includes(`${price(1200)} a month`));
});
