import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { tactileSpring } from "../motion";
import { useLab } from "../context/labState";
import { playRippleSound } from "../utils/sound";

const WEB_SKILLS = [
  { name: "React", role: "UI Architecture" },
  { name: "JavaScript", role: "Core Language" },
  { name: "Tailwind & CSS", role: "Styling & Glass" },
  { name: "Framer Motion", role: "Physics & Motion" },
  { name: "Node.js", role: "Web Services" },
  { name: "Express", role: "REST APIs" },
  { name: "MongoDB & SQL", role: "Data Layer" },
  { name: "Vite", role: "Build Tooling" },
];

/**
 * Sample a point + inward normal at normalized parameter u in [0, 1)
 * around a rounded rectangle inside (w x h) with padding `pad` and corner radius `cr`.
 */
function samplePerimeter(u, w, h, pad, cr = 22) {
  const x0 = pad;
  const y0 = pad;
  const rw = Math.max(80, w - pad * 2);
  const rh = Math.max(80, h - pad * 2);
  const r = Math.min(cr, rw * 0.25, rh * 0.25);

  const straightW = rw - 2 * r;
  const straightH = rh - 2 * r;
  const arcLen = (Math.PI / 2) * r;
  const perim = 2 * straightW + 2 * straightH + 4 * arcLen;

  let d = (((u % 1) + 1) % 1) * perim;

  // 1. Top edge (left -> right)
  if (d < straightW) {
    return { x: x0 + r + d, y: y0, nx: 0, ny: 1 };
  }
  d -= straightW;

  // 2. Top-right corner
  if (d < arcLen) {
    const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return {
      x: x0 + rw - r + Math.cos(a) * r,
      y: y0 + r + Math.sin(a) * r,
      nx: -Math.cos(a),
      ny: -Math.sin(a),
    };
  }
  d -= arcLen;

  // 3. Right edge (top -> bottom)
  if (d < straightH) {
    return { x: x0 + rw, y: y0 + r + d, nx: -1, ny: 0 };
  }
  d -= straightH;

  // 4. Bottom-right corner
  if (d < arcLen) {
    const a = (d / arcLen) * (Math.PI / 2);
    return {
      x: x0 + rw - r + Math.cos(a) * r,
      y: y0 + rh - r + Math.sin(a) * r,
      nx: -Math.cos(a),
      ny: -Math.sin(a),
    };
  }
  d -= arcLen;

  // 5. Bottom edge (right -> left)
  if (d < straightW) {
    return { x: x0 + rw - r - d, y: y0 + rh, nx: 0, ny: -1 };
  }
  d -= straightW;

  // 6. Bottom-left corner
  if (d < arcLen) {
    const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
    return {
      x: x0 + r + Math.cos(a) * r,
      y: y0 + rh - r + Math.sin(a) * r,
      nx: -Math.cos(a),
      ny: -Math.sin(a),
    };
  }
  d -= arcLen;

  // 7. Left edge (bottom -> top)
  if (d < straightH) {
    return { x: x0, y: y0 + rh - r - d, nx: 1, ny: 0 };
  }
  d -= straightH;

  // 8. Top-left corner
  const a = Math.PI + (d / arcLen) * (Math.PI / 2);
  return {
    x: x0 + r + Math.cos(a) * r,
    y: y0 + r + Math.sin(a) * r,
    nx: -Math.cos(a),
    ny: -Math.sin(a),
  };
}

