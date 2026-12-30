import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { portfolioData } from "../data/portfolioData";
import { spring } from "../motion";

const CurrentlyWorkingOn = () => {
  const { currentWork } = portfolioData;
  const shouldReduce = useReducedMotion();

  return (
    <section id="currently-working-on" className="section-container">
      <motion.div
        initial={shouldReduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
      >
        <span className="section-label">Currently Working On</span>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {currentWork.map((item, i) => (
            <motion.article
              key={item.name}
              initial={shouldReduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={shouldReduce ? undefined : { y: -3 }}
              transition={{ ...spring, delay: i * 0.06 }}
              onPointerMove={(e) => {
                if (shouldReduce || e.pointerType === "touch") return;
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--light-x",
                  `${((e.clientX - r.left) / r.width) * 100}%`,
                );
                e.currentTarget.style.setProperty(
                  "--light-y",
                  `${((e.clientY - r.top) / r.height) * 100}%`,
                );
              }}
              className="liquid-surface p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-light-textMuted dark:text-dark-textMuted mb-3">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-light-text dark:bg-dark-text opacity-40" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-light-text dark:bg-dark-text opacity-75" />
                  </span>
                  {item.status}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-light-text dark:text-dark-text">
                  {item.name}
                </h3>
                <p className="text-sm text-light-textMuted dark:text-dark-textMuted leading-relaxed mt-2">
                  {item.description}
                </p>
              </div>

              <div className="pt-2 border-t border-light-border/60 dark:border-dark-border/60 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-light-textMuted dark:text-dark-textMuted">
                  {item.stack}
                </span>
                {item.href && (
                  <a
                    href={item.href}
                    aria-label={`View ${item.name}`}
                    className="inline-flex items-center text-xs font-medium text-light-text dark:text-dark-text hover:opacity-75 transition-opacity"
                  >
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default CurrentlyWorkingOn;
