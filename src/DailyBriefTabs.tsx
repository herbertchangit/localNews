import type { DailyBriefTab } from "./dailyBriefStories";

export default function DailyBriefTabs({ selected, onSelect, counts }: {
  selected: DailyBriefTab;
  onSelect: (tab: DailyBriefTab) => void;
  counts: Record<DailyBriefTab, number>;
}) {
  return (
    <nav className="dailyBriefTabs" aria-label="Daily Brief story date">
      <button type="button" className={selected === "current" ? "active" : ""}
        aria-pressed={selected === "current"} onClick={() => onSelect("current")}>
        <span>Up-To-Date</span>
        <small>{counts.current}</small>
      </button>
      <button type="button" className={selected === "future" ? "active" : ""}
        aria-pressed={selected === "future"} onClick={() => onSelect("future")}>
        <span>Future activities</span>
        <small>{counts.future}</small>
      </button>
    </nav>
  );
}
