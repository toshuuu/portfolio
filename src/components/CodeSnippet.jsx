import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { spring } from "../motion";

/**
 * CodeSnippet — a subtle, hoverable & clickable inline code easter egg.
 */
const CodeSnippet = ({
  code,
  reveal,
  onClick,
  className = "",
  align = "left",
}) => {
  const shouldReduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    if (onClick) onClick();
    if (reveal) setOpen((v) => !v);
  };

  const interactive = Boolean(reveal || onClick);

  return (
    <div className={className}>
      <motion.pre
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-expanded={reveal ? open : undefined}
        onClick={interactive ? handleClick : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleClick();
                }
              }
            : undefined
        }
        whileHover={
          shouldReduce
            ? {}
            : {
                scale: 1.03,
                filter: "drop-shadow(0 0 6px rgba(160,160,150,0.35))",
              }
        }
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        style={{
          willChange: "transform, filter",
          transformOrigin: align === "right" ? "right center" : "left center",
        }}
        className={[
          "font-mono text-[10px] leading-relaxed select-none pointer-events-auto",
          "text-light-textMuted dark:text-dark-textMuted",
          "opacity-45 sm:opacity-35 hover:opacity-80",
          "transition-opacity duration-300",
          interactive ? "cursor-pointer" : "",
        ].join(" ")}
      >
        {code}
      </motion.pre>
      <AnimatePresence>
        {open && reveal && (
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduce ? undefined : { opacity: 0, y: -3 }}
            transition={spring}
            className="font-mono text-[10px] text-light-textMuted dark:text-dark-textMuted opacity-75 mt-1"
          >
            {reveal}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CodeSnippet;
