import { useCallback, useEffect, useMemo, useState } from "react";
import { LAB_DEFAULTS, LabContext } from "./labState";

export function LabProvider({ children }) {
  const [material, setMaterial] = useState(LAB_DEFAULTS.material);
  const [values, setValues] = useState({
    softness: LAB_DEFAULTS.softness,
    transparency: LAB_DEFAULTS.transparency,
    refraction: LAB_DEFAULTS.refraction,
    lighting: LAB_DEFAULTS.lighting,
  });
  const [labOpen, setLabOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [catTheme, setCatTheme] = useState(false);
  const [catChaos, setCatChaos] = useState(false);

  const triggerCatChaos = useCallback(() => {
    setCatChaos(true);
  }, []);

  const feedCat = useCallback(() => {
    setCatChaos(false);
  }, []);

  const isCustomized =
    catTheme ||
    material !== LAB_DEFAULTS.material ||
    values.softness !== LAB_DEFAULTS.softness ||
    values.transparency !== LAB_DEFAULTS.transparency ||
    values.refraction !== LAB_DEFAULTS.refraction ||
    values.lighting !== LAB_DEFAULTS.lighting;

  const setValue = useCallback((key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  }, []);

  const resetLab = useCallback(() => {
    setCatTheme(false);
    setMaterial(LAB_DEFAULTS.material);
    setValues({
      softness: LAB_DEFAULTS.softness,
      transparency: LAB_DEFAULTS.transparency,
      refraction: LAB_DEFAULTS.refraction,
      lighting: LAB_DEFAULTS.lighting,
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.material = material;
    if (catTheme) {
      root.dataset.cat = "true";
      root.classList.add("cat-theme");
    } else {
      delete root.dataset.cat;
      root.classList.remove("cat-theme");
    }

    if (catChaos) {
      root.classList.add("cat-chaos");
    } else {
      root.classList.remove("cat-chaos");
    }

    const cardRadius = Math.round(8 + (values.softness / 100) * 18); // 8px - 26px
    const btnRadius = Math.round(6 + (values.softness / 100) * 10); // 6px - 16px
    const shadowBlur = Math.round(10 + (values.softness / 100) * 20); // 10px - 30px
    const glassMix = Math.round(92 - values.transparency * 0.45); // 92% -> 47%
    const blurPx =
      material === "neumorphic"
        ? 0
        : Math.round(
            (material === "frosted" ? 20 : 12) + values.transparency * 0.14,
          );
    const lightFactor = (0.55 + (values.lighting / 100) * 0.95).toFixed(2);
    const shineMix = Math.round(32 + values.lighting * 0.68);

    root.style.setProperty("--app-card-radius", `${cardRadius}px`);
    root.style.setProperty("--app-btn-radius", `${btnRadius}px`);
    root.style.setProperty("--app-shadow-blur", `${shadowBlur}px`);
    root.style.setProperty("--app-glass-mix", `${glassMix}%`);
    root.style.setProperty("--app-blur", `${blurPx}px`);
    root.style.setProperty("--app-light-factor", lightFactor);
    root.style.setProperty("--app-shine-mix", `${shineMix}%`);
    root.style.setProperty("--sculp-soft", `${values.softness}%`);
    root.style.setProperty(
      "--sculp-clear",
      (1 - values.transparency * 0.0055).toFixed(3),
    );
    root.style.setProperty(
      "--sculp-bend",
      `${(values.refraction * 0.34).toFixed(1)}deg`,
    );
    root.style.setProperty(
      "--sculp-light",
      (0.75 + values.lighting * 0.007).toFixed(3),
    );
  }, [material, values, catTheme, catChaos]);

  const contextValue = useMemo(
    () => ({
      material,
      setMaterial,
      values,
      setValue,
      resetLab,
      isCustomized,
      labOpen,
      setLabOpen,
      openLab: () => setLabOpen(true),
      closeLab: () => setLabOpen(false),
      commandOpen,
      setCommandOpen,
      openCommand: () => setCommandOpen(true),
      closeCommand: () => setCommandOpen(false),
      soundEnabled,
      setSoundEnabled,
      toggleSound: () => setSoundEnabled((s) => !s),
      catTheme,
      setCatTheme,
      toggleCatTheme: () => setCatTheme((c) => !c),
      catChaos,
      triggerCatChaos,
      feedCat,
    }),
    [
      material,
      values,
      setValue,
      resetLab,
      isCustomized,
      labOpen,
      commandOpen,
      soundEnabled,
      catTheme,
      catChaos,
      triggerCatChaos,
      feedCat,
    ],
  );

  return (
    <LabContext.Provider value={contextValue}>
      <svg
        width="0"
        height="0"
        className="pointer-events-none fixed opacity-0"
        aria-hidden="true"
      >
        <defs>
          <filter id="liquid-refraction">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.016 0.042"
              numOctaves="1"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={values.refraction * 0.32}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      {children}
    </LabContext.Provider>
  );
}
