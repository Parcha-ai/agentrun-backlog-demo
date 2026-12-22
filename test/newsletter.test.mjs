import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { letters, recipients, unsubscribeUrl } from "../src/newsletter.mjs";
import { sample } from "../src/sample.mjs";

test("recipients deduplicates regardless of case and surrounding spaces", () => {
  const signups = [
    { email: "ada@example.com" },
    { email: "Ada@Example.com" },
    { email: "  ADA@EXAMPLE.COM  " },
    { email: "grace@example.com " },
    { email: " grace@example.com" },
  ];
  assert.deepEqual(recipients(signups), ["ada@example.com", "grace@example.com"]);
});

test("each letter includes its own unsubscribe link at mugs.example", () => {
  const signups = [{ email: "Ada@Example.com" }, { email: "grace@example.com " }];
  const sent = letters(signups, { subject: "Fresh roast", text: "New beans are in." });

  assert.equal(sent.length, 2);
  assert.equal(sent[0].to, "ada@example.com");
  assert.match(sent[0].text, /New beans are in\./);
  assert.ok(sent[0].text.includes(unsubscribeUrl("ada@example.com")));
  assert.ok(sent[0].text.includes("https://mugs.example/unsubscribe?email=ada%40example.com"));

  assert.equal(sent[1].to, "grace@example.com");
  assert.ok(sent[1].text.includes("https://mugs.example/unsubscribe?email=grace%40example.com"));
});

test("/unsubscribe removes the reader from the list and says so", () => {
  const data = sample();
  const answer = shop(data);
  const [adaLetter] = letters(data.signups, { subject: "Hi", text: "Mugs!" });
  const link = adaLetter.text.match(/https:\/\/mugs\.example(\/unsubscribe\S+)/)[1];

  const { status, body } = answer({ url: link });
  assert.equal(status, 200);
  assert.match(body, /Unsubscribed/);
  assert.match(body, /ada@example\.com/);
  assert.deepEqual(recipients(data.signups), ["grace@example.com"]);
});

test("/unsubscribe without an email returns 400", () => {
  const answer = shop(sample());
  const { status, body } = answer({ url: "/unsubscribe" });
  assert.equal(status, 400);
  assert.match(body, /No email address/);
});
