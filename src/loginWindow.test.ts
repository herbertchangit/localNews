import { describe, expect, it, vi } from "vitest";
import { clampLoginWindow, initiallyCollapsed, scheduleLoginWindowIdle } from "./LoginWindow";

describe("floating login panel", () => {
  it("starts only mobile sign-in collapsed", () => {
    expect(initiallyCollapsed(true, true)).toBe(true);
    expect(initiallyCollapsed(true, false)).toBe(false);
    expect(initiallyCollapsed(false, true)).toBe(false);
  });
  it("rolls up once after 15 seconds from the last activity and stays docked", () => {
    vi.useFakeTimers();
    try {
      const collapse = vi.fn();
      const cancel = scheduleLoginWindowIdle(collapse);
      vi.advanceTimersByTime(10_000);
      cancel();
      scheduleLoginWindowIdle(collapse);
      vi.advanceTimersByTime(14_999);
      expect(collapse).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(collapse).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(60_000);
      expect(collapse).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
  it("keeps the panel inside the viewport", () => {
    expect(clampLoginWindow({ x: 900, y: -20 }, 480, 500, 1024, 768))
      .toEqual({ x: 544, y: 0 });
  });

  it("preserves a valid position and keeps the title bar reachable on small screens", () => {
    expect(clampLoginWindow({ x: 20, y: 50 }, 300, 400, 360, 640))
      .toEqual({ x: 20, y: 50 });
    expect(clampLoginWindow({ x: 20, y: 50 }, 480, 800, 360, 640))
      .toEqual({ x: 0, y: 0 });
  });
});
