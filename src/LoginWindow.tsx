import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, GripHorizontal } from "lucide-react";

type Position = { x: number; y: number };
export const loginWindowIdleMs = { move: 15_000, collapse: 60_000 };

export function scheduleLoginWindowIdle(move: () => void, collapse: () => void) {
  const moveTimer = setTimeout(move, loginWindowIdleMs.move);
  const collapseTimer = setTimeout(collapse, loginWindowIdleMs.collapse);
  return () => {
    clearTimeout(moveTimer);
    clearTimeout(collapseTimer);
  };
}

export function advanceLoginWindowAxis(position: number, velocity: number, seconds: number, limit: number) {
  if (limit <= 0) return { position: 0, velocity };
  const next = position + velocity * seconds;
  if (next <= 0) return { position: 0, velocity: Math.abs(velocity) };
  if (next >= limit) return { position: limit, velocity: -Math.abs(velocity) };
  return { position: next, velocity };
}

export function clampLoginWindow(position: Position, width: number, height: number, viewportWidth: number, viewportHeight: number): Position {
  return {
    x: Math.min(Math.max(0, position.x), Math.max(0, viewportWidth - width)),
    y: Math.min(Math.max(0, position.y), Math.max(0, viewportHeight - height)),
  };
}

export default function LoginWindow({ children, busy }: { children: ReactNode; busy: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; offset: Position } | null>(null);
  const bodyId = useId();

  useEffect(() => {
    if (busy) return;
    const events = ["pointermove", "pointerdown", "keydown", "input", "scroll", "focusin", "wheel"] as const;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let movingFocus = false;
    let cancelTimers: (() => void) | undefined;
    const startMoving = () => {
      const element = panel.current;
      if (!element || drag.current || reducedMotion.matches) return;
      const rect = element.getBoundingClientRect();
      let x = { position: rect.left, velocity: 46 };
      let y = { position: rect.top, velocity: 34 };
      let previousTime = performance.now();
      setPosition({ x: x.position, y: y.position });
      const animate = (time: number) => {
        const viewport = document.documentElement;
        const seconds = Math.max(0, Math.min((time - previousTime) / 1000, 0.05));
        previousTime = time;
        x = advanceLoginWindowAxis(x.position, x.velocity, seconds, viewport.clientWidth - element.offsetWidth);
        y = advanceLoginWindowAxis(y.position, y.velocity, seconds, viewport.clientHeight - element.offsetHeight);
        setPosition({ x: x.position, y: y.position });
        frame = window.requestAnimationFrame(animate);
      };
      frame = window.requestAnimationFrame(animate);
    };
    const reset = () => {
      if (movingFocus) return;
      window.cancelAnimationFrame(frame);
      cancelTimers?.();
      cancelTimers = scheduleLoginWindowIdle(startMoving, () => {
        if (drag.current) return reset();
        if (body.current?.contains(document.activeElement)) {
          movingFocus = true;
          toggle.current?.focus({ preventScroll: true });
          movingFocus = false;
        }
        setCollapsed(true);
      });
    };
    reset();
    events.forEach(event => window.addEventListener(event, reset, { capture: true, passive: true }));
    reducedMotion.addEventListener("change", reset);
    return () => {
      window.cancelAnimationFrame(frame);
      cancelTimers?.();
      events.forEach(event => window.removeEventListener(event, reset, true));
      reducedMotion.removeEventListener("change", reset);
    };
  }, [busy]);

  const move = (next: Position) => {
    const element = panel.current;
    if (!element) return;
    const viewport = document.documentElement;
    setPosition(clampLoginWindow(next, element.offsetWidth, element.offsetHeight, viewport.clientWidth, viewport.clientHeight));
  };

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const constrain = () => {
      const viewport = document.documentElement;
      setPosition(current => {
        if (!current) return null;
        const next = clampLoginWindow(current, element.offsetWidth, element.offsetHeight, viewport.clientWidth, viewport.clientHeight);
        return next.x === current.x && next.y === current.y ? current : next;
      });
    };
    const observer = new ResizeObserver(constrain);
    observer.observe(element);
    window.addEventListener("resize", constrain);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", constrain);
    };
  }, []);

  return <div className={`loginWindow${position ? " loginWindowMoved" : ""}`} ref={panel}
    style={position ? { left: position.x, top: position.y } : undefined}>
    <div className="loginWindowBar">
      <button type="button" className="loginWindowHandle" aria-label="Move sign-in panel with arrow keys"
        onKeyDown={event => {
          const offsets: Record<string, Position> = {
            ArrowLeft: { x: -16, y: 0 }, ArrowRight: { x: 16, y: 0 },
            ArrowUp: { x: 0, y: -16 }, ArrowDown: { x: 0, y: 16 },
          };
          const offset = offsets[event.key];
          const rect = panel.current?.getBoundingClientRect();
          if (!offset || !rect) return;
          event.preventDefault();
          move({ x: rect.left + offset.x, y: rect.top + offset.y });
        }}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || !panel.current) return;
          const rect = panel.current.getBoundingClientRect();
          drag.current = { id: event.pointerId, offset: { x: event.clientX - rect.left, y: event.clientY - rect.top } };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (drag.current?.id !== event.pointerId) return;
          move({ x: event.clientX - drag.current.offset.x, y: event.clientY - drag.current.offset.y });
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <GripHorizontal aria-hidden="true" /> <span>Newsroom sign-in</span>
      </button>
      <button type="button" ref={toggle} aria-controls={bodyId} aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand sign-in panel" : "Roll up sign-in panel"}
        onClick={() => setCollapsed(value => !value)}>
        {collapsed ? <ChevronDown aria-hidden="true" /> : <ChevronUp aria-hidden="true" />}
      </button>
    </div>
    <div className="loginWindowBody" id={bodyId} ref={body} hidden={collapsed}>{children}</div>
  </div>;
}
