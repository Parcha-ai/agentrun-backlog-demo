import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { nextRenewal } from "../src/club.mjs";
import { sample } from "../src/sample.mjs";

test("a month without that day renews on its last one", () => {
  assert.equal(nextRenewal("2027-01-31"), "2027-02-28");
  assert.equal(nextRenewal("2028-01-31"), "2028-02-29");
  assert.equal(nextRenewal("2027-03-31"), "2027-04-30");
});

test("somebody who joined on the 31st goes back to the 31st", () => {
  assert.equal(nextRenewal("2027-02-28", "2025-03-31"), "2027-03-31");
  assert.equal(nextRenewal("2027-04-30", "2025-03-31"), "2027-05-31");
});

test("somebody who joined on the 28th stays on the 28th", () => {
  assert.equal(nextRenewal("2027-02-28", "2026-11-28"), "2027-03-28");
});

test("December renews in January", () => {
  assert.equal(nextRenewal("2027-12-31"), "2028-01-31");
});

test("the club page counts from the day a member joined", () => {
  const members = [{ name: "Ada", since: "2025-03-31", renewed: "2027-02-28" }];
  const { body } = shop({ ...sample(), members })({ url: "/club" });
  assert.match(body, /renews 2027-03-31/);
});

test("the dates are the same in every time zone", (t) => {
  const before = process.env.TZ;
  t.after(() => {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  });
  for (const zone of ["UTC", "America/Los_Angeles", "Pacific/Auckland"]) {
    process.env.TZ = zone;
    assert.equal(nextRenewal("2027-01-31"), "2027-02-28", zone);
    assert.equal(nextRenewal("2027-03-12"), "2027-04-12", zone);
    assert.equal(nextRenewal("2027-09-12"), "2027-10-12", zone);
  }
});
