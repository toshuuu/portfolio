import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Fish } from "lucide-react";
import { useLab } from "../context/labState";
import { playChime, playGiggle, playHiss, playTick } from "../utils/sound";
import { tactileSpring } from "../motion";

const GENTLE_QUIPS = [
  "touch to pet me~ :3",
  "oh, hello...",
  "pet me slowly~",
];

const BLUSH_QUIPS = [
  "hehe~ *giggle*",
  "purrrr~ ♡",
  "stoppp that tickles~",
  "nyaa~ ♪",
];

const BLUSH_FLOATERS = ["hehe~", "♡", "♪", "*giggle*", "purr~"];

const HERO_SPOTS = [
  { x: 0, y: 0, flip: 1 },
  { x: 26, y: -14, flip: -1 },
  { x: -22, y: 12, flip: 1 },
  { x: 18, y: 16, flip: -1 },
  { x: -16, y: -14, flip: 1 },
];

const ANGRY_MOCKS = [
  "#%O#%@!!",
  "HAHAHHA look at ur site",
  "skill issue tbh >:)",
  "*angry meowing* #%@&!",
  ">:(((",
];

function CatSprite({
  mood = "neutral",
  fishNearCat = false,
  sizeClass = "w-32 h-24 md:w-36 md:h-28",
}) {
  const isAngry = mood === "angry";
  const isBlushing = mood === "blushing";

  return (
    <div className={`relative inline-block ${sizeClass}`}>
      {isAngry && (
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-red-500/20 blur-xl pointer-events-none"
        />
      )}
      {isBlushing && (
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-pink-400/15 blur-xl pointer-events-none"
        />
      )}

      <img
        src="/media/pixel-cat.png"
        alt="Glowing pixel cat"
        draggable={false}
        className={`w-full h-full object-contain transition-all duration-200 invert dark:invert-0 [.cat-theme_&]:invert-0 ${
          isAngry
            ? "drop-shadow-[0_0_18px_rgba(239,68,68,0.8)]"
            : isBlushing
              ? "drop-shadow-[0_0_16px_rgba(244,114,182,0.55)]"
              : "drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_0_16px_rgba(255,255,255,0.45)] [.cat-theme_&]:drop-shadow-[0_0_18px_rgba(255,255,255,0.6)]"
        }`}
      />

      {/* Blushing Cheeks Overlay — aligned under the cat's actual eyes */}
      {isBlushing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <span className="absolute left-[53%] top-[71%] w-4 h-2.5 rounded-full bg-pink-400/85 blur-[2px]" />
          <span className="absolute left-[76%] top-[71%] w-4 h-2.5 rounded-full bg-pink-400/85 blur-[2px]" />
        </div>
      )}

      {/* Angry Face Overlay — aligned on the cat's actual eyes */}
      {isAngry && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <path
            d="M51 54 L64 60 M88 54 L75 60"
            stroke="#ef4444"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="53"
            y="63"
            width="10"
            height="5"
            rx="1"
            fill={fishNearCat ? "#f59e0b" : "#ef4444"}
          />
          <rect
            x="76"
            y="63"
            width="10"
            height="5"
            rx="1"
            fill={fishNearCat ? "#f59e0b" : "#ef4444"}
          />
          <path
            d="M89 12 L92 16 L95 12 M89 20 L92 16 L95 20"
            stroke="#ef4444"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </div>
  );
}

