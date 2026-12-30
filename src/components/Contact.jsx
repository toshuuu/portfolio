import { useRef, useState, useCallback } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from "framer-motion";
import { Copy, Check } from "lucide-react";
import { portfolioData } from "../data/portfolioData";
import { useLab } from "../context/labState";
import { playChime } from "../utils/sound";
import { tactileSpring } from "../motion";

const RippleBtn = ({ children, className, href, target, rel }) => {
  const [ripples, setRipples] = useState([]);
  const ref = useRef(null);
  const shouldReduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 210, damping: 19 });
  const sy = useSpring(y, { stiffness: 210, damping: 19 });

  const addRipple = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const rx = e.clientX - rect.left;
    const ry = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x: rx, y: ry }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 700);
  }, []);

  const onMove = (e) => {
    if (shouldReduce || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const v = (e.clientY - rect.top) / rect.height;
    ref.current.style.setProperty("--light-x", `${u * 100}%`);
    ref.current.style.setProperty("--light-y", `${v * 100}%`);
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.25);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.25);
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
      className={`${className} relative overflow-hidden`}
      style={shouldReduce ? undefined : { x: sx, y: sy }}
      whileTap={shouldReduce ? undefined : { scale: 0.96 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerDown={addRipple}
    >
      {children}
      <AnimatePresence>
        {ripples.map(({ id, x: rx, y: ry }) => (
          <motion.span
            key={id}
            className="absolute rounded-full pointer-events-none bg-current"
            style={{
              left: rx,
              top: ry,
              translateX: "-50%",
              translateY: "-50%",
              opacity: 0.15,
            }}
            initial={{ width: 0, height: 0 }}
            animate={{ width: 240, height: 240, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
    </motion.a>
  );
};

const Contact = () => {
  const { links } = portfolioData;
  const shouldReduce = useReducedMotion();
  const { soundEnabled } = useLab();
  const [copied, setCopied] = useState(false);
  const emailAddress = links.email.replace("mailto:", "");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      playChime(soundEnabled);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard optional */
    }
  };

  return (
    <section
      id="contact"
      className="section-container min-h-[60vh] flex flex-col justify-center"
    >
      <motion.div
        initial={shouldReduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
      >
        <span className="section-label">Contact</span>

        <h2 className="text-4xl md:text-6xl font-semibold tracking-tight mt-8 mb-6">
          Let&apos;s build something useful.
        </h2>

        <p className="text-lg md:text-xl text-light-textMuted dark:text-dark-textMuted max-w-xl mb-12 leading-relaxed">
          Have an interesting idea, project or opportunity?{" "}
          <br className="hidden md:block" />
          I&apos;d love to hear about it.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <RippleBtn
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary group"
          >
            <motion.svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              whileHover={shouldReduce ? undefined : { rotate: -14, scale: 1.15 }}
              transition={tactileSpring}
            >
              <path d="M9 20c-4 1-4-2-5-2m10 4v-3.1c0-.9-.3-1.5-.8-1.9 2.8-.3 5.8-1.4 5.8-6.2 0-1.4-.5-2.5-1.3-3.4.2-.8.2-2-.2-3.1 0 0-1.1-.4-3.5 1.3a12 12 0 0 0-6 0C5.6 3.9 4.5 4.3 4.5 4.3c-.4 1.1-.4 2.3-.2 3.1A5 5 0 0 0 3 10.8c0 4.8 3 5.9 5.8 6.2-.5.4-.8 1-.8 1.9V22" />
            </motion.svg>
            GitHub
          </RippleBtn>
          <RippleBtn
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            LinkedIn
          </RippleBtn>
          <RippleBtn href={links.email} className="btn-secondary">
            Email
          </RippleBtn>
          <motion.button
            type="button"
            onClick={copyEmail}
            whileTap={shouldReduce ? undefined : { scale: 0.96 }}
            transition={tactileSpring}
            className="btn-secondary"
            aria-label="Copy email address"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied!" : "Copy Email"}</span>
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
};

export default Contact;
