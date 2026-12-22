import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { clubPrice } from "../src/club.mjs";
import { sample } from "../src/sample.mjs";

const members = [
  { name: "Old", since: "2026-12-31", renewed: "2027-01-12" },
  { name: "New", since: "2027-01-01", renewed: "2027-01-12" },
];
const clubOn = (date) => shop({ ...sample(), members, now: () => Date.parse(date) })({ url: "/club" }).body;

test("joining costs $9 until 2027 and $12 from then on", () => {
  assert.match(clubOn("2026-12-31T23:59:59Z"), /<p class="price">\$9\.00 a month/);
  assert.match(clubOn("2027-01-01"), /<p class="price">\$12\.00 a month/);
});

test("members from before 2027 pay $9 through 2027, then $12", () => {
  assert.equal(clubPrice(members[0], "2027-01-01"), 900);
  assert.equal(clubPrice(members[0], "2027-12-31"), 900);
  assert.equal(clubPrice(members[0], "2028-01-01"), 1200);
});

test("members who join on or after 2027-01-01 pay $12", () => {
  assert.equal(clubPrice(members[1], "2027-01-01"), 1200);
});

test("the club page shows each member what they pay", () => {
  const during = clubOn("2027-12-31T23:59:59Z");
  assert.match(during, /<td>Old<\/td><td>[^<]*<\/td><td>\$9\.00<\/td>/);
  assert.match(during, /<td>New<\/td><td>[^<]*<\/td><td>\$12\.00<\/td>/);
  assert.match(clubOn("2028-01-01"), /<td>Old<\/td><td>[^<]*<\/td><td>\$12\.00<\/td>/);
});
