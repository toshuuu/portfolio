import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Search,
  Sparkles,
  Sun,
  Moon,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ArrowRight,
  Layers,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useLab } from "../context/labState";
import { portfolioData } from "../data/portfolioData";
import { playChime, playTick } from "../utils/sound";
import { spring } from "../motion";

export default function CommandMenu() {
  const {
    commandOpen,
    openCommand,
    closeCommand,
    openLab,
    setMaterial,
    soundEnabled,
    toggleSound,
    catTheme,
    toggleCatTheme,
  } = useLab();
  const { theme, toggleTheme } = useTheme();
  const reduced = useReducedMotion();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (commandOpen) closeCommand();
        else openCommand();
      } else if (e.key === "Escape" && commandOpen) {
        closeCommand();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, openCommand, closeCommand]);

  useEffect(() => {
    if (commandOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [commandOpen]);

  const handleClose = () => {
    setQuery("");
    setSelected(0);
    closeCommand();
  };

  const actions = useMemo(() => {
    const email = portfolioData.links.email.replace("mailto:", "");
    return [
      {
        id: "lab",
        group: "Actions",
        label: "Open The Lab (Material & Theme Playground)",
        icon: Sparkles,
        run: () => {
          playChime(soundEnabled);
          closeCommand();
          openLab();
        },
      },
      {
        id: "theme",
        group: "Actions",
        label: `Switch to ${theme === "light" ? "Dark" : "Light"} Theme`,
        icon: theme === "light" ? Moon : Sun,
        run: () => {
          playTick(soundEnabled);
          toggleTheme();
          closeCommand();
        },
      },
      {
        id: "cat-theme",
        group: "Actions",
        label: catTheme ? "Disable Pixel Cat Theme" : "Enable Pixel Cat Theme",
        icon: Sparkles,
        run: () => {
          playChime(soundEnabled);
          toggleCatTheme();
          closeCommand();
        },
      },
      {
        id: "sound",
        group: "Actions",
        label: soundEnabled ? "Mute UI Micro-Sounds" : "Enable UI Micro-Sounds",
        icon: soundEnabled ? VolumeX : Volume2,
        run: () => {
          playTick(!soundEnabled);
          toggleSound();
          closeCommand();
        },
      },
      {
        id: "copy-email",
        group: "Actions",
        label: copied ? "Email Copied!" : `Copy Email (${email})`,
        icon: copied ? Check : Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            playChime(soundEnabled);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            /* clipboard optional */
          }
        },
      },
      {
        id: "mat-liquid",
        group: "Materials",
        label: "Material: Liquid Glass",
        icon: Layers,
        run: () => {
          playTick(soundEnabled);
          setMaterial("liquid");
          closeCommand();
        },
      },
      {
        id: "mat-frosted",
        group: "Materials",
        label: "Material: Frosted Glass",
        icon: Layers,
        run: () => {
          playTick(soundEnabled);
          setMaterial("frosted");
          closeCommand();
        },
      },
      {
        id: "mat-neumorphic",
        group: "Materials",
        label: "Material: Neumorphic",
        icon: Layers,
        run: () => {
          playTick(soundEnabled);
          setMaterial("neumorphic");
          closeCommand();
        },
      },
      ...[
        ["#about", "About"],
        ["#skills", "Skills & Technologies"],
        ["#projects", "Selected Work (Projects)"],
        ["#coding-journey", "Coding Journey (LeetCode)"],
        ["#experience", "Experience & Open Source"],
        ["#currently-working-on", "Currently Working On"],
        ["#contact", "Contact"],
      ].map(([href, label]) => ({
        id: href,
        group: "Navigate",
        label: `Go to ${label}`,
        icon: ArrowRight,
        run: () => {
          playTick(soundEnabled);
          closeCommand();
          document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        },
      })),
    ];
  }, [
    theme,
    soundEnabled,
    copied,
    closeCommand,
    openLab,
    toggleTheme,
    toggleSound,
    setMaterial,
    catTheme,
    toggleCatTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  const safeIndex = Math.min(selected, Math.max(0, filtered.length - 1));

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          className="fixed inset-0 z-[70] flex items-start justify-center pt-[14vh] px-4 bg-black/25 backdrop-blur-[2px]"
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -8, scale: 0.97 }}
            transition={spring}
            className="liquid-surface w-full max-w-lg overflow-hidden text-light-text dark:text-dark-text"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-light-border/60 dark:border-dark-border/60">
              <Search
                size={16}
                className="text-light-textMuted dark:text-dark-textMuted shrink-0"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelected((i) =>
                      filtered.length ? (i + 1) % filtered.length : 0,
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelected((i) =>
                      filtered.length
                        ? (i - 1 + filtered.length) % filtered.length
                        : 0,
                    );
                  } else if (e.key === "Enter" && filtered[safeIndex]) {
                    e.preventDefault();
                    filtered[safeIndex].run();
                  }
                }}
                placeholder="Type a command or jump to a section..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-light-textMuted/70 dark:placeholder:text-dark-textMuted/70"
              />
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-light-border dark:border-dark-border text-light-textMuted dark:text-dark-textMuted">
                ESC
              </kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="text-xs font-mono text-light-textMuted dark:text-dark-textMuted px-3 py-6 text-center">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === safeIndex;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onMouseEnter={() => setSelected(idx)}
                      onClick={item.run}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                        active
                          ? "bg-light-text/10 dark:bg-dark-text/10 text-light-text dark:text-dark-text"
                          : "text-light-textMuted dark:text-dark-textMuted"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={14} className="shrink-0" />
                        <span className="font-medium">{item.label}</span>
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
