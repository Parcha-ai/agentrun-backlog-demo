import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { clubPrice } from "../src/club.mjs";
import { sample } from "../src/sample.mjs";

const clubOn = (date, members = []) => shop({ ...sample(), members, now: () => Date.parse(date) })({ url: "/club" }).body;

test("a member who joined before 2027 keeps the $9 price", () => {
  assert.equal(clubPrice({ since: "2025-03-31" }), 900);
  assert.equal(clubPrice({ since: "2026-12-31" }), 900);
});

test("a member who joins on or after 2027-01-01 pays $12", () => {
  assert.equal(clubPrice({ since: "2027-01-01" }), 1200);
  assert.equal(clubPrice({ since: "2028-06-15" }), 1200);
});

test("the club page offers the price of joining today", () => {
  assert.match(clubOn("2026-12-31T23:59:59Z"), /<p class="price">\$9\.00 a month/);
  assert.match(clubOn("2027-01-01T00:00:00Z"), /<p class="price">\$12\.00 a month/);
});

test("the club page shows each member what they pay", () => {
  const body = clubOn("2027-02-10", [
    { name: "Old", since: "2026-12-31", renewed: "2027-01-12" },
    { name: "New", since: "2027-01-01", renewed: "2027-01-12" },
  ]);
  assert.match(body, /<td>Old<\/td><td>[^<]*<\/td><td>\$9\.00<\/td>/);
  assert.match(body, /<td>New<\/td><td>[^<]*<\/td><td>\$12\.00<\/td>/);
});
