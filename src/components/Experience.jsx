import { motion, useReducedMotion } from "framer-motion";
import { gentleSpring } from "../motion";

const Experience = () => {
  const shouldReduce = useReducedMotion();

  const fadeInVariants = {
    hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: gentleSpring,
    },
  };

  return (
    <section id="experience" className="section-container">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={fadeInVariants}
      >
        <span className="section-label">Experience &amp; Open Source</span>

        <div className="mt-12 ml-4 md:ml-6 border-l border-light-border dark:border-dark-border pl-8 relative">
          {/* Timeline dot */}
          <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-light-border dark:bg-dark-border" />

          <div
            className="liquid-surface p-6 max-w-2xl"
            style={{ boxShadow: "var(--surface-pressed)" }}
          >
            <p className="text-light-textMuted dark:text-dark-textMuted text-sm leading-relaxed">
              Nothing here yet — still in the building phase.
            </p>
            <p className="text-xs text-light-textMuted/60 dark:text-dark-textMuted/60 mt-2 tracking-wide">
              Working on it.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Experience;
