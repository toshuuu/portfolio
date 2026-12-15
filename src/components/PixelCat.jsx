import { useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useLab } from "../context/labState";
import { playChime, playTick } from "../utils/sound";
import { tactileSpring } from "../motion";

const QUIPS = [
  "meow... go away",
  "stop poking me >_<",
  "i'm just 8-bit pixels",
  "*softly judges your code*",
  "ok fine... opening The Lab",
];

const SPOTS = [
  { x: 0, y: 0, flip: 1 },
  { x: 34, y: -18, flip: -1 },
  { x: -28, y: 14, flip: 1 },
  { x: 24, y: 22, flip: -1 },
  { x: -18, y: -20, flip: 1 },
];

export default function PixelCat() {
  const reduced = useReducedMotion();
  const { openLab, soundEnabled } = useLab();
  const [spotIdx, setSpotIdx] = useState(0);
  const [quipIdx, setQuipIdx] = useState(-1);
  const [hovered, setHovered] = useState(false);
  const pokes = useRef(0);

  const spot = SPOTS[spotIdx];
  const showBubble = hovered || quipIdx >= 0;
  const bubbleText =
    quipIdx >= 0 ? QUIPS[quipIdx % QUIPS.length] : "meow... go away";

  const handlePoke = () => {
    pokes.current += 1;
    setQuipIdx((i) => (i + 1) % QUIPS.length);
    setSpotIdx((i) => (i + 1) % SPOTS.length);

    if (pokes.current >= 5) {
      pokes.current = 0;
      playChime(soundEnabled);
      openLab();
    } else {
      playTick(soundEnabled);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[210px] select-none">
      <motion.div
        animate={
          reduced
            ? undefined
            : {
                x: spot.x,
                y: [spot.y, spot.y - 7, spot.y],
              }
        }
        transition={{
          x: tactileSpring,
          y: {
            duration: 2.8,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
        className="relative flex flex-col items-center"
      >
        <AnimatePresence mode="wait">
          {showBubble && (
            <motion.div
              key={bubbleText}
              initial={reduced ? false : { opacity: 0, y: 6, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: 4, scale: 0.92 }}
              transition={tactileSpring}
              className="liquid-surface px-3 py-1.5 mb-2.5 text-[11px] font-mono text-light-text dark:text-dark-text whitespace-nowrap pointer-events-none"
            >
              {bubbleText}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          aria-label="Pixel cat easter egg — poke to interact or open The Lab"
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onClick={handlePoke}
          whileHover={reduced ? undefined : { scale: 1.08 }}
          whileTap={reduced ? undefined : { scale: 0.88, rotate: spot.flip * -8 }}
          transition={tactileSpring}
          className="relative p-3 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-text dark:focus-visible:outline-dark-text"
        >
          <motion.img
            src="/media/pixel-cat.png"
            alt="Glowing pixel cat"
            animate={
              reduced
                ? undefined
                : {
                    scaleX: spot.flip,
                  }
            }
            transition={tactileSpring}
            className="w-32 h-24 md:w-36 md:h-28 object-contain invert dark:invert-0 [.cat-theme_&]:invert-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_0_16px_rgba(255,255,255,0.45)] [.cat-theme_&]:drop-shadow-[0_0_18px_rgba(255,255,255,0.6)]"
          />
        </motion.button>
      </motion.div>
    </div>
  );
}
