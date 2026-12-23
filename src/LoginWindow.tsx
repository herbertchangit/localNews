import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, GripHorizontal } from "lucide-react";

type Position = { x: number; y: number };
export const loginWindowIdleMs = 15_000;

export function scheduleLoginWindowIdle(collapse: () => void) {
  const timer = setTimeout(collapse, loginWindowIdleMs);
  return () => clearTimeout(timer);
}

export function clampLoginWindow(position: Position, width: number, height: number, viewportWidth: number, viewportHeight: number): Position {
  return {
    x: Math.min(Math.max(0, position.x), Math.max(0, viewportWidth - width)),
    y: Math.min(Math.max(0, position.y), Math.max(0, viewportHeight - height)),
  };
}

export function initiallyCollapsed(signIn: boolean, mobile: boolean) {
  return signIn && mobile;
}

export default function LoginWindow({ children, busy, signIn }: { children: ReactNode; busy: boolean; signIn: boolean }) {
  const [collapsed, setCollapsed] = useState(() => initiallyCollapsed(signIn, window.matchMedia("(max-width: 699px)").matches));
  const [position, setPosition] = useState<Position | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; offset: Position } | null>(null);
  const bodyId = useId();

  useEffect(() => {
    if (busy || collapsed) return;
    const events = ["pointermove", "pointerdown", "keydown", "input", "scroll", "focusin", "wheel"] as const;
    let cancel: (() => void) | undefined;
    const reset = (event?: Event) => {
      if (event?.type === "scroll" && event.target instanceof Element && event.target.matches(".loginNewsViewport")) return;
      cancel?.();
      cancel = scheduleLoginWindowIdle(() => {
        if (drag.current) return reset();
        if (body.current?.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
        setCollapsed(true);
      });
    };
    reset();
    events.forEach(event => window.addEventListener(event, reset, { capture: true, passive: true }));
    return () => {
      cancel?.();
      events.forEach(event => window.removeEventListener(event, reset, true));
    };
  }, [busy, collapsed]);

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

  return <div className={`loginWindow${position ? " loginWindowMoved" : ""}${collapsed ? " loginDocked" : ""}`} ref={panel}
    style={position ? { left: position.x, top: position.y } : undefined}>
    <div className="loginWindowBar">
      {collapsed ? <button type="button" className="loginDockTitle" onClick={() => setCollapsed(false)}>Newsroom sign-in</button> :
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
      </button>}
      <button type="button" ref={toggle} aria-controls={bodyId} aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand sign-in panel" : "Roll up sign-in panel"}
        onClick={() => setCollapsed(value => !value)}>
        {collapsed ? <ChevronDown aria-hidden="true" /> : <ChevronUp aria-hidden="true" />}
      </button>
    </div>
    <div className="loginWindowBody" id={bodyId} ref={body} hidden={collapsed}>{children}</div>
  </div>;
}
