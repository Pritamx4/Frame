import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { ToastContext } from "../../context/toastContext";

const MAX_TOASTS = 3;

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success: "border-emerald-500/30 border-l-2 border-l-emerald-500 text-ink",
  error: "border-red-500/30 border-l-2 border-l-red-500 text-danger",
  info: "border-line-2 border-l-2 border-l-ink text-ink",
};

const ICON_COLORS = {
  success: "text-success",
  error: "text-danger",
  info: "text-muted",
};

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const show = useCallback((type, message, duration) => {
    if (!message) return;
    const id = ++idRef.current;
    const timeout = duration ?? (type === "error" ? 4500 : 3000);

    setToasts((prev) => {
      const next = [...prev, { id, type, message }];
      if (next.length > MAX_TOASTS) {
        const removed = next.shift();
        const oldTimer = timersRef.current.get(removed.id);
        if (oldTimer) {
          clearTimeout(oldTimer);
          timersRef.current.delete(removed.id);
        }
      }
      return next;
    });

    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, timeout);
    timersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({
      toast: {
        success: (message, duration) => show("success", message, duration),
        error: (message, duration) => show("error", message, duration),
        info: (message, duration) => show("info", message, duration),
      },
      dismiss,
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:right-6 md:bottom-6 md:left-auto md:items-end"
          >
            {toasts.map((item) => {
              const Icon = ICONS[item.type] || Info;
              return (
                <div
                  key={item.id}
                  role={item.type === "error" ? "alert" : "status"}
                  className={`pointer-events-auto flex w-full max-w-xs items-center gap-2.5 rounded-xl border bg-surface/95 px-3.5 py-2.5 text-xs font-medium shadow-lg backdrop-blur-md transition-all duration-200 ${STYLES[item.type] || STYLES.info}`}
                >
                  <Icon
                    size={16}
                    className={`shrink-0 ${ICON_COLORS[item.type] || ICON_COLORS.info}`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 leading-snug">{item.message}</span>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    aria-label="Dismiss notification"
                    className="shrink-0 rounded-md p-0.5 text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

export default ToastProvider;
