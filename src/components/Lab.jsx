import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, RotateCcw, Sun, Moon, Copy, Check } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { LAB_MATERIALS, useLab } from "../context/labState";
import { playChime, playTick } from "../utils/sound";
import { spring, tactileSpring } from "../motion";

export default function Lab({ onClose }) {
  const [copiedCss, setCopiedCss] = useState(false);
  const [catMeow, setCatMeow] = useState(false);
  const reduced = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const {
    material,
    setMaterial,
    values,
    setValue,
    resetLab,
    soundEnabled,
    catTheme,
    setCatTheme,
  } = useLab();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function copyCssTokens() {
    const modeLabel = catTheme ? "pixel-cat" : theme;
    const css = [
      `/* Material: ${material} (${modeLabel} theme) */`,
      `:root[data-material="${material}"] {`,
      `  --app-card-radius: ${Math.round(8 + (values.softness / 100) * 18)}px;`,
      `  --app-glass-mix: ${Math.round(92 - values.transparency * 0.45)}%;`,
      `  --app-blur: ${material === "neumorphic" ? 0 : Math.round((material === "frosted" ? 20 : 12) + values.transparency * 0.14)}px;`,
      `  --app-light-factor: ${(0.55 + (values.lighting / 100) * 0.95).toFixed(2)};`,
      `}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      playChime(soundEnabled);
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      /* clipboard optional */
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9990] flex items-center justify-center md:justify-end p-3 md:p-7 bg-black/25 backdrop-blur-[2px]"
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="lab-dialog text-light-text dark:text-dark-text"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/media/pixel-cat.png"
              alt="Pixel cat easter egg"
              className="w-10 h-10 rounded-lg object-contain p-1 border border-light-border/60 dark:border-dark-border/60 invert dark:invert-0 [.cat-theme_&]:invert-0"
            />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-light-textMuted dark:text-dark-textMuted">
                Interactive Playground
              </span>
              <h2
                id="lab-title"
                className="text-2xl font-semibold tracking-tight mt-0.5"
              >
                The Lab
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary !p-2"
            aria-label="Close The Lab"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-xs text-light-textMuted dark:text-dark-textMuted mt-2">
          Changes apply live across the entire portfolio.
        </p>

        {/* Interactive Material & Cat Specimen Card */}
        <motion.button
          type="button"
          onClick={() => {
            setCatMeow((m) => !m);
            playTick(soundEnabled);
          }}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          transition={tactileSpring}
          className="liquid-surface w-full mt-4 mb-2 p-4 flex items-center justify-between gap-4 text-left"
        >
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-light-textMuted dark:text-dark-textMuted">
              Live Specimen · {material}
            </span>
            <p className="text-sm font-medium mt-1">
              {catMeow ? "meow... stop clicking!" : "Click specimen to test press"}
            </p>
          </div>
          <img
            src="/media/pixel-cat.png"
            alt=""
            aria-hidden="true"
            className="w-14 h-10 object-contain invert dark:invert-0 [.cat-theme_&]:invert-0"
          />
        </motion.button>

        {/* Whole-App Theme Mode: Light / Dark / Pixel Cat */}
        <fieldset className="mt-4">
          <legend className="text-xs font-mono text-light-textMuted dark:text-dark-textMuted mb-2">
            App Theme
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!catTheme && theme === "light"}
              onClick={() => {
                playTick(soundEnabled);
                setCatTheme(false);
                if (theme !== "light") toggleTheme();
              }}
              className="btn-secondary !px-3 !py-1.5 text-xs"
              style={
                !catTheme && theme === "light"
                  ? { boxShadow: "var(--surface-pressed)" }
                  : undefined
              }
            >
              <Sun size={13} /> Light
            </button>
            <button
              type="button"
              aria-pressed={!catTheme && theme === "dark"}
              onClick={() => {
                playTick(soundEnabled);
                setCatTheme(false);
                if (theme !== "dark") toggleTheme();
              }}
              className="btn-secondary !px-3 !py-1.5 text-xs"
              style={
                !catTheme && theme === "dark"
                  ? { boxShadow: "var(--surface-pressed)" }
                  : undefined
              }
            >
              <Moon size={13} /> Dark
            </button>
            <button
              type="button"
              aria-pressed={catTheme}
              onClick={() => {
                playChime(soundEnabled);
                setCatTheme(true);
              }}
              className="btn-secondary !px-3 !py-1.5 text-xs"
              style={
                catTheme ? { boxShadow: "var(--surface-pressed)" } : undefined
              }
            >
              <img
                src="/media/pixel-cat.png"
                alt=""
                aria-hidden="true"
                className="w-4 h-3 object-contain invert dark:invert-0 [.cat-theme_&]:invert-0"
              />
              Pixel Cat
            </button>
          </div>
        </fieldset>

        {/* Surface Material Switch */}
        <fieldset className="mt-4">
          <legend className="text-xs font-mono text-light-textMuted dark:text-dark-textMuted mb-2">
            Surface Material
          </legend>
          <div className="flex flex-wrap gap-2">
            {LAB_MATERIALS.map((m) => {
              const active = m.id === material;
              return (
                <button
                  type="button"
                  key={m.id}
                  aria-pressed={active}
                  onClick={() => {
                    playTick(soundEnabled);
                    setMaterial(m.id);
                  }}
                  className={`btn-secondary !px-3 !py-1.5 text-xs ${
                    active
                      ? "!text-light-text dark:!text-dark-text !border-light-text/40 dark:!border-dark-text/40"
                      : ""
                  }`}
                  style={
                    active ? { boxShadow: "var(--surface-pressed)" } : undefined
                  }
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Physical Sliders */}
        <div className="mt-4 space-y-3">
          {Object.entries(values).map(([k, v]) => (
            <label key={k} className="block text-xs font-mono capitalize">
              <div className="flex items-center justify-between mb-1">
                <span className="text-light-textMuted dark:text-dark-textMuted">
                  {k}
                </span>
                <output className="text-light-text dark:text-dark-text">
                  {v}%
                </output>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={v}
                aria-label={k}
                onChange={(e) => setValue(k, Number(e.target.value))}
                className="w-full accent-light-text dark:accent-dark-text"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTick(soundEnabled);
                resetLab();
              }}
              className="btn-secondary !px-3.5 !py-2 text-xs"
            >
              <RotateCcw size={14} /> Reset all
            </button>
            <button
              type="button"
              onClick={copyCssTokens}
              className="btn-secondary !px-3.5 !py-2 text-xs"
            >
              {copiedCss ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedCss ? "Copied!" : "Copy CSS"}</span>
            </button>
          </div>
          <span className="text-[11px] font-mono text-light-textMuted dark:text-dark-textMuted">
            Persists after closing
          </span>
        </div>
      </motion.div>
    </div>
  );
}
