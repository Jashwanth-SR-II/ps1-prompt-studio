"use client";

import { useEffect } from "react";

export interface KeyboardShortcutHandlers {
  onAdd: () => void;
  onDelete: () => void;
  onSelectNext: () => void;
  onOpenColor: () => void;
  onOpenFeatures: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onEscape: () => void;
  enabled?: boolean;
}

function isTypingContext(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts({
  onAdd,
  onDelete,
  onSelectNext,
  onOpenColor,
  onOpenFeatures,
  onMoveLeft,
  onMoveRight,
  onEscape,
  enabled = true,
}: KeyboardShortcutHandlers): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingContext(e.target)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key) {
        case "a":
        case "A":
          e.preventDefault();
          onAdd();
          break;
        case "d":
        case "D":
          e.preventDefault();
          onDelete();
          break;
        case "s":
        case "S":
          e.preventDefault();
          onSelectNext();
          break;
        case "c":
        case "C":
          e.preventDefault();
          onOpenColor();
          break;
        case "f":
        case "F":
          e.preventDefault();
          onOpenFeatures();
          break;
        case "ArrowLeft":
          e.preventDefault();
          onMoveLeft();
          break;
        case "ArrowRight":
          e.preventDefault();
          onMoveRight();
          break;
        case "Escape":
          e.preventDefault();
          onEscape();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    onAdd,
    onDelete,
    onSelectNext,
    onOpenColor,
    onOpenFeatures,
    onMoveLeft,
    onMoveRight,
    onEscape,
    enabled,
  ]);
}