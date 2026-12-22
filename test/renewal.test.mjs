import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { shop } from "../src/app.mjs";
import { nextRenewal } from "../src/club.mjs";
import { sample } from "../src/sample.mjs";

const home = process.env.TZ;
afterEach(() => {
  if (home === undefined) delete process.env.TZ;
  else process.env.TZ = home;
});

test("a month without the day renews on its last one", () => {
  assert.equal(nextRenewal("2027-01-31"), "2027-02-28");
  assert.equal(nextRenewal("2028-01-31"), "2028-02-29");
  assert.equal(nextRenewal("2027-03-31"), "2027-04-30");
});

test("the month after goes back to the day they joined", () => {
  assert.equal(nextRenewal("2027-02-28", "2025-03-31"), "2027-03-31");
  assert.equal(nextRenewal("2027-04-30", "2025-03-31"), "2027-05-31");
  assert.equal(nextRenewal("2027-02-28", "2025-03-30"), "2027-03-30");
  assert.equal(nextRenewal("2027-02-28", "2025-03-28"), "2027-03-28");
});

test("December renews in January", () => {
  assert.equal(nextRenewal("2026-12-31"), "2027-01-31");
});

test("the dates are the same in every time zone", () => {
  for (const zone of ["UTC", "America/Los_Angeles", "Asia/Tokyo", "Pacific/Kiritimati"]) {
    process.env.TZ = zone;
    assert.equal(nextRenewal("2027-01-31"), "2027-02-28", zone);
    assert.equal(nextRenewal("2027-03-01"), "2027-04-01", zone);
    assert.equal(nextRenewal("2027-10-31"), "2027-11-30", zone);
  }
});

test("the club page goes by the day a member joined", () => {
  const renews = (renewed) => shop({ ...sample(), members: [{ name: "Ada", since: "2025-03-31", renewed }] })({ url: "/club" }).body;
  assert.match(renews("2027-01-31"), /renews 2027-02-28/);
  assert.match(renews("2027-02-28"), /renews 2027-03-31/);
});
