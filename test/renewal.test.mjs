import assert from "node:assert/strict";
import { test } from "node:test";
import { nextRenewal } from "../src/club.mjs";
import { clubPage } from "../src/pages.mjs";

test("a month without that day renews on its last one", () => {
  assert.equal(nextRenewal("2027-01-31"), "2027-02-28");
  assert.equal(nextRenewal("2028-01-31"), "2028-02-29");
  assert.equal(nextRenewal("2027-03-31"), "2027-04-30");
  assert.equal(nextRenewal("2027-12-31"), "2028-01-31");
});

test("a member who joined on the 31st goes back to the 31st", () => {
  const dates = ["2027-01-31"];
  while (dates.length < 5) dates.push(nextRenewal(dates.at(-1), "2025-03-31"));
  assert.deepEqual(dates, ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30", "2027-05-31"]);
});

test("a member who joined on the 28th stays on the 28th", () => {
  assert.equal(nextRenewal("2027-02-28", "2026-11-28"), "2027-03-28");
});

test("the club page renews by the day a member joined", () => {
  const html = clubPage([{ name: "Ada", since: "2025-03-31", renewed: "2027-02-28" }], new Date("2027-03-01T00:00:00Z"));
  assert.match(html, /renews 2027-03-31/);
});

test("renewals are the same in every time zone", (t) => {
  const before = process.env.TZ;
  t.after(() => {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  });
  for (const zone of ["UTC", "America/Los_Angeles", "Pacific/Kiritimati"]) {
    process.env.TZ = zone;
    assert.equal(nextRenewal("2027-01-31"), "2027-02-28", zone);
    assert.equal(nextRenewal("2027-03-01"), "2027-04-01", zone);
    assert.equal(nextRenewal("2027-02-28", "2025-03-31"), "2027-03-31", zone);
  }
});
