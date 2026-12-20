"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PromptToken, TokenKind, TokenStyle } from "@/types/prompt";
import { ELEMENT_BY_KIND } from "@/data/elements";
import { StylePopover } from "./StylePopover";

interface PromptBuilderProps {
  tokens: PromptToken[];
  selectedId: string | null;
  featuresRequestTick?: number;
  colorRequestTick?: number;
  onSelect: (id: string | null) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: "left" | "right") => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onUpdateStyle: (id: string, style: TokenStyle) => void;
  onUpdateText: (id: string, text: string) => void;
  onAddElement: (kind: TokenKind, text?: string) => void;
  onClear: () => void;
}

function tokenLabel(token: PromptToken): string {
  if (token.kind === "literal") {
    return token.text && token.text.length > 0 ? token.text : "text";
  }
  return ELEMENT_BY_KIND[token.kind]?.symbol ?? token.kind;
}

interface PopoverPosition {
  top: number;
  left: number;
  placement: "below" | "above";
}

const POPOVER_WIDTH = 320;
const POPOVER_EST_HEIGHT = 220;
const VIEWPORT_MARGIN = 8;

export function PromptBuilder({
  tokens,
  selectedId,
  featuresRequestTick = 0,
  colorRequestTick = 0,
  onSelect,
  onRemove,
  onMove,
  onReorder,
  onUpdateStyle,
  onUpdateText,
  onAddElement,
  onClear,
}: PromptBuilderProps) {
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isPaletteDragOver, setIsPaletteDragOver] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<PopoverPosition | null>(null);

  const dragFromIndex = useRef<number | null>(null);
  const lastFeaturesTick = useRef(0);
  const lastColorTick = useRef(0);
  const anchorRef = useRef<HTMLElement | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedToken = tokens.find((t) => t.id === selectedId) ?? null;
  const selectedIndex = tokens.findIndex((t) => t.id === selectedId);

  /* Compute popover position from the anchor element's rect */
  const computePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) {
      setPos(null);
      return;
    }
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Prefer below; flip above if not enough room
    const spaceBelow = vh - rect.bottom;
    const placement: "below" | "above" =
      spaceBelow < POPOVER_EST_HEIGHT + VIEWPORT_MARGIN &&
      rect.top > POPOVER_EST_HEIGHT + VIEWPORT_MARGIN
        ? "above"
        : "below";

    let left = rect.left;
    // Clamp horizontally so the popover stays on screen
    if (left + POPOVER_WIDTH > vw - VIEWPORT_MARGIN) {
      left = vw - POPOVER_WIDTH - VIEWPORT_MARGIN;
    }
    if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN;

    const top =
      placement === "below"
        ? rect.bottom + 8
        : rect.top - POPOVER_EST_HEIGHT - 8;

    setPos({ top, left, placement });
  }, []);

  /* Recompute on open + scroll + resize */
  useLayoutEffect(() => {
    if (!featuresOpen) return;
    computePosition();
    window.addEventListener("scroll", computePosition, true);
    window.addEventListener("resize", computePosition);
    return () => {
      window.removeEventListener("scroll", computePosition, true);
      window.removeEventListener("resize", computePosition);
    };
  }, [featuresOpen, computePosition]);

  /* `f` key -> open features popover */
  useEffect(() => {
    if (
      featuresRequestTick > lastFeaturesTick.current &&
      selectedToken &&
      !featuresOpen
    ) {
      setFeaturesOpen(true);
    }
    lastFeaturesTick.current = featuresRequestTick;
  }, [featuresRequestTick, selectedToken, featuresOpen]);

  /* `c` key -> open features AND color swatches */
  useEffect(() => {
    if (colorRequestTick > lastColorTick.current && selectedToken) {
      setFeaturesOpen(true);
      window.setTimeout(() => setStyleOpen(true), 0);
    }
    lastColorTick.current = colorRequestTick;
  }, [colorRequestTick, selectedToken]);

  /* Close popovers when selection changes */
  useEffect(() => {
    setFeaturesOpen(false);
    setStyleOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  /* Close on outside click / Esc */
  useEffect(() => {
    if (!featuresOpen) return;
    const handleClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(t) &&
        anchorRef.current &&
        !anchorRef.current.contains(t)
      ) {
        setFeaturesOpen(false);
        setStyleOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFeaturesOpen(false);
        setStyleOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [featuresOpen]);

  /* Drag-and-drop */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("application/x-prompt-element")) {
      e.dataTransfer.dropEffect = "copy";
      setIsPaletteDragOver(true);
    } else if (dragFromIndex.current !== null) {
      e.dataTransfer.dropEffect = "move";
    }
  };
  const handleDragLeave = () => {
    setIsPaletteDragOver(false);
    setDragOverIndex(null);
  };
  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    setIsPaletteDragOver(false);
    setDragOverIndex(null);
    const elementKind = e.dataTransfer.getData(
      "application/x-prompt-element"
    ) as TokenKind;
    if (elementKind) {
      onAddElement(elementKind);
      return;
    }
    if (dragFromIndex.current !== null) {
      const from = dragFromIndex.current;
      dragFromIndex.current = null;
      if (from !== dropIndex) onReorder(from, dropIndex);
    }
  };
  const handleStripDrop = (e: React.DragEvent) => {
    handleDrop(e, tokens.length);
  };

  const closePopover = () => {
    setFeaturesOpen(false);
    setStyleOpen(false);
  };

  return (
    <section
      aria-label="Prompt builder"
      className="flex h-full flex-col rounded-xl border border-hairline bg-card"
    >
      <header className="flex items-center justify-between border-b border-hairline px-4 py-3">
        <div>
          <h2 className="font-display text-sm font-semibold">Prompt Builder</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {tokens.length === 0
              ? "Add elements from the palette to begin."
              : `${tokens.length} token${tokens.length === 1 ? "" : "s"}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={tokens.length === 0}
          className="rounded-lg border border-hairline bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
        >
          Clear
        </button>
      </header>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleStripDrop}
        className={`thin-scroll relative flex-1 overflow-y-auto p-4 transition ${
          isPaletteDragOver ? "bg-canvas ring-2 ring-inset ring-ink" : ""
        }`}
      >
        {tokens.length === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center rounded-lg border border-dashed border-hairline text-center">
            <p className="text-sm text-ink-muted">
              Drag an element here, or click one in the palette.
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Press{" "}
              <kbd className="rounded border border-hairline bg-card px-1 font-mono text-[10px]">
                a
              </kbd>{" "}
              to open the element picker.
            </p>
          </div>
        ) : (
          <>
            <SideArrow
              side="left"
              disabled={!selectedToken || selectedIndex <= 0}
              onClick={() => {
                if (selectedToken) onMove(selectedToken.id, "left");
              }}
            />
            <SideArrow
              side="right"
              disabled={
                !selectedToken || selectedIndex >= tokens.length - 1
              }
              onClick={() => {
                if (selectedToken) onMove(selectedToken.id, "right");
              }}
            />

            <div className="flex flex-wrap items-center gap-1.5 px-7">
              {tokens.map((token, index) => {
                const isSelected = token.id === selectedId;
                const isDragOver = dragOverIndex === index;
                const label = tokenLabel(token);
                return (
                  <div key={token.id} className="relative">
                    {isDragOver && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-1 top-0 h-full w-0.5 bg-ink"
                      />
                    )}
                    <div
                      className={`inline-flex items-center gap-1.5 rounded-full border font-mono text-xs transition ${
                        isSelected
                          ? "border-ink bg-ink text-ink-inverse"
                          : "border-hairline bg-canvas text-ink hover:border-ink"
                      }`}
                    >
                      <button
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          dragFromIndex.current = index;
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", token.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverIndex(index);
                        }}
                        onDragEnd={() => {
                          dragFromIndex.current = null;
                          setDragOverIndex(null);
                        }}
                        ref={(el) => {
                          if (isSelected && el) {
                            anchorRef.current = el;
                          }
                        }}
                        onClick={() => {
                          if (isSelected) {
                            setFeaturesOpen((v) => !v);
                          } else {
                            onSelect(token.id);
                            setFeaturesOpen(false);
                            setStyleOpen(false);
                          }
                        }}
                        aria-pressed={isSelected}
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1"
                      >
                        {token.style?.color && (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full border border-current"
                            style={{ backgroundColor: token.style.color }}
                          />
                        )}
                        {token.style?.bold && (
                          <span className="font-bold" aria-hidden="true">
                            B
                          </span>
                        )}
                        <span
                          className={
                            token.style?.underline ? "underline" : undefined
                          }
                        >
                          {label}
                        </span>
                      </button>
                      {isSelected && (
                        <button
                          type="button"
                          aria-label={`Remove ${label}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemove(token.id);
                            closePopover();
                          }}
                          className="mr-1 rounded-full px-1 text-ink-inverse hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-inverse"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(tokens.length);
                }}
                onDrop={(e) => handleDrop(e, tokens.length)}
                className="h-7 w-6"
                aria-hidden="true"
              />
            </div>
          </>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-hairline px-4 py-2 text-[11px] text-ink-muted">
        <ShortcutKey k="A" label="Add" />
        <ShortcutKey k="S" label="Select" />
        <ShortcutKey k="F" label="Features" />
        <ShortcutKey k="C" label="Color" />
        <ShortcutKey k="←" label="Move Left" />
        <ShortcutKey k="→" label="Move Right" />
        <ShortcutKey k="D" label="Delete" />
        <ShortcutKey k="Esc" label="Deselect" />
      </footer>

      {/* Features popover rendered at document level so it floats above the page */}
      {mounted &&
        featuresOpen &&
        selectedToken &&
        pos &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Token features"
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: POPOVER_WIDTH,
            }}
            className="z-[60] rounded-xl border border-hairline bg-card p-3 shadow-xl"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-xs font-semibold">
                {tokenLabel(selectedToken)} — Features
              </span>
              <button
                type="button"
                onClick={closePopover}
                aria-label="Close features"
                className="rounded-md px-2 py-0.5 text-xs text-ink-muted hover:bg-canvas hover:text-ink"
              >
                Esc
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onMove(selectedToken.id, "left")}
                disabled={selectedIndex <= 0}
                className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-canvas disabled:opacity-40"
              >
                ‹ Move Left
              </button>
              <button
                type="button"
                onClick={() => onMove(selectedToken.id, "right")}
                disabled={selectedIndex >= tokens.length - 1}
                className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-canvas disabled:opacity-40"
              >
                Move Right ›
              </button>
              <button
                type="button"
                onClick={() => {
                  onRemove(selectedToken.id);
                  closePopover();
                }}
                className="rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-canvas"
              >
                Delete
              </button>
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={styleOpen}
                  onClick={() => setStyleOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-lg border border-hairline bg-card px-2.5 py-1.5 text-xs font-medium hover:bg-canvas"
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full border border-hairline"
                    style={{
                      backgroundColor:
                        selectedToken.style?.color ?? "transparent",
                    }}
                  />
                  Color
                </button>
                <StylePopover
                  open={styleOpen}
                  style={selectedToken.style}
                  onClose={() => setStyleOpen(false)}
                  onChange={(style) =>
                    onUpdateStyle(selectedToken.id, style)
                  }
                />
              </div>
            </div>

            {selectedToken.kind === "literal" && (
              <div className="mt-2">
                <label
                  htmlFor={`literal-text-${selectedToken.id}`}
                  className="mb-1 block text-[11px] font-medium text-ink-muted"
                >
                  Custom text
                </label>
                <input
                  id={`literal-text-${selectedToken.id}`}
                  type="text"
                  value={selectedToken.text ?? ""}
                  onChange={(e) =>
                    onUpdateText(selectedToken.id, e.target.value)
                  }
                  placeholder="Enter literal text…"
                  className="w-full rounded-lg border border-hairline bg-canvas px-2.5 py-1.5 font-mono text-sm focus:border-ink focus:outline-none"
                />
              </div>
            )}
          </div>,
          document.body
        )}
    </section>
  );
}

function SideArrow({
  side,
  disabled,
  onClick,
}: {
  side: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  const isLeft = side === "left";
  return (
    <button
      type="button"
      aria-label={
        isLeft ? "Move selected token left" : "Move selected token right"
      }
      title={isLeft ? "Move selected token left" : "Move selected token right"}
      disabled={disabled}
      onClick={onClick}
      className={`absolute top-1/2 z-10 flex h-9 w-7 -translate-y-1/2 items-center justify-center rounded-lg border border-hairline bg-card text-ink shadow-sm transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 ${
        isLeft ? "left-1" : "right-1"
      }`}
    >
      <span aria-hidden="true" className="text-sm leading-none">
        {isLeft ? "‹" : "›"}
      </span>
    </button>
  );
}

function ShortcutKey({ k, label }: { k: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <kbd className="rounded border border-hairline bg-canvas px-1 font-mono text-[10px] text-ink">
        {k}
      </kbd>
      {label}
    </span>
  );
}