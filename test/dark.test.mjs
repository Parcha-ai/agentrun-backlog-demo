import assert from "node:assert/strict";
import { test } from "node:test";
import { shop } from "../src/app.mjs";
import { sample } from "../src/sample.mjs";

const css = shop(sample())({ url: "/style.css" }).body;
const [light, dark = ""] = css.split("@media (prefers-color-scheme: dark)");

/** The hex colour a selector sets for a property, as six digits. */
const colour = (sheet, selector, property) => {
  const rules = [...sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, names]) => names.split(",").some((n) => n.trim() === selector));
  const found = rules.flatMap(([, , body]) => body.split(";")).map((d) => d.split(":").map((s) => s.trim())).findLast(([name]) => name === property);
  const hex = found?.[1].match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/)?.[1];
  assert.ok(hex, `${selector} has no ${property}`);
  return hex.length === 3 ? hex.replace(/./g, "$&$&") : hex;
};

const luminance = (hex) => {
  const [r, g, b] = hex.match(/../g).map((c) => parseInt(c, 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test("the page, tiles and search box go dark with the system", () => {
  assert.match(dark, /color-scheme: dark/);
  for (const selector of ["body", ".tile", "input"]) assert.ok(luminance(colour(dark, selector, "background")) < 0.05, selector);
});

test("every text is easy to read in the dark", () => {
  for (const [text, behind] of [["body", "body"], ["body", ".tile"], ["input", "input"], ["input::placeholder", "input"], ["button", "button"]]) {
    const ratio = contrast(colour(dark, text, "color"), colour(dark, behind, "background"));
    assert.ok(ratio >= 4.5, `${text} on ${behind} is ${ratio.toFixed(2)}`);
  }
});

test("links, header, nav and prices take the page's text colour", () => {
  const rules = [...light.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, names, body]) => [names.trim(), body.match(/(?:^|[;\s])color:\s*([^;]+)/)?.[1].trim()]);
  assert.equal(rules.find(([names]) => names === "a")[1], "inherit");
  // Any other rule that sets a text colour must stay readable on the page and on a tile, unless it has a background of its own.
  for (const [names, value] of rules.filter(([, value]) => value && value !== "inherit")) for (const selector of names.split(",").map((n) => n.trim())) {
    const own = (sheet, property) => { try { return colour(sheet, selector, property); } catch { return undefined; } };
    const text = own(dark, "color") ?? colour(light, selector, "color");
    const behind = own(dark, "background") ?? own(light, "background");
    for (const back of behind ? [behind] : [colour(dark, "body", "background"), colour(dark, ".tile", "background")]) assert.ok(contrast(text, back) >= 4.5, `${selector} is hard to read in the dark`);
  }
});

test("the button and search box stand out from the dark page", () => {
  const behind = colour(dark, "body", "background");
  assert.ok(contrast(colour(dark, "button", "background"), behind) >= 3);
  assert.ok(contrast(colour(dark, "input", "border-color"), behind) >= 3);
});

test("the light look stays the default", () => {
  assert.equal(colour(light, "body", "background"), "fbf6ef");
  assert.equal(colour(light, "body", "color"), "2a211b");
  assert.equal(colour(light, ".tile", "background"), "ffffff");
});
