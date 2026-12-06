"use client";

import { create } from "zustand";
import type { Illustration } from "@/types/draw";

export const DEFAULT_BRAND_COLOR = "#6D28F5";

export const PRESET_BRAND_COLORS = [
  { name: "Apearix Purple", hex: "#6D28F5" },
  { name: "Electric Blue", hex: "#2563EB" },
  { name: "Emerald", hex: "#059669" },
  { name: "Rose", hex: "#E11D48" },
  { name: "Amber", hex: "#D97706" },
  { name: "Cyan", hex: "#0891B2" },
  { name: "Slate Ink", hex: "#111827" },
] as const;

interface DrawState {
  selectedColor: string | null;
  globalBgMode: "light" | "dark";
  activeExportIllustration: Illustration | null;
  setSelectedColor: (hex: string | null) => void;
  resetColor: () => void;
  setGlobalBgMode: (mode: "light" | "dark") => void;
  toggleGlobalBgMode: () => void;
  openExportModal: (illustration: Illustration) => void;
  closeExportModal: () => void;
}

export const useDrawStore = create<DrawState>((set) => ({
  selectedColor: null,
  globalBgMode: "light",
  activeExportIllustration: null,
  setSelectedColor: (hex) => set({ selectedColor: hex }),
  resetColor: () => set({ selectedColor: null }),
  setGlobalBgMode: (mode) => set({ globalBgMode: mode }),
  toggleGlobalBgMode: () =>
    set((state) => ({
      globalBgMode: state.globalBgMode === "light" ? "dark" : "light",
    })),
  openExportModal: (illustration) =>
    set({ activeExportIllustration: illustration }),
  closeExportModal: () => set({ activeExportIllustration: null }),
}));
