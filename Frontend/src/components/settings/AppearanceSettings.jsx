import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { applyTheme, getStoredTheme } from "../../utils/theme";

const THEME_OPTIONS = [
  {
    value: "dark",
    label: "Dark",
    description: "Easy on the eyes in low light.",
    icon: Moon,
  },
  {
    value: "light",
    label: "Light",
    description: "Clean high-contrast daytime view.",
    icon: Sun,
  },
  {
    value: "system",
    label: "System",
    description: "Matches your device setting.",
    icon: Monitor,
  },
];

const AppearanceSettings = () => {
  const [theme, setTheme] = useState(() => getStoredTheme());

  useEffect(() => {
    if (theme !== "system" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const handleChange = () => applyTheme("system");

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const handleSelect = (value) => {
    setTheme(value);
    applyTheme(value);
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">Appearance</h1>
        <p className="text-sm text-muted">Choose how Frame looks on this device.</p>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-base font-semibold text-ink">Theme</h2>
        <p className="mt-1 text-sm text-muted">Saved locally in this browser.</p>

        <div role="radiogroup" aria-label="Theme" className="mt-4 flex flex-col gap-2.5">
          {THEME_OPTIONS.map(({ value, label, description, icon: Icon }) => {
            const isActive = theme === value;

            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => handleSelect(value)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  isActive
                    ? "border-ink bg-surface-2"
                    : "border-line bg-bg hover:border-line-2 hover:bg-surface-2/60"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-2 bg-surface-2 text-ink">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{label}</span>
                  <span className="block text-xs text-muted">{description}</span>
                </span>
                {isActive && <Check size={16} className="shrink-0 text-ink" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;
