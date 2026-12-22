import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

const url = "/api/products";

test("request 61 gets a 429 without blocking other clients", () => {
  const answer = shop({ ...sample(), now: () => 0 });
  for (let count = 0; count < 60; count++) {
    assert.equal(answer({ url, client: "busy" }).status, 200);
  }
  const response = answer({ url, client: "busy" });
  assert.equal(response.status, 429);
  assert.equal(response.headers["retry-after"], "60");
  assert.equal(answer({ url, client: "quiet" }).status, 200);
});

test("retry rounds up until the oldest request expires, freeing one slot", () => {
  let time = 0;
  const answer = shop({ ...sample(), now: () => time });
  answer({ url });
  time = 10_000;
  for (let count = 0; count < 59; count++) answer({ url });
  time = 59_999;
  assert.equal(answer({ url }).headers["retry-after"], "1");
  time = 60_000;
  assert.equal(answer({ url }).status, 200);
  assert.equal(answer({ url }).headers["retry-after"], "10");
  time = 120_000;
  assert.equal(answer({ url }).status, 200);
});
