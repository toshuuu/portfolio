import { createContext, useContext } from "react";

export const LAB_DEFAULTS = {
  material: "liquid", // "liquid" | "frosted" | "neumorphic"
  softness: 48,
  transparency: 36,
  refraction: 55,
  lighting: 62,
};

export const LAB_MATERIALS = [
  { id: "liquid", label: "Liquid Glass" },
  { id: "frosted", label: "Frosted Glass" },
  { id: "neumorphic", label: "Neumorphic" },
];

export const LabContext = createContext(null);

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error("useLab must be used within a LabProvider");
  }
  return ctx;
}
