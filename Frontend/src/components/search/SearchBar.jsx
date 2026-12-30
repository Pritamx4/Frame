import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

const SearchBar = ({ value, onChange, className = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const restoreFocusRef = useRef(false);
  const hasQuery = value.length > 0;

  useEffect(() => {
    if (isExpanded) {
      inputRef.current?.focus();
    } else if (restoreFocusRef.current) {
      triggerRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [isExpanded]);

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if (
        event.key !== "/" ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches("input, textarea, select") ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      if (inputRef.current) {
        inputRef.current.focus();
      } else {
        setIsExpanded(true);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () =>
      window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      onChange("");
      restoreFocusRef.current = true;
      setIsExpanded(false);
    }
  };

  return (
    <div
      className={`group flex h-8 items-center gap-2 border border-line bg-bg px-2.5 transition-all duration-200 focus-within:border-line-strong ${
        isExpanded || hasQuery ? "w-full md:w-64" : "w-full md:w-44"
      } ${className}`}
    >
      {isExpanded ? (
        <>
          <Search
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`shrink-0 ${
              hasQuery ? "text-ink" : "text-subtle group-focus-within:text-ink"
            }`}
          />

          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (!value) setIsExpanded(false);
            }}
            placeholder="Search captions or creators"
            className="flex-1 min-w-0 bg-transparent font-mono text-[10px] text-ink placeholder:text-subtle outline-none"
            aria-label="Search captions or creators"
          />

          {hasQuery && (
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              className="flex shrink-0 items-center justify-center border-none bg-transparent p-0.5 text-subtle transition-colors hover:text-ink"
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </>
      ) : (
        <>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-2 border-none bg-transparent p-0 text-left font-mono text-[10px] uppercase tracking-widest text-muted transition-colors hover:text-ink"
            aria-label="Search archive"
            aria-expanded={false}
          >
            <Search
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className={`shrink-0 ${
                hasQuery ? "text-ink" : "text-subtle group-focus-within:text-ink"
              }`}
            />
            <span>Search</span>
          </button>
          {!hasQuery && (
            <kbd className="hidden border border-line px-1 text-[10px] text-faint sm:inline">
              /
            </kbd>
          )}
        </>
      )}
    </div>
  );
};

export default SearchBar;
