import { motion, useReducedMotion } from "framer-motion";
import { gentleSpring } from "../motion";
import { portfolioData } from "../data/portfolioData";

const Experience = () => {
  const shouldReduce = useReducedMotion();
  const { experience } = portfolioData;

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

        <div className="mt-12 ml-4 md:ml-6 border-l border-light-border dark:border-dark-border pl-8 space-y-8 relative">
          {experience.map((item, idx) => (
            <div key={idx} className="relative">
              {/* Timeline dot */}
              <div className="absolute -left-[37px] top-6 w-2.5 h-2.5 rounded-full bg-light-text dark:bg-dark-text ring-4 ring-light-bg dark:ring-dark-bg" />

              <div
                className="liquid-surface p-6 max-w-2xl"
                style={{ boxShadow: "var(--surface-pressed)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono tracking-wider uppercase text-light-textMuted dark:text-dark-textMuted">
                    {item.org}
                  </span>
                  <span className="text-xs font-mono text-light-textMuted/80 dark:text-dark-textMuted/80">
                    {item.year}
                  </span>
                </div>
                <h3 className="text-base font-medium text-light-text dark:text-dark-text">
                  {item.role}
                </h3>
                <p className="text-light-textMuted dark:text-dark-textMuted text-sm leading-relaxed mt-2">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Experience;
