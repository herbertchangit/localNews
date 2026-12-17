import { describe, expect, it } from "vitest";
import { JING_SI_PAGE_SIZE, STORY_PAGE_SIZE, pageCount, paginate } from "./pagination";

describe("user management pagination", () => {
  const users = Array.from({ length: 31 }, (_, index) => index + 1);
  it("limits each page to 6 users", () => expect(paginate(users, 1)).toHaveLength(6));
  it("returns the remaining users on the last page", () => expect(paginate(users, 6)).toEqual([31]));
  it("calculates at least one page", () => { expect(pageCount(31)).toBe(6); expect(pageCount(0)).toBe(1); });
});

describe("JingSi and Stories pagination", () => {
  const items = Array.from({ length: 21 }, (_, index) => index + 1);

  it("shows 10 JingSi messages per page and keeps the latest on page one", () => {
    expect(paginate(items, 1, JING_SI_PAGE_SIZE)).toEqual(items.slice(0, 10));
    expect(paginate(items, 2, JING_SI_PAGE_SIZE)).toEqual(items.slice(10, 20));
  });

  it("shows 5 stories per page in the supplied sort order", () => {
    const sorted = [...items].reverse();
    expect(paginate(sorted, 2, STORY_PAGE_SIZE)).toEqual([16, 15, 14, 13, 12]);
    expect(pageCount(items.length, STORY_PAGE_SIZE)).toBe(5);
  });

  it("returns the last available page after a deletion reduces the page count", () => {
    expect(paginate(items.slice(0, 20), 5, STORY_PAGE_SIZE)).toEqual([16, 17, 18, 19, 20]);
  });
});
