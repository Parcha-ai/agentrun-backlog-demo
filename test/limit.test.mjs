import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

test("only the busy client gets a 429 on request 61", () => {
  const answer = shop({ ...sample(), now: () => 0 });
  const request = (client) => answer({ url: "/api/products", client });
  for (let count = 0; count < 60; count++) assert.equal(request("busy").status, 200);
  const response = request("busy");
  assert.equal(response.status, 429);
  assert.equal(response.headers["retry-after"], "60");
  assert.equal(request("quiet").status, 200);
});

test("retry time rounds up and each accepted request expires after one minute", () => {
  let time = 0;
  const answer = shop({ ...sample(), now: () => time });
  const request = () => answer({ url: "/api/products" });
  request();
  time = 10_000;
  for (let count = 0; count < 59; count++) request();
  time = 59_999;
  assert.equal(request().headers["retry-after"], "1");
  time = 60_000;
  assert.equal(request().status, 200);
  assert.equal(request().headers["retry-after"], "10");
  time = 70_000;
  for (let count = 0; count < 59; count++) assert.equal(request().status, 200);
  assert.equal(request().status, 429);
});
