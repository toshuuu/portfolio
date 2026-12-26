import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { portfolioData } from "../data/portfolioData";
import { useLab } from "../context/labState";
import CodeSnippet from "./CodeSnippet";
import PixelCat from "./PixelCat";
import FallingAlphabets from "./FallingAlphabets";
import { captureTextGlyphs } from "../utils/captureGlyphs";

const MagneticBtn = ({ children, className, href, target, rel }) => {
  const shouldReduce = useReducedMotion();
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 18 });
  const sy = useSpring(y, { stiffness: 200, damping: 18 });

  const onMove = (e) => {
    if (shouldReduce || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const v = (e.clientY - rect.top) / rect.height;
    ref.current.style.setProperty("--light-x", `${u * 100}%`);
    ref.current.style.setProperty("--light-y", `${v * 100}%`);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.3);
    y.set((e.clientY - cy) * 0.3);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      target={target}
      rel={rel}
      className={className}
      style={shouldReduce ? undefined : { x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={shouldReduce ? undefined : { scale: 0.96 }}
    >
      {children}
    </motion.a>
  );
};

const Hero = () => {
  const { person, links } = portfolioData;
  const { catChaos } = useLab();
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef(null);
  const heroTextRef = useRef(null);
  const [droppedGlyphs, setDroppedGlyphs] = useState([]);

  useEffect(() => {
    if (catChaos && heroTextRef.current) {
      setDroppedGlyphs(captureTextGlyphs(heroTextRef.current));
    } else {
      setDroppedGlyphs([]);
    }
  }, [catChaos]);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textParallax = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const sculpParallax = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const sculpScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.14,
        delayChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: shouldReduce
      ? { opacity: 1 }
      : { opacity: 0, y: 18, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", stiffness: 110, damping: 20 },
    },
  };

  return (
    <section
      ref={sectionRef}
      className="min-h-screen flex items-center pt-24 pb-16 px-6 max-w-5xl mx-auto relative z-10 overflow-hidden"
    >
      {/* Easter-egg snippet — bottom-right, intentionally subtle */}
      <CodeSnippet
        code={`// beware of this cat`}
        reveal={`// seriously, pet her gently...`}
        align="right"
        className="absolute bottom-8 right-6 hidden sm:block"
      />

      <FallingAlphabets glyphs={droppedGlyphs} />

      <div className="w-full grid grid-cols-1 md:grid-cols-[1.25fr_0.75fr] items-center gap-12 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={shouldReduce ? undefined : { y: textParallax }}
          className="w-full"
        >
          <div
            ref={heroTextRef}
            style={{ visibility: catChaos ? "hidden" : "visible" }}
          >
          <motion.span
            variants={itemVariants}
            className="text-[10px] font-bold tracking-[0.3em] uppercase text-light-textMuted dark:text-dark-textMuted mb-6 block"
          >
            {person.label}
          </motion.span>

          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl font-semibold tracking-tight mb-8"
          >
            {person.name}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-light-textMuted dark:text-dark-textMuted max-w-xl mb-12 leading-relaxed"
          >
            {person.shortBio}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-4 mb-16"
          >
            <MagneticBtn href="#projects" className="btn-primary">
              View Projects
            </MagneticBtn>
            <MagneticBtn
              href={links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              GitHub
            </MagneticBtn>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex items-center gap-3 text-xs font-medium text-light-textMuted dark:text-dark-textMuted uppercase tracking-wider"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-light-text dark:bg-dark-text opacity-40" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-light-text dark:bg-dark-text opacity-70" />
            </span>
            {person.status}
          </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduce ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={
            shouldReduce
              ? undefined
              : { y: sculpParallax, scale: sculpScale }
          }
          transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.25 }}
          className="flex items-center justify-center gap-3"
        >
          <PixelCat />
          <CodeSnippet
            code={`// this cat is on steroids`}
            className="hidden sm:block [writing-mode:vertical-rl]"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
