import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { clubPrice } from "../src/club.mjs";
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
  assert.match(body, /<td>Ada<\/td><td>[^<]*<\/td><td>\$9<\/td>/);
  assert.match(body, /<td>Lin<\/td><td>[^<]*<\/td><td>\$12<\/td>/);
});

test("the club page offers the price of joining today", () => {
  assert.match(club("2026-12-31", []), /\$9 a month/);
  assert.match(club("2027-01-01", []), /\$12 a month/);
});
