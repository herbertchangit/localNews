import { describe, expect, it, vi } from "vitest";
import { advanceLoginWindowAxis, clampLoginWindow, scheduleLoginWindowIdle } from "./LoginWindow";

describe("floating login panel", () => {
  it("reverses at viewport edges and still moves along the other axis if space is limited", () => {
    expect(advanceLoginWindowAxis(98, 40, 0.1, 100)).toEqual({ position: 100, velocity: -40 });
    expect(advanceLoginWindowAxis(100, -40, 0.1, 100)).toEqual({ position: 96, velocity: -40 });
    expect(advanceLoginWindowAxis(2, -40, 0.1, 100)).toEqual({ position: 0, velocity: 40 });
    expect(advanceLoginWindowAxis(2, 40, 0.1, 0)).toEqual({ position: 0, velocity: 40 });
  });
  it("moves after 15 seconds and rolls up after 60 seconds, measured from the last activity", () => {
    vi.useFakeTimers();
    try {
      const dock = vi.fn();
      const collapse = vi.fn();
      const cancel = scheduleLoginWindowIdle(dock, collapse);
      vi.advanceTimersByTime(10_000);
      cancel();
      scheduleLoginWindowIdle(dock, collapse);
      vi.advanceTimersByTime(14_999);
      expect(dock).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(dock).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(44_999);
      expect(collapse).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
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
