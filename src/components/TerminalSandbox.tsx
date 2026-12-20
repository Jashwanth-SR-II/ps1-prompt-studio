"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PromptToken } from "@/types/prompt";
import type { TerminalLine, TerminalState } from "@/types/terminal";
import {
  createDefaultTerminalState,
  renderPrompt,
  runTerminalCommand,
} from "@/lib/sandboxEngine";

interface TerminalSandboxProps {
  tokens: PromptToken[];
}

let lineCounter = 0;
function nextId(): string {
  lineCounter += 1;
  return `line-${lineCounter}`;
}

export function TerminalSandbox({ tokens }: TerminalSandboxProps) {
  const [state, setState] = useState<TerminalState>(() =>
    createDefaultTerminalState()
  );
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const prompt = useMemo(
    () => renderPrompt(tokens, state, now),
    [tokens, state, now]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input;
    setInput("");

    // Preserve prompt styling in the echoed input line
    const echoedSegments = [
      ...prompt.segments,
      { text: cmd },
    ];

    setLines((prev) => [
      ...prev,
      {
        id: nextId(),
        kind: "input",
        text: `${prompt.text}${cmd}`,
        segments: echoedSegments,
      },
    ]);

    const result = runTerminalCommand(cmd, state);
    if (result.clear) {
      setLines([]);
      if (result.nextState) {
        setState((prev) => ({ ...prev, ...result.nextState }));
      }
      return;
    }
    if (result.output.length > 0) {
      setLines((prev) => [
        ...prev,
        ...result.output.map((text) => ({
          id: nextId(),
          kind: "output" as const,
          text,
        })),
      ]);
    }
    if (result.nextState) {
      setState((prev) => ({ ...prev, ...result.nextState }));
    }
  };

  return (
    <section
      aria-label="Live terminal sandbox"
      className="flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-card"
    >
      <header className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-hairline bg-ink-muted"
          />
          <h2 className="font-display text-sm font-medium tracking-tight">
            Live Terminal Sandbox
          </h2>
        </div>
        <span className="font-mono text-[10px] text-ink-muted">
          {state.git.branch}
          {state.git.dirty ? "*" : ""}
        </span>
      </header>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className="thin-scroll flex-1 overflow-y-auto bg-[#0a0a0a] p-3 font-mono text-xs leading-relaxed text-[#e5e5e5]"
        style={{ minHeight: 180 }}
        onClick={() => inputRef.current?.focus()}
      >
        {lines.length === 0 && (
          <p className="text-[#737373]">
            Type <span className="text-[#e5e5e5]">help</span> and press Enter.
            Try: ls, cd .., git status, false, clear.
          </p>
        )}

        {lines.map((line) => {
          if (line.kind === "input" && line.segments) {
            return (
              <div
                key={line.id}
                className="text-[#e5e5e5]"
                style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
              >
                {line.segments.map((seg, i) => (
                  <span
                    key={i}
                    style={{
                      color: seg.color,
                      fontWeight: seg.bold ? 700 : undefined,
                      textDecoration: seg.underline ? "underline" : undefined,
                    }}
                  >
                    {seg.text}
                  </span>
                ))}
              </div>
            );
          }
          return (
            <div
              key={line.id}
              className={
                line.kind === "error"
                  ? "text-[#f14c4c]"
                  : line.kind === "input"
                    ? "text-[#e5e5e5]"
                    : "text-[#b3b3b3]"
              }
              style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {line.text}
            </div>
          );
        })}

        <form onSubmit={handleSubmit} className="mt-0.5 flex items-center">
          <span className="whitespace-pre">
            {prompt.segments.map((seg, i) => (
              <span
                key={i}
                style={{
                  color: seg.color,
                  fontWeight: seg.bold ? 700 : undefined,
                  textDecoration: seg.underline ? "underline" : undefined,
                }}
              >
                {seg.text}
              </span>
            ))}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal command input"
            className="ml-1 flex-1 border-none bg-transparent font-mono text-xs text-[#e5e5e5] caret-[#e5e5e5] outline-none"
          />
        </form>
      </div>
    </section>
  );
}