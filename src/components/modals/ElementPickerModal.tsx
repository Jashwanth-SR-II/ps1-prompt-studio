"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ELEMENT_CATEGORIES,
  PROMPT_ELEMENTS,
} from "@/data/elements";
import type { PromptElement, TokenKind } from "@/types/prompt";

interface ElementPickerModalProps {
  open: boolean;
  onClose: () => void;
  onPick: (kind: TokenKind, text?: string) => void;
}

export function ElementPickerModal({
  open,
  onClose,
  onPick,
}: ElementPickerModalProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PROMPT_ELEMENTS;
    return PROMPT_ELEMENTS.filter(
      (el) =>
        el.label.toLowerCase().includes(q) ||
        el.symbol.toLowerCase().includes(q) ||
        el.description.toLowerCase().includes(q) ||
        el.category.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep the active row in view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const active = listRef.current.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`
    );
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  if (!open) return null;

  const grouped = new Map<string, PromptElement[]>();
  for (const cat of ELEMENT_CATEGORIES) grouped.set(cat, []);
  for (const el of filtered) {
    const list = grouped.get(el.category) ?? [];
    list.push(el);
    grouped.set(el.category, list);
  }

  // Build a flat list for keyboard navigation
  const flat: PromptElement[] = [];
  for (const cat of ELEMENT_CATEGORIES) {
    for (const el of grouped.get(cat) ?? []) flat.push(el);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = flat[activeIndex];
      if (chosen) {
        onPick(chosen.kind);
        onClose();
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="element-picker-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[10vh]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[70vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-hairline bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-hairline p-3">
          <h2
            id="element-picker-title"
            className="mb-2 font-display text-sm font-semibold"
          >
            Add Element
          </h2>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search elements… (↑↓ to navigate, Enter to add)"
            aria-label="Search prompt elements"
            className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </div>

        <div ref={listRef} className="thin-scroll flex-1 overflow-y-auto p-2">
          {flat.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-muted">
              No elements match “{query}”.
            </p>
          ) : (
            ELEMENT_CATEGORIES.map((cat) => {
              const items = grouped.get(cat) ?? [];
              if (items.length === 0) return null;
              return (
                <div key={cat} className="mb-2">
                  <h3 className="px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                    {cat}
                  </h3>
                  <ul>
                    {items.map((el) => {
                      const idx = flat.indexOf(el);
                      const active = idx === activeIndex;
                      return (
                        <li key={el.kind}>
                          <button
                            type="button"
                            data-index={idx}
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => {
                              onPick(el.kind);
                              onClose();
                            }}
                            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition ${
                              active ? "bg-ink text-ink-inverse" : "hover:bg-canvas"
                            }`}
                          >
                            <span
                              className={`flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 font-mono text-xs ${
                                active
                                  ? "border-ink-inverse/40 bg-ink text-ink-inverse"
                                  : "border-hairline bg-canvas text-ink"
                              }`}
                            >
                              {el.symbol}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {el.label}
                              </span>
                              <span
                                className={`block truncate text-[11px] ${
                                  active ? "text-ink-inverse/70" : "text-ink-muted"
                                }`}
                              >
                                {el.description}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
