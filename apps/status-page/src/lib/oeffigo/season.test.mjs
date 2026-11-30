import assert from "node:assert/strict";
import { test } from "node:test";

import { firstAdvent, isWinterSeason } from "./season.ts";

test("first Sunday of Advent", () => {
  assert.deepEqual(firstAdvent(2026), [11, 29]);
  assert.deepEqual(firstAdvent(2027), [11, 28]);
  // Christmas on a Sunday: the fourth Sunday of Advent is 18 December.
  assert.deepEqual(firstAdvent(2022), [11, 27]);
  // Christmas on a Monday: Advent starts on 3 December.
  assert.deepEqual(firstAdvent(2023), [12, 3]);
});

test("winter starts at midnight in Vienna on the first Sunday of Advent", () => {
  assert.equal(isWinterSeason(new Date("2026-11-28T22:59:59Z")), false);
  assert.equal(isWinterSeason(new Date("2026-11-28T23:00:00Z")), true);
  assert.equal(isWinterSeason(new Date("2026-12-24T12:00:00Z")), true);
});

test("winter ends after 6 January, Vienna time", () => {
  assert.equal(isWinterSeason(new Date("2027-01-06T22:59:59Z")), true);
  assert.equal(isWinterSeason(new Date("2027-01-06T23:00:00Z")), false);
  assert.equal(isWinterSeason(new Date("2027-07-01T12:00:00Z")), false);
});

test("an Advent that starts in December leaves late November plain", () => {
  assert.equal(isWinterSeason(new Date("2023-11-30T12:00:00Z")), false);
  assert.equal(isWinterSeason(new Date("2023-12-03T12:00:00Z")), true);
});
