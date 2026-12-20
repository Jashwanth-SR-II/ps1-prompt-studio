"use client";

import { useEffect, useRef } from "react";
import type { TokenStyle } from "@/types/prompt";

interface Swatch {
  label: string;
  hex: string;
  ansi: string;
}

const SWATCHES: Swatch[] = [
  { label: "Default", hex: "", ansi: "39" },
  { label: "Black", hex: "#000000", ansi: "30" },
  { label: "Red", hex: "#cd3131", ansi: "31" },
  { label: "Green", hex: "#0dbc79", ansi: "32" },
  { label: "Yellow", hex: "#e5e510", ansi: "33" },
  { label: "Blue", hex: "#2472c8", ansi: "34" },
  { label: "Magenta", hex: "#bc3fbc", ansi: "35" },
  { label: "Cyan", hex: "#11a8cd", ansi: "36" },
  { label: "White", hex: "#e5e5e5", ansi: "37" },
  { label: "Gray", hex: "#767676", ansi: "90" },
  { label: "Bright Red", hex: "#f14c4c", ansi: "91" },
  { label: "Bright Green", hex: "#23d18b", ansi: "92" },
  { label: "Bright Yellow", hex: "#f5f543", ansi: "93" },
  { label: "Bright Blue", hex: "#3b8eea", ansi: "94" },
  { label: "Bright Magenta", hex: "#d670d6", ansi: "95" },
  { label: "Bright Cyan", hex: "#29b8db", ansi: "96" },
];

interface StylePopoverProps {
  open: boolean;
  style: TokenStyle | undefined;
  onClose: () => void;
  onChange: (style: TokenStyle) => void;
}

export function StylePopover({
  open,
  style,
  onClose,
  onChange,
}: StylePopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const current = style ?? {};

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Text color and style"
      className="absolute z-50 mt-2 w-72 rounded-xl border border-hairline bg-card p-4 shadow-lg"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold">Text Color</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close style popover"
          className="rounded-md px-2 py-1 text-xs text-ink-muted hover:bg-canvas hover:text-ink"
        >
          Esc
        </button>
      </div>

      {/* Swatches */}
      <div className="grid grid-cols-8 gap-1.5">
        {SWATCHES.map((sw) => {
          const isActive =
            sw.hex === "" ? !current.color : current.color === sw.hex;
          return (
            <button
              key={sw.label}
              type="button"
              aria-label={sw.label}
              title={`${sw.label} (ANSI ${sw.ansi})`}
              onClick={() =>
                onChange({
                  color: sw.hex || undefined,
                  colorLabel: sw.hex ? sw.label : undefined,
                })
              }
              className={`h-7 w-7 rounded-md border transition ${
                isActive
                  ? "border-ink ring-2 ring-ink ring-offset-1"
                  : "border-hairline"
              }`}
              style={{
                backgroundColor: sw.hex || "transparent",
                backgroundImage:
                  sw.hex === ""
                    ? "linear-gradient(45deg, #e5e5e5 25%, transparent 25%, transparent 75%, #e5e5e5 75%)"
                    : undefined,
                backgroundSize: sw.hex === "" ? "8px 8px" : undefined,
              }}
            />
          );
        })}
      </div>

      {/* Readout */}
      <div className="mt-3 rounded-lg border border-hairline bg-canvas px-3 py-2 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">Hex</span>
          <span>{current.color ?? "default"}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">ANSI</span>
          <span>
            {current.color
              ? `\\e[${SWATCHES.find((s) => s.hex === current.color)?.ansi ?? "?"}m`
              : "\\e[39m"}
          </span>
        </div>
      </div>

      {/* Bold / Underline */}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          aria-pressed={!!current.bold}
          onClick={() => onChange({ bold: !current.bold })}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
            current.bold
              ? "border-ink bg-ink text-ink-inverse"
              : "border-hairline bg-card text-ink hover:bg-canvas"
          }`}
        >
          <span className="font-bold">B</span> Bold
        </button>
        <button
          type="button"
          aria-pressed={!!current.underline}
          onClick={() => onChange({ underline: !current.underline })}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
            current.underline
              ? "border-ink bg-ink text-ink-inverse"
              : "border-hairline bg-card text-ink hover:bg-canvas"
          }`}
        >
          <span className="underline">U</span> Underline
        </button>
      </div>
    </div>
  );
}
