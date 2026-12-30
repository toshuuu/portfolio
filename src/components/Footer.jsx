import { motion, useReducedMotion } from "framer-motion";
import { portfolioData } from "../data/portfolioData";
import { useLab } from "../context/labState";
import CodeSnippet from "./CodeSnippet";
import { gentleSpring, tactileSpring } from "../motion";

const Footer = () => {
  const { person, links } = portfolioData;
  const year = new Date().getFullYear();
  const shouldReduce = useReducedMotion();
  const { openLab, isCustomized, material } = useLab();

  return (
    <motion.footer
      initial={shouldReduce ? false : { opacity: 0.8, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={gentleSpring}
      className="w-full border-t border-light-border dark:border-dark-border mt-20 py-12 relative z-10"
    >
      {/* Subtle bottom-of-page horizon shimmer */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduce ? false : { scaleX: 0.2, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.6 }}
        viewport={{ once: true }}
        transition={gentleSpring}
        className="max-w-5xl mx-auto h-px mb-8 origin-center bg-gradient-to-r from-transparent via-light-text/30 dark:via-dark-text/30 to-transparent"
      />

      {/* Easter-egg snippet — centred above the footer links, opens The Lab */}
      <div className="flex justify-center mb-6">
        <CodeSnippet
          code={
            isCustomized
              ? `worksOnMyMachine(); // ${material} active — click to open The Lab`
              : `worksOnMyMachine(); // hopefully yours too`
          }
          onClick={openLab}
          align="left"
        />
      </div>

      <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-sm font-medium tracking-wide">{person.name}</div>

        <div className="flex items-center gap-6 text-sm text-light-textMuted dark:text-dark-textMuted">
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-light-text dark:hover:text-dark-text transition-colors"
          >
            <motion.svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              whileHover={shouldReduce ? undefined : { rotate: -12, scale: 1.15 }}
              transition={tactileSpring}
            >
              <path d="M9 20c-4 1-4-2-5-2m10 4v-3.1c0-.9-.3-1.5-.8-1.9 2.8-.3 5.8-1.4 5.8-6.2 0-1.4-.5-2.5-1.3-3.4.2-.8.2-2-.2-3.1 0 0-1.1-.4-3.5 1.3a12 12 0 0 0-6 0C5.6 3.9 4.5 4.3 4.5 4.3c-.4 1.1-.4 2.3-.2 3.1A5 5 0 0 0 3 10.8c0 4.8 3 5.9 5.8 6.2-.5.4-.8 1-.8 1.9V22" />
            </motion.svg>
            GitHub
          </a>
          <span>·</span>
          <a
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-light-text dark:hover:text-dark-text transition-colors"
          >
            LinkedIn
          </a>
          <span>·</span>
          <a
            href={links.email}
            className="hover:text-light-text dark:hover:text-dark-text transition-colors"
          >
            Email
          </a>
        </div>

        <div className="text-xs text-light-textMuted dark:text-dark-textMuted uppercase tracking-widest">
          © {year} {person.name}
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
