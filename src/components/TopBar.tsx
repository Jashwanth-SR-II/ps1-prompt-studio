"use client";

import { useEffect, useRef, useState } from "react";
import type { ShellId } from "@/types/prompt";
import { SHELLS } from "@/data/shells";
import { PRESETS } from "@/data/presets";

const GITHUB_REPO_URL = "https://github.com/Jashwanth-SR-II/ps1-prompt-studio";

interface TopBarProps {
  shell: ShellId;
  onShellChange: (shell: ShellId) => void;
  onLoadPreset: (presetId: string) => void;
  onImportClick: () => void;
  onShareClick: () => void;
}

function useClickOutside<T extends HTMLElement>(
  onOutside: () => void
): React.RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOutside();
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onOutside]);
  return ref;
}

export function TopBar({
  shell,
  onShellChange,
  onLoadPreset,
  onImportClick,
  onShareClick,
}: TopBarProps) {
  const [shellOpen, setShellOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const shellRef = useClickOutside<HTMLDivElement>(() => setShellOpen(false));
  const presetsRef = useClickOutside<HTMLDivElement>(() =>
    setPresetsOpen(false)
  );
  const mobileRef = useClickOutside<HTMLElement>(() => setMobileOpen(false));

  // Close mobile panel on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [mobileOpen]);

  const currentShell = SHELLS.find((s) => s.id === shell) ?? SHELLS[0];

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      ref={mobileRef}
      className="sticky top-0 z-40 border-b border-hairline bg-card"
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="h-8 w-8 shrink-0"
            role="img"
          >
            <rect width="64" height="64" rx="14" fill="#0a0a0a" />
            <text
              x="26"
              y="45"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
              fontSize="38"
              fontWeight="700"
              fill="#f8f8f8"
              textAnchor="middle"
            >
              $
            </text>
            <rect x="41" y="34" width="9" height="16" rx="1.5" fill="#f8f8f8" />
          </svg>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-display text-[15px] tracking-wider">
              PS1 Prompt Studio
            </span>
            <span className="shrink-0 rounded-full border border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
              v1.0.0
            </span>
          </div>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-controls"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-card text-ink hover:bg-canvas md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
        >
          <span aria-hidden="true" className="flex flex-col gap-1">
            <span
              className={`h-0.5 w-4 bg-current transition ${
                mobileOpen ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-4 bg-current transition ${
                mobileOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-4 bg-current transition ${
                mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>

        {/* Desktop center controls */}
        <div className="hidden min-w-0 flex-1 flex-wrap items-center justify-center gap-2 md:flex">
          <ShellDropdown
            shell={shell}
            currentName={currentShell.name}
            open={shellOpen}
            setOpen={setShellOpen}
            onChange={(id) => {
              onShellChange(id);
              setShellOpen(false);
            }}
            refObj={shellRef}
          />

          <PresetsDropdown
            open={presetsOpen}
            setOpen={setPresetsOpen}
            onPick={(id) => {
              onLoadPreset(id);
              setPresetsOpen(false);
            }}
            refObj={presetsRef}
          />

          <button
            type="button"
            onClick={onImportClick}
            className="rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
          >
            Import
          </button>

          <button
            type="button"
            onClick={onShareClick}
            className="rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
          >
            Share
          </button>
        </div>

        {/* Desktop GitHub CTA */}
        <GitHubStarButton className="hidden shrink-0 md:inline-flex" />
      </div>

      {/* Mobile collapsible panel */}
      {mobileOpen && (
        <div
          id="mobile-controls"
          className="border-t border-hairline bg-card md:hidden"
        >
          <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-3 sm:px-6">
            <ShellDropdown
              shell={shell}
              currentName={currentShell.name}
              open={shellOpen}
              setOpen={setShellOpen}
              onChange={(id) => {
                onShellChange(id);
                setShellOpen(false);
                closeMobile();
              }}
              refObj={shellRef}
              fullWidth
            />

            <PresetsDropdown
              open={presetsOpen}
              setOpen={setPresetsOpen}
              onPick={(id) => {
                onLoadPreset(id);
                setPresetsOpen(false);
                closeMobile();
              }}
              refObj={presetsRef}
              fullWidth
            />

            <button
              type="button"
              onClick={() => {
                onImportClick();
                closeMobile();
              }}
              className="w-full rounded-lg border border-hairline bg-card px-3 py-2 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
            >
              Import
            </button>

            <button
              type="button"
              onClick={() => {
                onShareClick();
                closeMobile();
              }}
              className="w-full rounded-lg border border-hairline bg-card px-3 py-2 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
            >
              Share
            </button>

            <GitHubStarButton className="w-full justify-center" />
          </div>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                      */
/* ------------------------------------------------------------------ */

interface ShellDropdownProps {
  shell: ShellId;
  currentName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onChange: (shell: ShellId) => void;
  refObj: React.RefObject<HTMLDivElement | null>;
  fullWidth?: boolean;
}

function ShellDropdown({
  shell,
  currentName,
  open,
  setOpen,
  onChange,
  refObj,
  fullWidth = false,
}: ShellDropdownProps) {
  return (
    <div ref={refObj} className={`relative ${fullWidth ? "w-full" : ""}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 ${
          fullWidth ? "w-full justify-between" : ""
        }`}
      >
        {currentName}
        <span aria-hidden="true" className="text-ink-muted">
          ▾
        </span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Shell selection"
          className={`absolute left-0 z-50 mt-1 max-h-72 overflow-auto rounded-lg border border-hairline bg-card py-1 shadow-lg ${
            fullWidth ? "w-full" : "w-52"
          }`}
        >
          {SHELLS.map((s) => (
            <li key={s.id} role="option" aria-selected={s.id === shell}>
              <button
                type="button"
                onClick={() => onChange(s.id)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-canvas focus-visible:outline-none focus-visible:bg-canvas ${
                  s.id === shell ? "bg-canvas font-medium" : ""
                }`}
              >
                <span>{s.name}</span>
                <span className="font-mono text-[10px] text-ink-muted">
                  {s.configPath}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface PresetsDropdownProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onPick: (presetId: string) => void;
  refObj: React.RefObject<HTMLDivElement | null>;
  fullWidth?: boolean;
}

function PresetsDropdown({
  open,
  setOpen,
  onPick,
  refObj,
  fullWidth = false,
}: PresetsDropdownProps) {
  return (
    <div ref={refObj} className={`relative ${fullWidth ? "w-full" : ""}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 ${
          fullWidth ? "w-full justify-between" : ""
        }`}
      >
        Presets
        <span aria-hidden="true" className="text-ink-muted">
          ▾
        </span>
      </button>
      {open && (
        <ul
          role="menu"
          aria-label="Prompt presets"
          className={`absolute left-0 z-50 mt-1 overflow-hidden rounded-lg border border-hairline bg-card py-1 shadow-lg ${
            fullWidth ? "w-full" : "w-72"
          }`}
        >
          {PRESETS.map((p) => (
            <li key={p.id} role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => onPick(p.id)}
                className="block w-full px-3 py-2 text-left hover:bg-canvas focus-visible:outline-none focus-visible:bg-canvas"
              >
                <div className="text-sm font-medium text-ink">{p.name}</div>
                <div className="text-xs text-ink-muted">{p.description}</div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GitHubStarButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={GITHUB_REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-sm font-medium text-ink-inverse transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-current"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
      Star on GitHub
    </a>
  );
}