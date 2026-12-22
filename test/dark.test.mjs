import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

const css = shop(sample())({ url: "/style.css" }).body;
const [, dark = ""] = css.match(/@media \(prefers-color-scheme: dark\) \{\n([\s\S]*?)\n\}/) ?? [];
const light = css.replace(dark, "");

const colour = (rules, selector, property) => {
  const rule = rules.split("\n").map((line) => line.trim()).find((line) => line.startsWith(`${selector} {`)) ?? "";
  return rule.match(new RegExp(`[{;] ${property}: (#[0-9a-f]+)`))?.[1];
};

const luminance = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/g, "$&$&") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [dim, bright] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (bright + 0.05) / (dim + 0.05);
};

test("the shop goes dark when the visitor's system is dark", () => {
  assert.match(dark, /color-scheme: dark/);
  for (const selector of ["body", ".tile", "input"]) assert.ok(luminance(colour(dark, selector, "background")) < 0.05, selector);
});

test("every text is easy to read in the dark", () => {
  // The selector that sets the text's colour, and the one that sets what is behind it.
  const texts = [["body", "body"], ["body", ".tile"], ["input", "input"], ["input::placeholder", "input"], ["button", "button"]];
  for (const [text, behind] of texts) {
    const ratio = contrast(colour(dark, text, "color"), colour(dark, behind, "background"));
    assert.ok(ratio >= 4.5, `${text} on ${behind} is ${ratio.toFixed(1)}:1`);
  }
});

test("the light look stays as it was", () => {
  assert.equal(colour(light, "body", "color"), "#2a211b");
  assert.equal(colour(light, "body", "background"), "#fbf6ef");
  assert.equal(colour(light, ".tile", "background"), "#fff");
  assert.equal(colour(light, "input", "background"), "#fff");
  assert.equal(colour(light, "button", "background"), "#2a211b");
});
