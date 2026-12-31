export const THEME_STORAGE_KEY = "frame_theme";

const VALID_THEMES = new Set(["dark", "light", "system"]);

export const getStoredTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_THEMES.has(saved) ? saved : "dark";
  } catch {
    return "dark";
  }
};

export const resolveTheme = (theme) => {
  if (theme === "system") {
    if (typeof window === "undefined" || !window.matchMedia) return "dark";
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return VALID_THEMES.has(theme) ? theme : "dark";
};

export const applyTheme = (theme) => {
  const normalized = VALID_THEMES.has(theme) ? theme : "dark";
  const resolved = resolveTheme(normalized);
  document.documentElement.setAttribute("data-theme", resolved);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
};
