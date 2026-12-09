import { describe, expect, it } from "vitest";
import { kudoBoardFilterQuery, parseKudoBoardFilters } from "./kudo-board-filters";

const valid = { hashtagIds: [1, 2, 13], departmentIds: [4, 50] };

describe("parseKudoBoardFilters", () => {
  it("returns no filters when the params are empty", () => {
    expect(parseKudoBoardFilters({}, valid)).toEqual({ hashtagId: null, departmentId: null });
  });

  it("reads known hashtag and department ids", () => {
    expect(parseKudoBoardFilters({ hashtag: "13", department: "4" }, valid)).toEqual({ hashtagId: 13, departmentId: 4 });
  });

  it.each(["99", "abc", "", "1.5", "-1", "1e1", " 2", "0x2"])("ignores an unknown or malformed hashtag %j", (value) => {
    expect(parseKudoBoardFilters({ hashtag: value }, valid).hashtagId).toBeNull();
  });

  it("takes the first value when a param repeats", () => {
    expect(parseKudoBoardFilters({ hashtag: ["2", "1"], department: ["50"] }, valid)).toEqual({ hashtagId: 2, departmentId: 50 });
  });
});

describe("kudoBoardFilterQuery", () => {
  it("is empty without filters", () => {
    expect(kudoBoardFilterQuery({ hashtagId: null, departmentId: null })).toBe("");
  });

  it("builds a query string with only the set filters", () => {
    expect(kudoBoardFilterQuery({ hashtagId: 3, departmentId: null })).toBe("?hashtag=3");
    expect(kudoBoardFilterQuery({ hashtagId: 3, departmentId: 7 })).toBe("?hashtag=3&department=7");
  });
});