export default function PixelCat() {
  const reduced = useReducedMotion();
  const { soundEnabled, catChaos, triggerCatChaos, feedCat } = useLab();

  const [hovered, setHovered] = useState(false);
  const [mood, setMood] = useState("neutral"); // "neutral" | "blushing" | "angry"
  const [petCount, setPetCount] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [spotIdx, setSpotIdx] = useState(0);
  const [quip, setQuip] = useState(GENTLE_QUIPS[0]);
  const [floaters, setFloaters] = useState([]);

  const [fedToast, setFedToast] = useState(false);
  const [returningHome, setReturningHome] = useState(null);
  const [fishNearCat, setFishNearCat] = useState(false);
  const [mockIdx, setMockIdx] = useState(0);
  const [chaosPos, setChaosPos] = useState({ x: 300, y: 200, flip: 1 });

  const heroSlotRef = useRef(null);
  const clickTimesRef = useRef([]);
  const clickPetsRef = useRef(0);
  const hoverPetsRef = useRef(0);
  const lastHoverPetRef = useRef(0);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const scrubDistRef = useRef(0);
  const angryTimerRef = useRef(null);
  const floaterIdRef = useRef(0);

  const followerCatRef = useRef(null);
  const fishRef = useRef(null);
  const pointerPosRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    return () => {
      if (angryTimerRef.current) clearTimeout(angryTimerRef.current);
    };
  }, []);

  // Cycle angry mocking quips while chaos is active
  useEffect(() => {
    if (!catChaos) return;
    const id = setInterval(() => {
      setMockIdx((i) => (i + 1) % ANGRY_MOCKS.length);
    }, 2200);
    return () => clearInterval(id);
  }, [catChaos]);

  // Angry cat wanders here & there and runs away from the user's cursor
  useEffect(() => {
    if (!catChaos) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const padX = 90;
    const padY = 100;

    let x = Math.max(padX, Math.min(w - 160, w * 0.7));
    let y = Math.max(padY, Math.min(h - 160, h * 0.35));
    let targetX = x;
    let targetY = y;
    let flip = 1;
    let lastWander = performance.now();

    const onPointerMove = (e) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let raf = 0;
    const tick = (now) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minX = 64;
      const maxX = Math.max(minX + 40, vw - 160);
      const minY = 84;
      const maxY = Math.max(minY + 40, vh - 150);

      // Pick a new random spot every ~1.7s ("go here and there")
      if (now - lastWander > 1700) {
        lastWander = now;
        targetX = minX + Math.random() * (maxX - minX);
        targetY = minY + Math.random() * (maxY - minY);
      }

      // Run away when cursor/fish approaches within 175px
      const px = pointerPosRef.current.x;
      const py = pointerPosRef.current.y;
      const cx = x + 64;
      const cy = y + 50;
      const dxCursor = cx - px;
      const dyCursor = cy - py;
      const distCursor = Math.hypot(dxCursor, dyCursor);

      if (distCursor < 175 && distCursor > 1) {
        const fleeX = cx + (dxCursor / distCursor) * 210;
        const fleeY = cy + (dyCursor / distCursor) * 210;
        targetX = Math.max(minX, Math.min(maxX, fleeX - 64));
        targetY = Math.max(minY, Math.min(maxY, fleeY - 50));
      }

      // Move toward target at a catchable max speed
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        const maxSpeed = distCursor < 175 ? 5.2 : 2.6;
        const step = Math.min(dist, reduced ? 1.5 : maxSpeed);
        const vx = (dx / dist) * step;
        const vy = (dy / dist) * step;
        x = Math.max(minX, Math.min(maxX, x + vx));
        y = Math.max(minY, Math.min(maxY, y + vy));
        if (Math.abs(vx) > 0.4) flip = vx < 0 ? -1 : 1;
      }

      setChaosPos({ x, y, flip });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [catChaos, reduced]);

  const spawnFloater = (text, xOffset = 0) => {
    const id = ++floaterIdRef.current;
    const jitterX = xOffset + (Math.random() - 0.5) * 70;
    setFloaters((prev) => [...prev.slice(-5), { id, text, x: jitterX }]);
    setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id));
    }, 900);
  };

  const triggerAngry = () => {
    if (mood === "angry" || catChaos) return;
    setMood("angry");
    setPopKey((k) => k + 1);
    setQuip("HISS!! TOO MUCH!! >:(");
    spawnFloater("💢", 18);
    spawnFloater("HISS!!", -20);
    playHiss(soundEnabled);

    angryTimerRef.current = setTimeout(() => {
      triggerCatChaos();
    }, 850);
  };

  const registerGentlePet = (source = "click") => {
    if (mood === "angry" || catChaos) return;

    if (source === "hover") {
      hoverPetsRef.current += 1;
    } else {
      clickPetsRef.current += 1;
    }

    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setPopKey((k) => k + 1);
    setSpotIdx((i) => (i + 1) % HERO_SPOTS.length);

    // Clicks trigger anger at 10 (as before); gentle hovering lets you pet much longer (up to 28)
    if (clickPetsRef.current >= 10 || hoverPetsRef.current >= 28) {
      triggerAngry();
      return;
    }

    if (nextCount >= 3) {
      setMood("blushing");
      setQuip(BLUSH_QUIPS[nextCount % BLUSH_QUIPS.length]);
      spawnFloater(BLUSH_FLOATERS[nextCount % BLUSH_FLOATERS.length]);
      playGiggle(soundEnabled);
    } else {
      setQuip(GENTLE_QUIPS[nextCount % GENTLE_QUIPS.length]);
      spawnFloater(source === "hover" ? "*rub*" : "*pat*");
      playTick(soundEnabled);
    }
  };

  const handleCatClick = () => {
    if (mood === "angry" || catChaos) return;
    const now = Date.now();
    clickTimesRef.current = clickTimesRef.current.filter(
      (t) => now - t < 1150,
    );
    clickTimesRef.current.push(now);

    if (clickTimesRef.current.length >= 4) {
      triggerAngry();
      return;
    }

    registerGentlePet("click");
  };

  const handlePointerMove = (e) => {
    if (mood === "angry" || catChaos) return;
    const now = Date.now();
    const prev = lastPointerRef.current;

    if (prev.time > 0) {
      const dt = Math.max(16, now - prev.time);
      const dist = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      const speed = dist / dt;

      scrubDistRef.current =
        Math.max(0, scrubDistRef.current - dt * 0.35) + dist;

      if (speed > 2.6 && scrubDistRef.current > 460) {
        triggerAngry();
        return;
      }

      if (dist > 4 && speed < 1.1 && now - lastHoverPetRef.current > 650) {
        lastHoverPetRef.current = now;
        registerGentlePet("hover");
      }
    }

    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
  };

  const handleFeedCat = () => {
    playChime(soundEnabled);
    setFishNearCat(false);

    const fromRect = followerCatRef.current?.getBoundingClientRect();
    const toRect = heroSlotRef.current?.getBoundingClientRect();

    setMood("blushing");
    setPetCount(0);
    setPopKey(0);
    setSpotIdx(0);
    setQuip("nom nom~ *purr* ♡");
    clickTimesRef.current = [];
    clickPetsRef.current = 0;
    hoverPetsRef.current = 0;
    scrubDistRef.current = 0;
    feedCat();

    if (fromRect && toRect) {
      setReturningHome({
        fromX: fromRect.left,
        fromY: fromRect.top,
        toX: toRect.left + toRect.width / 2 - fromRect.width / 2,
        toY: toRect.top + toRect.height / 2 - fromRect.height / 2,
      });
      setTimeout(() => {
        setReturningHome(null);
        setFedToast(true);
        setTimeout(() => {
          setFedToast(false);
          setMood("neutral");
          setQuip(GENTLE_QUIPS[0]);
        }, 2400);
      }, 1700);
    } else {
      setFedToast(true);
      setTimeout(() => {
        setFedToast(false);
        setMood("neutral");
        setQuip(GENTLE_QUIPS[0]);
      }, 3200);
    }
  };

  const isOverCat = () => {
    if (!followerCatRef.current || !fishRef.current) return false;
    const c = followerCatRef.current.getBoundingClientRect();
    const f = fishRef.current.getBoundingClientRect();
    const cx = c.left + c.width / 2;
    const cy = c.top + c.height / 2;
    const fx = f.left + f.width / 2;
    const fy = f.top + f.height / 2;
    return Math.hypot(fx - cx, fy - cy) < 110;
  };

  const handleFishDrag = () => {
    setFishNearCat(isOverCat());
  };

  const handleFishDragEnd = () => {
    if (isOverCat()) {
      handleFeedCat();
    } else {
      setFishNearCat(false);
    }
  };

  const spot = HERO_SPOTS[spotIdx];
  const showHeroBubble =
    fedToast || hovered || petCount > 0 || mood !== "neutral";

  return (
    <div
      ref={heroSlotRef}
      className="relative flex flex-col items-center justify-center min-h-[210px] select-none cat-safe"
    >
      {/* In-place Pettable Hero Cat (hidden while she chases the user or glides back) */}
      {!catChaos && !returningHome && (
        <motion.div
          animate={
            reduced
              ? undefined
              : mood === "angry"
                ? { x: [spot.x - 5, spot.x + 5, spot.x - 4, spot.x + 4, spot.x], y: spot.y }
                : { x: spot.x, y: [spot.y, spot.y - 7, spot.y] }
          }
          transition={
            mood === "angry"
              ? { duration: 0.4, ease: "easeInOut" }
              : {
                  x: tactileSpring,
                  y: { duration: 2.8, repeat: Infinity, ease: "easeInOut" },
                }
          }
          className="relative flex flex-col items-center"
        >
          <AnimatePresence mode="wait">
            {fedToast ? (
              <motion.div
                key="fed-bubble"
                initial={reduced ? false : { opacity: 0, y: 6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: 4, scale: 0.92 }}
                transition={tactileSpring}
                className="px-3 py-1.5 mb-2.5 rounded-full text-[11px] font-mono bg-pink-500/15 border border-pink-400/40 text-pink-600 dark:text-pink-300 whitespace-nowrap pointer-events-none"
              >
                nom nom~ *purr* ♡
              </motion.div>
            ) : (
              showHeroBubble && (
                <motion.div
                  key={quip}
                  initial={reduced ? false : { opacity: 0, y: 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, y: 4, scale: 0.92 }}
                  transition={tactileSpring}
                  className={`px-3 py-1.5 mb-2.5 rounded-full text-[11px] font-mono border whitespace-nowrap pointer-events-none ${
                    mood === "angry"
                      ? "bg-red-500/15 border-red-500/40 text-red-500 dark:text-red-400 font-semibold"
                      : mood === "blushing"
                        ? "bg-pink-500/15 border-pink-400/40 text-pink-600 dark:text-pink-300"
                        : "liquid-surface cat-safe text-light-text dark:text-dark-text"
                  }`}
                >
                  {quip}
                </motion.div>
              )
            )}
          </AnimatePresence>

          {/* Floating pet reactions */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {floaters.map((f) => (
                <motion.span
                  key={f.id}
                  initial={
                    reduced
                      ? { opacity: 1, y: -10, x: f.x }
                      : { opacity: 0, y: 0, x: f.x, scale: 0.7 }
                  }
                  animate={{ opacity: [0, 1, 0], y: -68, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                  className={`absolute text-xs font-mono font-semibold ${
                    mood === "angry"
                      ? "text-red-500"
                      : mood === "blushing"
                        ? "text-pink-500 dark:text-pink-300"
                        : "text-light-textMuted dark:text-dark-textMuted"
                  }`}
                >
                  {f.text}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <motion.button
            key={popKey}
            type="button"
            aria-label="Pixel cat — click slowly or hover gently to pet her"
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            onClick={handleCatClick}
            onPointerMove={handlePointerMove}
            style={{ transformOrigin: "50% 25%" }}
            animate={
              reduced
                ? undefined
                : mood === "angry"
                  ? {
                      scale: [1, 1.24, 0.96, 1.12],
                      scaleX: spot.flip,
                      rotate: [-4, 4, -3, 0],
                    }
                  : popKey > 0
                    ? {
                        scale: [1, 1.18, 0.93, 1.05, 1],
                        scaleX: spot.flip,
                        y: [0, -7, 3, -2, 0],
                        rotate:
                          mood === "blushing"
                            ? [0, -3, 3, -1.5, 0]
                            : [0, -1.5, 1.5, 0],
                      }
                    : { scale: 1, scaleX: spot.flip, y: 0 }
            }
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative p-3 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-text dark:focus-visible:outline-dark-text"
          >
            <CatSprite mood={mood} />
          </motion.button>
        </motion.div>
      )}

      {/* Floating Angry Follower Cat + Draggable Fish during chaos */}
      {catChaos &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              ref={followerCatRef}
              style={{
                transform: `translate3d(${chaosPos.x.toFixed(1)}px, ${chaosPos.y.toFixed(1)}px, 0)`,
              }}
              className="fixed left-0 top-0 z-[9994] flex flex-col items-center pointer-events-none select-none cat-safe will-change-transform"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={ANGRY_MOCKS[mockIdx]}
                  initial={reduced ? false : { opacity: 0, y: 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.92 }}
                  transition={tactileSpring}
                  className="px-3 py-1.5 mb-2 rounded-full text-[11px] font-mono border whitespace-nowrap shadow-lg backdrop-blur-md bg-red-500/20 border-red-500/50 text-red-500 dark:text-red-300 font-semibold"
                >
                  {ANGRY_MOCKS[mockIdx]}
                </motion.div>
              </AnimatePresence>

              <motion.div
                animate={
                  reduced
                    ? { scaleX: chaosPos.flip }
                    : fishNearCat
                      ? { scale: 1.12, scaleX: chaosPos.flip }
                      : { scale: 1, scaleX: chaosPos.flip }
                }
                transition={{ duration: 0.18 }}
                className="p-2 rounded-2xl"
              >
                <CatSprite
                  mood="angry"
                  fishNearCat={fishNearCat}
                  sizeClass="w-28 h-22 md:w-32 md:h-24"
                />
              </motion.div>
            </div>

            {/* Draggable Fish Icon */}
            <div className="fixed bottom-6 right-6 z-[9995] pointer-events-none cat-safe">
              <motion.div
                ref={fishRef}
                drag
                dragMomentum={false}
                dragSnapToOrigin
                onDrag={handleFishDrag}
                onDragEnd={handleFishDragEnd}
                whileHover={reduced ? undefined : { scale: 1.12 }}
                whileDrag={reduced ? undefined : { scale: 1.25, rotate: -12 }}
                aria-label="Draggable fish"
                className="pointer-events-auto cursor-grab active:cursor-grabbing inline-flex items-center justify-center p-3.5 rounded-full bg-light-text text-light-bg dark:bg-dark-text dark:text-dark-bg shadow-2xl border border-amber-400/60 select-none touch-none"
              >
                <Fish size={22} className="text-amber-400" />
              </motion.div>
            </div>
          </>,
          document.body,
        )}

      {/* Blushing cat gliding slowly back to her Hero spot after eating the fish */}
      {returningHome &&
        typeof document !== "undefined" &&
        createPortal(
          <motion.div
            initial={{
              x: returningHome.fromX,
              y: returningHome.fromY,
              opacity: 1,
            }}
            animate={{
              x: returningHome.toX,
              y: returningHome.toY,
              opacity: 1,
            }}
            transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 top-0 z-[9994] flex flex-col items-center pointer-events-none select-none cat-safe"
          >
            <div className="px-3 py-1.5 mb-2 rounded-full text-[11px] font-mono bg-pink-500/15 border border-pink-400/40 text-pink-600 dark:text-pink-300 whitespace-nowrap shadow-lg backdrop-blur-md">
              nom nom~ *purr* ♡
            </div>
            <div className="p-2">
              <CatSprite mood="blushing" sizeClass="w-28 h-22 md:w-32 md:h-24" />
            </div>
          </motion.div>,
          document.body,
        )}
    </div>
  );
}
