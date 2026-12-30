import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Code2, Layout, Server, Database, Wrench, Cpu } from "lucide-react";
import { portfolioData } from "../data/portfolioData";
import CodeSnippet from "./CodeSnippet";
import { tactileSpring } from "../motion";

const categoryIcons = {
  LANGUAGES: Code2,
  FRONTEND: Layout,
  BACKEND: Server,
  DATABASE: Database,
  TOOLS: Wrench,
  "CS FUNDAMENTALS": Cpu,
};

const SkillPill = ({ label, index }) => {
  const [pressed, setPressed] = useState(false);
  const shouldReduce = useReducedMotion();

  return (
    <motion.button
      type="button"
      initial={shouldReduce ? false : { opacity: 0, scale: 0.88 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      whileHover={shouldReduce ? undefined : { y: -2, scale: 1.03 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 19,
        delay: index * 0.035,
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      data-pressed={pressed ? "true" : undefined}
      className="skill-pill select-none px-3 py-1.5 text-xs font-medium text-light-text dark:text-dark-text transition-transform duration-150"
      style={{
        transform: pressed ? "scale(0.95)" : undefined,
      }}
    >
      {label}
    </motion.button>
  );
};

const Skills = () => {
  const { skills } = portfolioData;
  const shouldReduce = useReducedMotion();

  const rowVariants = {
    hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, x: -16 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 110,
        damping: 20,
        delay: i * 0.07,
      },
    }),
  };

  return (
    <section id="skills" className="section-container">
      <motion.div
        initial={shouldReduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
      >
        <span className="section-label">Skills &amp; Technologies</span>

        {/* Easter-egg snippet — sits quietly beside the section label */}
        <CodeSnippet
          code={`// cat.on("overpet", () => breakEverything())`}
          reveal={`// warning: she remembers how fast you clicked`}
          className="mb-8 -mt-2"
        />

        <div className="mt-12 border-t border-light-border dark:border-dark-border">
          {skills.map((skill, index) => {
            const items = skill.items.split(" · ").map((s) => s.trim());
            const Icon = categoryIcons[skill.category] || Code2;
            return (
              <motion.div
                key={skill.category}
                custom={index}
                variants={rowVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                className="py-6 border-b border-light-border dark:border-dark-border grid grid-cols-1 md:grid-cols-4 gap-4 items-start"
              >
                <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.15em] text-light-textMuted dark:text-dark-textMuted md:col-span-1 pt-1">
                  <motion.span
                    whileHover={
                      shouldReduce ? undefined : { rotate: -10, scale: 1.15 }
                    }
                    transition={tactileSpring}
                    className="inline-flex text-light-text dark:text-dark-text opacity-75"
                  >
                    <Icon size={14} />
                  </motion.span>
                  <span>{skill.category}</span>
                </div>
                <div className="md:col-span-3 flex flex-wrap gap-2">
                  {items.map((item, i) => (
                    <SkillPill key={item} label={item} index={i} />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default Skills;
