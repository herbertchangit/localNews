import { expect, it } from "vitest";
import { reorderStoryMedia } from "./storyMediaOrder";

it("moves photos with captions in either direction without changing the source", () => {
  const a = { id: "a", caption: "first" };
  const b = { id: "b", caption: "second" };
  const c = { id: "c", caption: "third" };
  const original = [a, b, c];
  const moved = reorderStoryMedia(original, "a", "c");
  expect(moved).toEqual([b, c, a]);
  expect(reorderStoryMedia(moved, "a", "b")).toEqual([a, b, c]);
  expect(original).toEqual([a, b, c]);
});

it("skips removed media and ignores invalid drops", () => {
  const items = [{id:"a"}, {id:"b", removed:true}, {id:"c"}];
  expect(reorderStoryMedia(items, "c", "a")).toEqual([items[2], items[1], items[0]]);
  for (const id of ["a", "b", "unknown"])
    expect(reorderStoryMedia(items, "a", id)).toBe(items);
});
