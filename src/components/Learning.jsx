import { motion, useReducedMotion } from "framer-motion";
import { portfolioData } from "../data/portfolioData";
import { tactileSpring } from "../motion";

const Learning = () => {
  const { learning } = portfolioData;
  const shouldReduce = useReducedMotion();

  const fadeInVariants = {
    hidden: shouldReduce ? { opacity: 1 } : { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <section className="section-container pb-12">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={fadeInVariants}
      >
        <span className="section-label">Currently Exploring</span>

        <div className="mt-8 flex flex-wrap gap-3">
          {learning.map((topic, index) => (
            <motion.div
              key={topic}
              initial={shouldReduce ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={shouldReduce ? undefined : { y: -2, scale: 1.03 }}
              transition={{ ...tactileSpring, delay: index * 0.04 }}
              className="skill-pill px-4 py-2 text-sm font-medium text-light-text dark:text-dark-text"
            >
              {topic}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Learning;
