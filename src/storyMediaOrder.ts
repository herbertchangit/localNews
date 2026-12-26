export function reorderStoryMedia<T extends { id: string; removed?: boolean }>(
  items: T[], sourceId: string, targetId: string,
) {
  if (!sourceId || sourceId === targetId) return items;
  const active = items.filter((item) => !item.removed);
  const from = active.findIndex((item) => item.id === sourceId);
  const to = active.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0) return items;
  const [moved] = active.splice(from, 1);
  active.splice(to, 0, moved);
  let index = 0;
  return items.map((item) => item.removed ? item : active[index++]);
}
