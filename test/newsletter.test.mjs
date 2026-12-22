import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { letters, recipients } from "../src/newsletter.mjs";
import { sample } from "../src/sample.mjs";

test("recipients deduplicates case and surrounding spaces while keeping order", () => {
  const signups = [
    { email: "ada@example.com" },
    { email: "Ada@Example.com" },
    { email: "  ada@example.com  " },
    { email: "grace@example.com " },
    { email: " GRACE@EXAMPLE.COM" },
  ];
  assert.deepEqual(recipients(signups), ["ada@example.com", "grace@example.com"]);
});

test("each letter includes its own unsubscribe link for https://mugs.example", () => {
  const sent = letters(
    [{ email: "Ada@Example.com" }, { email: "grace+mugs@example.com " }],
    { subject: "New mugs", text: "Fresh batch." }
  );
  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, "ada@example.com");
  assert.match(sent[0].text, /https:\/\/mugs\.example\/unsubscribe\?email=ada%40example\.com/);
  assert.equal(sent[1].to, "grace+mugs@example.com");
  assert.match(sent[1].text, /https:\/\/mugs\.example\/unsubscribe\?email=grace%2Bmugs%40example\.com/);
});

test("/unsubscribe removes the reader from the list and says so", () => {
  const data = sample();
  const app = shop(data);
  const [first] = letters(data.signups, { subject: "Hi", text: "Hello" });
  const link = first.text.match(/https:\/\/mugs\.example(\/unsubscribe\?[^\s]+)/)[1];

  const res = app({ url: link });
  assert.equal(res.status, 200);
  assert.match(res.body, /ada@example\.com/);
  assert.match(res.body, /off the list/i);
  assert.deepEqual(recipients(data.signups), ["grace@example.com"]);
});

test("/unsubscribe without an email returns 400 and keeps the list intact", () => {
  const data = sample();
  const app = shop(data);
  const res = app({ url: "/unsubscribe" });
  assert.equal(res.status, 400);
  assert.deepEqual(recipients(data.signups), ["ada@example.com", "grace@example.com"]);
});
