import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { nextRenewal } from "../src/club.mjs";
import { clubPage } from "../src/pages.mjs";

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

test("a month without that day renews on its last one", () => {
  assert.equal(nextRenewal("2027-01-31"), "2027-02-28");
  assert.equal(nextRenewal("2028-01-31"), "2028-02-29");
  assert.equal(nextRenewal("2027-03-31"), "2027-04-30");
  assert.equal(nextRenewal("2027-12-31"), "2028-01-31");
});

test("the month after goes back to the day they joined", () => {
  assert.equal(nextRenewal("2027-02-28", "2025-03-31"), "2027-03-31");
  assert.equal(nextRenewal("2027-02-28", "2025-03-30"), "2027-03-30");
  assert.equal(nextRenewal("2027-02-28", "2025-03-28"), "2027-03-28");
});

test("the club page goes by the day they joined", () => {
  const members = [{ name: "Ada", since: "2025-03-31", renewed: "2027-02-28" }];
  assert.match(clubPage(members, new Date("2027-03-01")), /renews 2027-03-31/);
});

test("renewals are the same in every time zone", () => {
  for (const tz of ["UTC", "America/Los_Angeles", "Europe/London", "Pacific/Kiritimati"]) {
    process.env.TZ = tz;
    assert.equal(nextRenewal("2027-01-31"), "2027-02-28", tz);
    assert.equal(nextRenewal("2027-02-28"), "2027-03-28", tz);
    assert.equal(nextRenewal("2027-03-12"), "2027-04-12", tz);
  }
});
