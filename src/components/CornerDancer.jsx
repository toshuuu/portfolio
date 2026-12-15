import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { tactileSpring } from "../motion";

const MOVES = ["vibing", "grooving", "building", "flowing"];

export default function CornerDancer() {
  const reduced = useReducedMotion();
  const [moveIdx, setMoveIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [hop, setHop] = useState(0);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 pointer-events-auto">
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={reduced ? false : { opacity: 0, y: 4, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 4, scale: 0.92 }}
            transition={tactileSpring}
            className="liquid-surface px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest text-light-text dark:text-dark-text pointer-events-none"
          >
            {MOVES[moveIdx]}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label="Dancing corner companion — click to change groove"
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onClick={() => {
          setMoveIdx((i) => (i + 1) % MOVES.length);
          setHop((h) => h + 1);
        }}
        animate={
          reduced
            ? undefined
            : {
                y: [0, -4, 0, -2, 0],
                rotate: [0, -4, 0, 4, 0],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                duration: 2.2 - moveIdx * 0.25,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={reduced ? undefined : { scale: 1.12 }}
        whileTap={reduced ? undefined : { scale: 0.9, rotate: 18 }}
        className="liquid-surface w-11 h-11 !rounded-full grid place-items-center text-light-text dark:text-dark-text"
      >
        <motion.svg
          key={hop}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduced ? false : { rotate: -25, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={tactileSpring}
        >
          {/* Head */}
          <circle cx="12" cy="5.5" r="2.1" />
          {/* Torso */}
          <motion.path
            d="M12 8.2v5.6"
            animate={reduced ? undefined : { d: ["M12 8.2v5.6", "M12.6 8.2l-0.6 5.6", "M11.4 8.2l0.6 5.6", "M12 8.2v5.6"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Left & Right dancing arms */}
          <motion.path
            d="M12 9.5l-4.2-2.2"
            animate={
              reduced
                ? undefined
                : {
                    d: [
                      "M12 9.5l-4.2-2.2",
                      "M12 9.5l-4.4 1.6",
                      "M12 9.5l-4.2-2.2",
                    ],
                  }
            }
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M12 9.5l4.2 1.6"
            animate={
              reduced
                ? undefined
                : {
                    d: [
                      "M12 9.5l4.2 1.6",
                      "M12 9.5l4.4-2.2",
                      "M12 9.5l4.2 1.6",
                    ],
                  }
            }
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Dancing legs */}
          <motion.path
            d="M12 13.8l-3 5.2"
            animate={
              reduced
                ? undefined
                : {
                    d: [
                      "M12 13.8l-3 5.2",
                      "M12 13.8l-1.4 5.4",
                      "M12 13.8l-3 5.2",
                    ],
                  }
            }
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M12 13.8l3 5.2"
            animate={
              reduced
                ? undefined
                : {
                    d: [
                      "M12 13.8l3 5.2",
                      "M12 13.8l1.6 5.4",
                      "M12 13.8l3 5.2",
                    ],
                  }
            }
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
          />
        </motion.svg>
      </motion.button>
    </div>
  );
}
