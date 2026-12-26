import { expect, it } from "vitest";
import { searchNews } from "./NewsSearch";

it("searches only the supplied stories and ignores markup and letter case", () => {
  const item = { title: "Local news", excerpt: "活動", content: "<p>River <b>cleanup</b></p>", category: {name:"Community"}, author: {name:"Chen"}, harmony:"中三" };
  for (const term of [" NEWS ", "活動", "river cleanup", "community", "chen", "中三"])
    expect(searchNews([item], term)).toEqual([item]);
  expect(searchNews([item], "<p>")).toEqual([]);
  expect(searchNews([], "news")).toEqual([]);
  expect(searchNews([item], " ")).toEqual([item]);
});
