import { test } from "node:test";
import assert from "node:assert/strict";
import { artworkAvailability, artworkFacts, artworkPath, artworkPrice } from "../app/lib/salonPresentation.ts";

test("initial AUD 50 fallback, edited prices and sold artwork display", () => {
  assert.equal(artworkPrice({}),"AUD 50");
  assert.equal(artworkPrice({priceAud:1950.5}),"AUD 1,950.50");
  assert.equal(artworkPrice({priceAud:0}),"AUD 0");
  assert.equal(artworkPrice({priceAud:-1}),"AUD 50");
  assert.equal(artworkPrice({availability:"sold",priceAud:50}),null);
  assert.equal(artworkAvailability("reserved"),"reserved");
});
test("unknown dimensions or art year are not fabricated and href segment is encoded", () => {
  assert.deepEqual(artworkFacts({}),[{label:"Medium",value:"Oil painting"}]);
  assert.equal(artworkPath("A/B?"),"/galleries/A%2FB%3F");
});
