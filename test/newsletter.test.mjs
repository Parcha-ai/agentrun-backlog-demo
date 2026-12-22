import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { letters, recipients, unsubscribe } from "../src/newsletter.mjs";
import { sample } from "../src/sample.mjs";

test("recipients deduplicates case and surrounding spaces in order", () => {
  const signups = [
    { email: "ada@example.com" },
    { email: "Ada@Example.com" },
    { email: "  grace@example.com " },
    { email: "GRACE@EXAMPLE.COM" },
    { email: "  " },
  ];
  assert.deepEqual(recipients(signups), ["ada@example.com", "grace@example.com"]);
});

test("each letter includes its own unsubscribe link for https://mugs.example", () => {
  const signups = [{ email: "ada@example.com" }, { email: "Ada@Example.com" }, { email: "grace+mugs@example.com " }];
  const sent = letters(signups, { subject: "New mugs", text: "Fresh enamel." });
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, "ada@example.com");
  assert.match(sent[0].text, /https:\/\/mugs\.example\/unsubscribe\?email=ada%40example\.com/);
  assert.equal(sent[1].to, "grace+mugs@example.com");
  assert.match(sent[1].text, /https:\/\/mugs\.example\/unsubscribe\?email=grace%2Bmugs%40example\.com/);
});

test("visiting /unsubscribe with the link's address removes the reader and says so", () => {
  const data = sample();
  const answer = shop(data);
  const [adaLetter] = letters(data.signups, { subject: "Hi", text: "Mugs" });
  const link = adaLetter.text.match(/https:\/\/mugs\.example(\/unsubscribe\?[^\s]+)/)[1];

  const res = answer({ url: link });
  assert.equal(res.status, 200);
  assert.match(res.body, /unsubscribed/i);
  assert.match(res.body, /ada@example\.com/);
  assert.deepEqual(recipients(data.signups), ["grace@example.com"]);
});

test("unsubscribe removes addresses regardless of case or spaces", () => {
  const signups = [{ email: "Ada@Example.com " }, { email: "ada@example.com" }, { email: "grace@example.com" }];
  assert.equal(unsubscribe(signups, "  ADA@example.com"), true);
  assert.deepEqual(recipients(signups), ["grace@example.com"]);
  assert.equal(unsubscribe(signups, "nobody@example.com"), false);
});

test("/unsubscribe without an email returns 400", () => {
  const answer = shop(sample());
  assert.equal(answer({ url: "/unsubscribe" }).status, 400);
});
