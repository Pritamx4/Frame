import { useEffect, useRef, useState } from "react";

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
      className={`group flex h-8 items-center gap-2 border border-[#222222] bg-[#0A0A0A] px-2.5 transition-all duration-200 focus-within:border-[#444444] ${
        isExpanded || hasQuery ? "w-full md:w-64" : "w-full md:w-44"
      } ${className}`}
    >
      {isExpanded ? (
        <>
          <svg
            className={`h-4 w-4 shrink-0 ${
              hasQuery
                ? "text-[#EDEDED]"
                : "text-[#666666] group-focus-within:text-[#EDEDED]"
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16" y1="16" x2="21" y2="21" />
          </svg>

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
            className="flex-1 min-w-0 bg-transparent font-mono text-[10px] text-[#EDEDED] placeholder:text-[#555555] outline-none"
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
              className="flex shrink-0 items-center justify-center border-none bg-transparent p-0.5 text-[#666666] transition-colors hover:text-[#EDEDED]"
              aria-label="Clear search"
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </>
      ) : (
        <>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-2 border-none bg-transparent p-0 text-left font-mono text-[10px] uppercase tracking-widest text-[#777777] transition-colors hover:text-[#EDEDED]"
            aria-label="Search archive"
            aria-expanded={false}
          >
            <svg
              className={`h-4 w-4 shrink-0 ${
                hasQuery
                  ? "text-[#EDEDED]"
                  : "text-[#666666] group-focus-within:text-[#EDEDED]"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="16" y1="16" x2="21" y2="21" />
            </svg>
            <span>Search</span>
          </button>
          {!hasQuery && (
            <kbd className="hidden border border-[#222222] px-1 text-[10px] text-[#444444] sm:inline">
              /
            </kbd>
          )}
        </>
      )}
    </div>
  );
};

export default SearchBar;
