import { describe, expect, it } from "vitest";
import { heroTitleForDistinctSenders, starCountForReceivedKudos } from "./kudo-recognition-levels";

describe("heroTitleForDistinctSenders", () => {
  it.each([
    [0, null],
    [-1, null],
    [Number.NaN, null],
    [1, "new"],
    [4, "new"],
    [5, "rising"],
    [9, "rising"],
    [10, "super"],
    [20, "super"],
    [21, "legend"],
    [500, "legend"],
  ])("%s distinct senders -> %s", (count, expected) => {
    expect(heroTitleForDistinctSenders(count)).toBe(expected);
  });
});

describe("starCountForReceivedKudos", () => {
  it.each([
    [0, 0],
    [9, 0],
    [10, 1],
    [19, 1],
    [20, 2],
    [49, 2],
    [50, 3],
    [1000, 3],
    [Number.NaN, 0],
  ])("%s received kudos -> %s stars", (count, expected) => {
    expect(starCountForReceivedKudos(count)).toBe(expected);
  });
});
