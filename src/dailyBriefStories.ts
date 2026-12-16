export type DailyBriefTab = "current" | "future";

export function splitDailyBriefStories<T extends { storyDate?: string | null; publishedAt?: string | null }>(
  stories: readonly T[],
  now = new Date(),
) {
  const dateKey = (date: Date) =>
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const today = dateKey(now);
  const current: T[] = [];
  const future: T[] = [];
  for (const story of stories) {
    const date = story.storyDate || story.publishedAt;
    const key = date ? dateKey(new Date(date)) : today;
    (key > today ? future : current).push(story);
  }
  return { current, future };
}
