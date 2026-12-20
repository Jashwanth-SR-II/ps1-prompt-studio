"use client";

import { useMemo, useState } from "react";
import {
  ELEMENT_CATEGORIES,
  PROMPT_ELEMENTS,
} from "@/data/elements";
import type { PromptElement, TokenKind } from "@/types/prompt";

interface ElementPaletteProps {
  onAddElement: (kind: TokenKind, text?: string) => void;
}

export function ElementPalette({ onAddElement }: ElementPaletteProps) {
  const [query, setQuery] = useState("");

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

  const grouped = useMemo(() => {
    const map = new Map<string, PromptElement[]>();
    for (const cat of ELEMENT_CATEGORIES) map.set(cat, []);
    for (const el of filtered) {
      const list = map.get(el.category) ?? [];
      list.push(el);
      map.set(el.category, list);
    }
    return map;
  }, [filtered]);

  return (
    <section
      aria-label="Element palette"
      className="flex h-full flex-col rounded-xl border border-hairline bg-card"
    >
      <header className="border-b border-hairline px-4 py-3">
        <h2 className="font-display text-sm font-semibold">Element Palette</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Click, drag, or press{" "}
          <kbd className="rounded border border-hairline bg-canvas px-1 font-mono text-[10px]">
            a
          </kbd>{" "}
          to add.
        </p>
      </header>

      <div className="border-b border-hairline p-3">
        <label htmlFor="palette-search" className="sr-only">
          Search elements
        </label>
        <input
          id="palette-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search elements…"
          className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-muted">
            No elements match “{query}”.
          </p>
        ) : (
          <div className="space-y-4">
            {ELEMENT_CATEGORIES.map((cat) => {
              const items = grouped.get(cat) ?? [];
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <h3 className="mb-1.5 px-1 font-display text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    {cat}
                  </h3>
                  <ul className="space-y-1">
                    {items.map((el) => (
                      <li key={el.kind}>
                        <button
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              "application/x-prompt-element",
                              el.kind
                            );
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => onAddElement(el.kind)}
                          className="group flex w-full items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 text-left transition hover:border-hairline hover:bg-canvas active:bg-hairline focus-visible:border-ink focus-visible:outline-none"
                          title={el.description}
                        >
                          <span className="flex h-7 min-w-7 items-center justify-center rounded-md border border-hairline bg-canvas px-1.5 font-mono text-xs text-ink">
                            {el.symbol}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-ink">
                              {el.label}
                            </span>
                            <span className="block truncate text-[11px] text-ink-muted">
                              {el.description}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-ink-muted opacity-0 transition group-hover:opacity-100"
                          >
                            +
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}