export default function SkillSnake() {
  const reduced = useReducedMotion();
  const { soundEnabled, catChaos } = useLab();
  const soundRef = useRef(soundEnabled);
  const chaosRef = useRef(catChaos);
  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    chaosRef.current = catChaos;
  }, [catChaos]);

  const pathRef = useRef(null);
  const headRef = useRef(null);
  const eye1Ref = useRef(null);
  const eye2Ref = useRef(null);
  const ripple1Ref = useRef(null);
  const ripple2Ref = useRef(null);

  const [size, setSize] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1200,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }));
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);
  const [touched, setTouched] = useState(false);
  const [pillPos, setPillPos] = useState({ x: 36, y: 60 });

  const stateRef = useRef({
    targetU: 0.04,
    currentU: 0.04,
    wavePhase: 0,
    pointerX: -9999,
    pointerY: -9999,
    touchActive: false,
    lastTouchPos: { x: 0, y: 0 },
    lastImpulseAt: 0,
    impulses: [], // { frac, age, amp }
    surfaceRippleAge: 99,
    lastSkillIdx: 0,
    lastPillTick: 0,
    panicPhase: 0,
    exitProgress: 0,
  });

  useEffect(() => {
    const onResize = () => {
      setSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const st = stateRef.current;

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = window.scrollY / maxScroll;
      st.targetU = 0.03 + progress * 0.94;
      const idx = Math.floor(progress * WEB_SKILLS.length) % WEB_SKILLS.length;
      if (idx !== st.lastSkillIdx) {
        st.lastSkillIdx = idx;
        setActiveSkillIdx(idx);
      }
    };

    const onPointer = (e) => {
      st.pointerX = e.clientX;
      st.pointerY = e.clientY;
    };

    const onPointerDown = (e) => {
      st.pointerX = e.clientX;
      st.pointerY = e.clientY;
      const pad = window.innerWidth < 640 ? 8 : 14;
      const nearEdge =
        e.clientX < pad + 48 ||
        e.clientX > window.innerWidth - pad - 48 ||
        e.clientY < pad + 48 ||
        e.clientY > window.innerHeight - pad - 48;
      if (nearEdge) {
        st.impulses.push({ frac: 0.7, age: 0, amp: 15 });
        if (st.impulses.length > 4) st.impulses.shift();
        st.surfaceRippleAge = 0;
        st.lastTouchPos = { x: e.clientX, y: e.clientY };
        playRippleSound(soundRef.current);
        setActiveSkillIdx((i) => (i + 1) % WEB_SKILLS.length);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let raf = 0;
    let lastTime = performance.now();
    const SEGMENTS = 40;
    const SNAKE_ARC = 0.16;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pad = w < 640 ? 8 : 14;
      const isPanicking = chaosRef.current;

      // Smooth spring-like scroll follow
      st.currentU += (st.targetU - st.currentU) * (reduced ? 1 : 0.085);
      st.wavePhase += reduced ? 0 : 0.095;
      if (isPanicking) {
        // Time-based speed so it's slow & smooth on 60Hz, 120Hz, and 144Hz displays
        st.panicPhase += dt * (reduced ? 0.45 : 0.85);
        // After ~4.5 rotations around the cat/middle, slowly slither out of the screen
        if (st.panicPhase > Math.PI * 2 * 4.5) {
          st.exitProgress += dt * 160;
        }
      } else {
        st.panicPhase = 0;
        st.exitProgress = 0;
      }

      const goneOffScreen = isPanicking && st.exitProgress > w + 260;

      let minDist = 9999;
      let nearestFrac = 0.5;
      let nearestPt = { x: 0, y: 0 };
      const pts = [];

      for (let i = 0; i <= SEGMENTS; i++) {
        const frac = i / SEGMENTS; // 0 = tail, 1 = head
        let base;
        if (isPanicking) {
          const maxAngle = Math.PI * 2 * 4.5;
          const t = Math.min(st.panicPhase, maxAngle) - (1 - frac) * 1.1;
          const cx = w * 0.62;
          const cy = h * 0.48;
          const rx = w * 0.26;
          const ry = h * 0.2;
          let x = cx + Math.cos(t) * rx + st.exitProgress;
          let y = cy + Math.sin(t) * ry - st.exitProgress * 0.18;
          const dx =
            st.exitProgress > 0
              ? 1
              : -Math.sin(t) * rx;
          const dy =
            st.exitProgress > 0
              ? -0.18
              : Math.cos(t) * ry;
          const len = Math.hypot(dx, dy) || 1;
          base = { x, y, nx: -dy / len, ny: dx / len };
        } else {
          const u = st.currentU - (1 - frac) * SNAKE_ARC;
          base = samplePerimeter(u, w, h, pad);
        }
        const dist = Math.hypot(st.pointerX - base.x, st.pointerY - base.y);
        if (dist < minDist) {
          minDist = dist;
          nearestFrac = frac;
          nearestPt = { x: base.x, y: base.y };
        }
        pts.push({ ...base, frac });
      }

      const isTouching = (isPanicking && !goneOffScreen) || minDist < 48;
      if (!isPanicking && minDist < 48 && !reduced && now - st.lastImpulseAt > 240) {
        st.lastImpulseAt = now;
        st.impulses.push({ frac: nearestFrac, age: 0, amp: 13 });
        if (st.impulses.length > 4) st.impulses.shift();
        st.surfaceRippleAge = 0;
        st.lastTouchPos = nearestPt;
        playRippleSound(soundRef.current);
      }

      if (isTouching !== st.touchActive) {
        st.touchActive = isTouching;
        setTouched(isTouching);
      }

      // Advance & decay traveling water ripples
      st.impulses = st.impulses
        .map((imp) => ({ ...imp, age: imp.age + 0.032, amp: imp.amp * 0.965 }))
        .filter((imp) => imp.amp > 0.35);

      if (st.surfaceRippleAge < 1.2) {
        st.surfaceRippleAge += 0.032;
      }

      // Build smooth water-rippling SVG path
      const wavePts = pts.map((p) => {
        const idleWave = reduced
          ? 0
          : isPanicking
            ? Math.sin(p.frac * 28 - now * 0.055) * 3.4
            : Math.sin(p.frac * 11 - st.wavePhase * 0.7) * 1.5;

        let rippleSum = 0;
        if (!reduced) {
          for (const imp of st.impulses) {
            const dFrac = Math.abs(p.frac - imp.frac);
            const gaussian = Math.exp(-(dFrac * dFrac) / 0.11);
            rippleSum +=
              gaussian *
              Math.sin(dFrac * 26 - imp.age * 13) *
              imp.amp;
          }
        }

        const envelope = Math.sin(p.frac * Math.PI * 0.88 + 0.12);
        const offset = (idleWave + rippleSum) * envelope;
        return {
          x: p.x + p.nx * offset,
          y: p.y + p.ny * offset,
          nx: p.nx,
          ny: p.ny,
        };
      });

      if (pathRef.current && wavePts.length > 2) {
        let d = `M ${wavePts[0].x.toFixed(1)} ${wavePts[0].y.toFixed(1)}`;
        for (let i = 1; i < wavePts.length - 1; i++) {
          const mx = (wavePts[i].x + wavePts[i + 1].x) / 2;
          const my = (wavePts[i].y + wavePts[i + 1].y) / 2;
          d += ` Q ${wavePts[i].x.toFixed(1)} ${wavePts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        const prev = wavePts[wavePts.length - 2];
        const last = wavePts[wavePts.length - 1];
        d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
        pathRef.current.setAttribute("d", d);

        // Head & eyes aligned perpendicular to travel direction
        const tx = last.x - prev.x;
        const ty = last.y - prev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const perpX = -ty / tLen;
        const perpY = tx / tLen;

        if (headRef.current) {
          headRef.current.setAttribute("cx", last.x.toFixed(1));
          headRef.current.setAttribute("cy", last.y.toFixed(1));
        }
        if (eye1Ref.current && eye2Ref.current) {
          eye1Ref.current.setAttribute("cx", (last.x + perpX * 2.1).toFixed(1));
          eye1Ref.current.setAttribute("cy", (last.y + perpY * 2.1).toFixed(1));
          eye2Ref.current.setAttribute("cx", (last.x - perpX * 2.1).toFixed(1));
          eye2Ref.current.setAttribute("cy", (last.y - perpY * 2.1).toFixed(1));
        }

        // Two concentric water-surface ripple rings at touched point
        const rProgress = Math.min(1, st.surfaceRippleAge / 1.1);
        if (ripple1Ref.current && ripple2Ref.current) {
          const active = rProgress < 1 && !reduced;
          ripple1Ref.current.setAttribute("cx", st.lastTouchPos.x.toFixed(1));
          ripple1Ref.current.setAttribute("cy", st.lastTouchPos.y.toFixed(1));
          ripple1Ref.current.setAttribute("r", (6 + rProgress * 32).toFixed(1));
          ripple1Ref.current.setAttribute(
            "opacity",
            active ? ((1 - rProgress) * 0.55).toFixed(2) : "0",
          );

          const r2 = Math.max(0, Math.min(1, (st.surfaceRippleAge - 0.16) / 1.0));
          ripple2Ref.current.setAttribute("cx", st.lastTouchPos.x.toFixed(1));
          ripple2Ref.current.setAttribute("cy", st.lastTouchPos.y.toFixed(1));
          ripple2Ref.current.setAttribute("r", (4 + r2 * 24).toFixed(1));
          ripple2Ref.current.setAttribute(
            "opacity",
            active && r2 > 0 ? ((1 - r2) * 0.4).toFixed(2) : "0",
          );
        }

        if (now - st.lastPillTick > 55) {
          st.lastPillTick = now;
          const clampedX = Math.min(
            w - 185,
            Math.max(16, last.x + last.nx * 26 - 60),
          );
          const clampedY = Math.min(
            h - 68,
            Math.max(56, last.y + last.ny * 26 - 14),
          );
          setPillPos({ x: clampedX, y: clampedY });
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reduced]);

  const skill = WEB_SKILLS[activeSkillIdx];

  return (
    <div
      className="fixed inset-0 pointer-events-none z-[60] transition-opacity duration-300"
      style={{ opacity: touched ? 0.95 : 0.45 }}
      aria-hidden="true"
    >
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id="snake-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
            <stop offset="55%" stopColor="currentColor" stopOpacity="0.56" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.94" />
          </linearGradient>
        </defs>

        {/* Concentric water-surface ripple rings when touched */}
        <circle
          ref={ripple1Ref}
          cx={0}
          cy={0}
          r={8}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0"
          className="text-light-text dark:text-dark-text"
        />
        <circle
          ref={ripple2Ref}
          cx={0}
          cy={0}
          r={6}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0"
          className="text-light-text dark:text-dark-text"
        />

        {/* Snake body */}
        <path
          ref={pathRef}
          d=""
          fill="none"
          stroke="url(#snake-grad)"
          strokeWidth={touched ? 5.5 : 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-light-text dark:text-dark-text transition-[stroke-width] duration-200"
          style={{
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.14))",
          }}
        />

        {/* Snake head */}
        <circle
          ref={headRef}
          cx={0}
          cy={0}
          r={touched ? 5.5 : 3.5}
          className="fill-light-text dark:fill-dark-text transition-all duration-200"
        />
        <circle
          ref={eye1Ref}
          cx={0}
          cy={0}
          r={1.1}
          className="fill-light-bg dark:fill-dark-bg"
        />
        <circle
          ref={eye2Ref}
          cx={0}
          cy={0}
          r={1.1}
          className="fill-light-bg dark:fill-dark-bg"
        />
      </svg>

      {/* Skill display badge — revealed when the visitor touches/hovers the snake or during panic */}
      <AnimatePresence mode="wait">
        {touched && (
          <motion.div
            key={catChaos ? "panic" : skill.name}
            initial={reduced ? false : { opacity: 0, scale: 0.92 }}
            animate={{
              opacity: 0.98,
              scale: 1,
              x: pillPos.x,
              y: pillPos.y,
            }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            transition={tactileSpring}
            className="fixed top-0 left-0 liquid-surface px-3 py-1.5 flex items-center gap-2 pointer-events-none"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full opacity-75 ${
                catChaos
                  ? "bg-red-500 animate-ping"
                  : "bg-light-text dark:bg-dark-text"
              }`}
            />
            <span className="text-[11px] font-mono font-semibold text-light-text dark:text-dark-text whitespace-nowrap">
              {catChaos ? "AAAH!! CAT'S MAD!!" : skill.name}
            </span>
            <span className="text-[10px] font-mono text-light-textMuted dark:text-dark-textMuted whitespace-nowrap">
              · {catChaos ? "panicking" : skill.role}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
