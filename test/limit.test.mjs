import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

test("request 61 is limited without interrupting other clients", () => {
  const answer = shop({ ...sample(), now: () => 0 });
  const request = { url: "/api/products", client: "busy" };
  for (let count = 0; count < 60; count++) assert.equal(answer(request).status, 200);
  const response = answer(request);
  assert.equal(response.status, 429);
  assert.equal(response.headers["retry-after"], "60");
  assert.equal(answer({ ...request, client: "quiet" }).status, 200);
});

test("retry time rounds up and only accepted requests occupy the rolling minute", () => {
  let time = 0;
  const answer = shop({ ...sample(), now: () => time });
  const hit = () => answer({ url: "/api/products" });
  assert.equal(hit().status, 200);
  time = 10_000;
  for (let count = 0; count < 59; count++) assert.equal(hit().status, 200);
  time = 59_999;
  assert.equal(hit().headers["retry-after"], "1");
  time = 60_000;
  assert.equal(hit().status, 200);
  assert.equal(hit().headers["retry-after"], "10");
  time = 70_000;
  for (let count = 0; count < 59; count++) assert.equal(hit().status, 200);
});
