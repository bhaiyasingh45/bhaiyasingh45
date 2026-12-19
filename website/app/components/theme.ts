"use client";

import { themeStorageKey } from "../lib/theme-script";

export type Theme = "dark" | "light";

export function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem(themeStorageKey, theme); } catch { /* private mode: theme lasts for this page */ }
  window.dispatchEvent(new CustomEvent("bs-themechange", { detail: theme }));
}

export const toggleTheme = () => setTheme(currentTheme() === "dark" ? "light" : "dark");
