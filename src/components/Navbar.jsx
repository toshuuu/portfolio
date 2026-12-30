import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useLab } from "../context/labState";
import { portfolioData } from "../data/portfolioData";
import { Menu, X, Volume2, VolumeX } from "lucide-react";
import { playTick } from "../utils/sound";
import { spring } from "../motion";

const navLinks = [
  { name: "About", href: "#about", id: "about" },
  { name: "Skills", href: "#skills", id: "skills" },
  { name: "Projects", href: "#projects", id: "projects" },
  { name: "Experience", href: "#experience", id: "experience" },
  { name: "Contact", href: "#contact", id: "contact" },
];

const Navbar = () => {
  const { toggleTheme } = useTheme();
  const { openCommand, soundEnabled, toggleSound } = useLab();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 20);
      if (y < 100) {
        setActiveId("");
        return;
      }
      const triggerY = window.innerHeight * 0.42;
      const sections = navLinks
        .map((l) => document.getElementById(l.id))
        .filter(Boolean);
      const current = sections
        .filter((s) => s.getBoundingClientRect().top <= triggerY)
        .at(-1);
      setActiveId(current?.id || "");
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, []);

  return (
    <motion.header
      initial={reduced ? false : { y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "py-3.5 nav-glass" : "py-6"
      }`}
    >
      <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
        <a
          href="#"
          className="font-semibold text-lg tracking-tight hover:opacity-75 transition-opacity"
        >
          {portfolioData.person.name.split(" ")[0]}
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6 text-sm font-medium">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setActiveId(link.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative py-1 transition-colors ${
                    isActive
                      ? "text-light-text dark:text-dark-text"
                      : "text-light-textMuted hover:text-light-text dark:text-dark-textMuted dark:hover:text-dark-text"
                  }`}
                >
                  {link.name}
                  <AnimatePresence>
                    {isActive && (
                      <motion.span
                        initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        exit={reduced ? undefined : { scaleX: 0, opacity: 0 }}
                        transition={spring}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] origin-center rounded-full bg-light-text dark:bg-dark-text"
                      />
                    )}
                  </AnimatePresence>
                </a>
              );
            })}
          </nav>

          <div className="w-px h-4 bg-light-border dark:bg-dark-border" />

          <button
            type="button"
            onClick={() => {
              playTick(soundEnabled);
              openCommand();
            }}
            aria-label="Open command palette"
            className="text-[11px] font-mono px-2 py-1 rounded-md border border-light-border/70 dark:border-dark-border/70 text-light-textMuted hover:text-light-text dark:text-dark-textMuted dark:hover:text-dark-text transition-colors"
          >
            ⌘K
          </button>

          <button
            type="button"
            onClick={() => {
              playTick(!soundEnabled);
              toggleSound();
            }}
            aria-label={soundEnabled ? "Mute UI sounds" : "Enable UI sounds"}
            className="p-1.5 rounded-md text-light-textMuted hover:text-light-text dark:text-dark-textMuted dark:hover:text-dark-text transition-colors"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <motion.button
            type="button"
            onClick={() => {
              playTick(soundEnabled);
              toggleTheme();
            }}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            transition={spring}
            className="neumorphic-switch"
            aria-label="Toggle theme"
          >
            <div className="neumorphic-switch-thumb" />
          </motion.button>
        </div>

        {/* Mobile Nav Toggle */}
        <div className="flex md:hidden items-center gap-4">
          <motion.button
            type="button"
            onClick={toggleTheme}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            className="neumorphic-switch"
            aria-label="Toggle theme"
          >
            <div className="neumorphic-switch-thumb" />
          </motion.button>
          <button
            type="button"
            className="p-2 -mr-2 text-light-text dark:text-dark-text"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            className="md:hidden nav-glass overflow-hidden"
          >
            <nav className="flex flex-col px-6 py-4 gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-light-textMuted hover:text-light-text dark:text-dark-textMuted dark:hover:text-dark-text"
                >
                  {link.name}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
