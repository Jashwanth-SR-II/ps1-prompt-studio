"use client";

import { useMemo, useState } from "react";
import type { PromptToken, ShellId } from "@/types/prompt";
import { SHELLS, SHELL_BY_ID } from "@/data/shells";
import { compilePrompt } from "@/lib/compilers";
import { copyToClipboard } from "@/lib/share";

interface GeneratedConfigProps {
  tokens: PromptToken[];
  shell: ShellId;
  onShellChange: (shell: ShellId) => void;
}

export function GeneratedConfig({
  tokens,
  shell,
  onShellChange,
}: GeneratedConfigProps) {
  const [copied, setCopied] = useState(false);

  const config = useMemo(
    () => compilePrompt(tokens, shell),
    [tokens, shell]
  );

  const meta = SHELL_BY_ID[shell];

  const handleCopy = async () => {
    const ok = await copyToClipboard(config);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      aria-label="Generated config"
      className="flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-card"
    >
      <header className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
        <h2 className="font-display text-sm font-semibold">Generated Config</h2>
        <span className="font-mono text-[10px] text-ink-muted">
          {meta.configPath}
        </span>
      </header>

      <div
        role="tablist"
        aria-label="Shell config tabs"
        className="thin-scroll flex gap-1 overflow-x-auto border-b border-hairline px-2 py-1.5"
      >
        {SHELLS.map((s) => {
          const active = s.id === shell;
          return (
            <button
              key={s.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onShellChange(s.id)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 ${
                active
                  ? "bg-ink text-ink-inverse"
                  : "text-ink-muted hover:bg-canvas hover:text-ink"
              }`}
            >
              {s.shortName}
            </button>
          );
        })}
      </div>

      <div className="thin-scroll flex-1 overflow-auto bg-[#0a0a0a] p-3">
        <pre className="font-mono text-[11px] leading-relaxed text-[#e5e5e5]">
          <code>{config}</code>
        </pre>
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-hairline px-3 py-2">
        <p className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">
          Append to{" "}
          <code className="font-mono text-ink">{meta.configPath}</code>, then
          restart your shell.
        </p>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={
            copied ? "Config copied to clipboard" : "Copy config to clipboard"
          }
          className="shrink-0 rounded-lg border border-hairline bg-card px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </footer>
    </section>
  );
}