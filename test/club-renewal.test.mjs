import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { nextRenewal } from "../src/club.mjs";
import { sample } from "../src/sample.mjs";

const clubPage = (members) => shop({ ...sample(), members, now: () => Date.parse("2027-01-10") })({ url: "/club" }).body;

test("a month without the day renews on its last one", () => {
  assert.equal(nextRenewal("2027-01-31"), "2027-02-28");
  assert.equal(nextRenewal("2028-01-31"), "2028-02-29");
  assert.equal(nextRenewal("2027-03-31"), "2027-04-30");
});

test("a year of renewals keeps to the day the member joined", () => {
  const dates = ["2026-12-31"];
  while (dates.length < 13) dates.push(nextRenewal(dates.at(-1), "2025-03-31"));
  assert.deepEqual(dates.slice(1), [
    "2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30", "2027-05-31", "2027-06-30",
    "2027-07-31", "2027-08-31", "2027-09-30", "2027-10-31", "2027-11-30", "2027-12-31",
  ]);
});

test("somebody who joined on the 28th stays on the 28th", () => {
  assert.equal(nextRenewal("2027-02-28", "2026-11-28"), "2027-03-28");
});

test("the club page goes by the day each member joined", () => {
  assert.match(clubPage([{ name: "Ada", since: "2025-03-31", renewed: "2027-01-31" }]), /renews 2027-02-28/);
  assert.match(clubPage([{ name: "Ada", since: "2025-03-31", renewed: "2027-02-28" }]), /renews 2027-03-31/);
});

test("dates are the same in every time zone", (t) => {
  const before = process.env.TZ;
  t.after(() => {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  });
  for (const zone of ["UTC", "America/Los_Angeles", "Pacific/Auckland", "Pacific/Kiritimati"]) {
    process.env.TZ = zone;
    assert.equal(nextRenewal("2027-01-31"), "2027-02-28", zone);
    assert.equal(nextRenewal("2027-02-28", "2025-03-31"), "2027-03-31", zone);
    assert.equal(nextRenewal("2027-03-01"), "2027-04-01", zone);
  }
});
