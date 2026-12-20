"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PromptToken, ShellId } from "@/types/prompt";
import { parsePromptString } from "@/lib/parser";
import { ELEMENT_BY_KIND } from "@/data/elements";

interface ImportPromptModalProps {
  open: boolean;
  shell?: ShellId;
  onClose: () => void;
  onImport: (tokens: PromptToken[]) => void;
}

export function ImportPromptModal({
  open,
  shell,
  onClose,
  onImport,
}: ImportPromptModalProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setValue("");
      window.setTimeout(() => textareaRef.current?.focus(), 0);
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

  const parsed = useMemo(() => {
    if (!value.trim()) return [];
    return parsePromptString(value, shell);
  }, [value, shell]);

  if (!open) return null;

  const handleImport = () => {
    if (parsed.length === 0) return;
    onImport(parsed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-hairline bg-card p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2
              id="import-modal-title"
              className="font-display text-lg font-semibold"
            >
              Import Prompt
            </h2>
            <p id="import-modal-help" className="mt-1 text-xs text-ink-muted">
              Paste an existing PS1 / prompt string. Bash, Zsh, Fish,
              PowerShell, and Nushell escapes are recognized — including ANSI
              color codes and Zsh <code className="font-mono">%F&#123;…&#125;</code> colors.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="rounded-md px-2 py-1 text-sm text-ink-muted hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
          >
            ✕
          </button>
        </div>

        <label htmlFor="import-textarea" className="sr-only">
          Prompt string
        </label>
        <textarea
          id="import-textarea"
          ref={textareaRef}
          aria-describedby="import-modal-help"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={5}
          spellCheck={false}
          placeholder="\[\e[32m\]\u@\h\[\e[0m\]:\[\e[34m\]\w\[\e[0m\]\$ "
          className="w-full resize-none rounded-lg border border-hairline bg-canvas px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />

        {/* Parse preview */}
        <div className="mt-3 rounded-lg border border-hairline bg-canvas px-3 py-2">
          <p className="text-[11px] text-ink-muted">
            {value.trim()
              ? `Detected ${parsed.length} token${
                  parsed.length === 1 ? "" : "s"
                }:`
              : "Preview will appear here as you type."}
          </p>
          {parsed.length > 0 && (
            <div className="mt-1.5 flex max-h-32 flex-wrap gap-1 overflow-y-auto">
              {parsed.map((t) => {
                const hasColor = !!t.style?.color;
                const label =
                  t.kind === "literal"
                    ? t.text || "text"
                    : ELEMENT_BY_KIND[t.kind]?.label ?? t.kind;
                return (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-1 rounded-full border border-hairline bg-card px-2 py-0.5 font-mono text-[11px]"
                    title={
                      hasColor
                        ? `${label} · ${t.style?.colorLabel ?? t.style?.color}`
                        : label
                    }
                  >
                    {hasColor && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full border border-hairline"
                        style={{ backgroundColor: t.style?.color }}
                      />
                    )}
                    {label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={parsed.length === 0}
            className="rounded-lg bg-ink px-3 py-1.5 text-sm font-medium text-ink-inverse hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
          >
            Import {parsed.length > 0 ? `(${parsed.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}