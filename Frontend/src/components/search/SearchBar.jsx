import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { getApiUrl } from "../../config/api";
import AuthorAvatar from "../ui/AuthorAvatar";
import { Search, X, Lock } from "lucide-react";

const SearchBar = ({ value, onChange, className = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const wrapperRef = useRef(null);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const restoreFocusRef = useRef(false);
  const hasQuery = value.length > 0;
  const trimmedQuery = value.trim();
  const showDropdown = isExpanded && isFocused && trimmedQuery.length > 0;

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
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches("input, textarea, select") || target.isContentEditable)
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
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    if (!trimmedQuery) {
      const resetTimer = setTimeout(() => {
        setResults([]);
        setSearching(false);
        setSearchError("");
      }, 0);

      return () => {
        clearTimeout(resetTimer);
        controller.abort();
      };
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError("");

      try {
        const { data } = await axios.get(
          getApiUrl(`/api/profiles/search?q=${encodeURIComponent(trimmedQuery)}&limit=6`),
          { signal: controller.signal }
        );
        setResults(Array.isArray(data?.users) ? data.users : []);
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setSearchError("Couldn't search creators.");
        setResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  useEffect(() => {
    if (!showDropdown) return;

    const handleClickOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      onChange("");
      setResults([]);
      setIsFocused(false);
      restoreFocusRef.current = true;
      setIsExpanded(false);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative ${isExpanded || hasQuery ? "w-full md:w-64" : "w-full md:w-44"} ${className}`}
    >
      <div className="group flex h-8 w-full items-center gap-2 border border-line bg-bg px-2.5 transition-all duration-200 focus-within:border-line-strong">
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
              onFocus={() => setIsFocused(true)}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                setIsFocused(false);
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

      {showDropdown && (
        <div
          onMouseDown={(event) => event.preventDefault()}
          role="listbox"
          aria-label="Creator search results"
          className="absolute top-full right-0 left-0 z-50 -mt-px border border-line-strong border-t-line bg-bg shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-line-subtle px-2.5 py-1.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-subtle">
              Creators
            </span>
            {!searching && !searchError && (
              <span className="font-mono text-[9px] text-faint">{results.length}</span>
            )}
          </div>

          {searching && (
            <p className="px-2.5 py-3 font-mono text-[10px] uppercase tracking-wider text-subtle">
              Searching…
            </p>
          )}

          {!searching && searchError && (
            <p className="px-2.5 py-3 font-mono text-[10px] text-danger">{searchError}</p>
          )}

          {!searching && !searchError && results.length === 0 && (
            <p className="px-2.5 py-3 font-mono text-[10px] text-subtle">
              No creators found.
            </p>
          )}

          {!searching && !searchError && results.length > 0 && (
            <div className="divide-y divide-line-subtle">
              {results.map((user) => (
                <Link
                  key={user.username}
                  to={`/${encodeURIComponent(user.username)}`}
                  onClick={() => {
                    setIsFocused(false);
                    setIsExpanded(false);
                  }}
                  className="flex items-center gap-2.5 border-l-2 border-l-transparent px-2.5 py-2 no-underline transition-colors duration-150 hover:border-l-ink hover:bg-surface"
                >
                  <AuthorAvatar
                    author={user}
                    name={user.nickname || user.username}
                    className="h-6 w-6 text-[9px]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium leading-tight text-ink">
                      {user.nickname || user.username}
                    </p>
                    <p className="truncate font-mono text-[10px] leading-tight text-subtle">
                      {user.username}
                    </p>
                  </div>
                  {user.isPrivate && (
                    <Lock
                      size={12}
                      className="shrink-0 text-subtle"
                      aria-label="Private account"
                    />
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
