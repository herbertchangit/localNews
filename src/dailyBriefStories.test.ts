import { describe, expect, it } from "vitest";
import { splitDailyBriefStories } from "./dailyBriefStories";

describe("Daily Brief date tabs", () => {
  const now = new Date(2026, 11, 16, 8);
  const date = (day: number, hour = 12) =>
    new Date(2026, 11, day, hour).toISOString();

  it("includes all of today in Up-To-Date and separates later dates", () => {
    const past = { storyDate: date(15) };
    const today = { storyDate: date(16, 23) };
    const future = { storyDate: date(17), publishedAt: date(15) };
    expect(splitDailyBriefStories([future, today, past], now)).toEqual({
      current: [today, past],
      future: [future],
    });
  });

  it("uses publication date when no story date is set and keeps undated stories visible", () => {
    const published = { storyDate: null, publishedAt: date(17) };
    const undated = {};
    const invalid = { storyDate: "invalid" };
    expect(splitDailyBriefStories([published, undated, invalid], now)).toEqual({
      current: [undated, invalid],
      future: [published],
    });
  });
});
