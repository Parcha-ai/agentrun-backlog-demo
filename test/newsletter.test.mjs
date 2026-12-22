import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { letters, recipients, unsubscribe } from "../src/newsletter.mjs";
import { sample } from "../src/sample.mjs";

test("recipients deduplicates regardless of case and surrounding spaces", () => {
  const signups = [
    { email: "ada@example.com" },
    { email: "Ada@Example.com" },
    { email: "  ada@example.com  " },
    { email: "grace@example.com " },
    { email: " GRACE@EXAMPLE.COM" },
  ];
  assert.deepEqual(recipients(signups), ["ada@example.com", "grace@example.com"]);
});

test("each letter includes its own unsubscribe link", () => {
  const sent = letters(
    [{ email: "Ada@Example.com" }, { email: "grace@example.com " }],
    { subject: "New mugs", text: "Fresh enamel." },
  );
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, "ada@example.com");
  assert.equal(sent[0].unsubscribe, "/unsubscribe?email=ada%40example.com");
  assert.match(sent[0].text, /\/unsubscribe\?email=ada%40example\.com/);
  assert.equal(sent[1].to, "grace@example.com");
  assert.equal(sent[1].unsubscribe, "/unsubscribe?email=grace%40example.com");
  assert.match(sent[1].text, /\/unsubscribe\?email=grace%40example\.com/);
});

test("unsubscribe removes all case and space variants of an address", () => {
  const signups = [
    { email: "ada@example.com" },
    { email: "Ada@Example.com" },
    { email: "grace@example.com " },
  ];
  assert.equal(unsubscribe(signups, " ADA@example.com "), true);
  assert.deepEqual(recipients(signups), ["grace@example.com"]);
});

test("/unsubscribe with a letter's link removes the reader and confirms it", () => {
  const data = sample();
  const answer = shop({ ...data, now: () => Date.parse("2027-01-10") });
  const [adaLetter] = letters(data.signups, { subject: "Hi", text: "New mugs" });

  const res = answer({ url: adaLetter.unsubscribe });
  assert.equal(res.status, 200);
  assert.match(res.body, /ada@example\.com/);
  assert.match(res.body, /unsubscribed/i);

  assert.deepEqual(recipients(data.signups), ["grace@example.com"]);
});

test("/unsubscribe without an email returns 400", () => {
  const answer = shop({ ...sample(), now: () => Date.parse("2027-01-10") });
  const res = answer({ url: "/unsubscribe" });
  assert.equal(res.status, 400);
});
