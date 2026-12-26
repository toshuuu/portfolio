import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function FallingAlphabets({ glyphs }) {
  const itemRefs = useRef([]);

  useEffect(() => {
    if (!glyphs || glyphs.length === 0) return;

    const bodies = glyphs.map((g) => ({
      dx: 0,
      dy: 0,
      vx: g.vx,
      vy: g.vy,
      rot: 0,
      vr: g.vr,
      delay: g.delay,
      floor: window.innerHeight - g.y - g.height - 10,
    }));

    const start = performance.now();
    let raf = 0;

    const step = (now) => {
      const elapsed = now - start;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = itemRefs.current[i];
        if (!el || elapsed < b.delay) continue;

        b.vy += 0.62;
        b.dx += b.vx;
        b.dy += b.vy;
        b.rot += b.vr;

        if (b.dy >= b.floor) {
          b.dy = b.floor;
          if (Math.abs(b.vy) > 1.8) {
            b.vy = -b.vy * 0.38;
            b.vx *= 0.8;
            b.vr *= 0.65;
          } else {
            b.vy = 0;
            b.vx *= 0.88;
            b.vr *= 0.7;
          }
        }

        el.style.transform = `translate3d(${b.dx.toFixed(1)}px, ${b.dy.toFixed(1)}px, 0) rotate(${b.rot.toFixed(1)}deg)`;
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [glyphs]);

  if (!glyphs || glyphs.length === 0 || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden select-none"
    >
      {glyphs.map((g, idx) => (
        <span
          key={g.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          style={{
            position: "fixed",
            left: `${g.x}px`,
            top: `${g.y}px`,
            fontSize: g.fontSize,
            fontWeight: g.fontWeight,
            fontFamily: g.fontFamily,
            color: g.color,
            lineHeight: 1,
            willChange: "transform",
          }}
        >
          {g.char}
        </span>
      ))}
    </div>,
    document.body,
  );
}
