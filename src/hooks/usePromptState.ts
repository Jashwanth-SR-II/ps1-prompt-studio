"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  PromptToken,
  ShellId,
  TokenKind,
  TokenStyle,
} from "@/types/prompt";
import { DEFAULT_SHELL } from "@/data/shells";
import { PRESET_BY_ID } from "@/data/presets";
import {
  readShareStateFromUrl,
  type ShareState,
} from "@/lib/share";

export interface UsePromptState {
  /* State */
  tokens: PromptToken[];
  selectedId: string | null;
  shell: ShellId;
  selectedToken: PromptToken | null;
  selectedIndex: number;

  /* Shell */
  setShell: (shell: ShellId) => void;

  /* Token actions */
  addToken: (kind: TokenKind, text?: string) => void;
  removeToken: (id: string) => void;
  moveToken: (id: string, direction: "left" | "right") => void;
  reorderTokens: (fromIndex: number, toIndex: number) => void;
  updateTokenStyle: (id: string, style: TokenStyle) => void;
  updateTokenText: (id: string, text: string) => void;
  selectToken: (id: string | null) => void;

  /* Presets & bulk */
  loadPreset: (presetId: string) => void;
  loadShareState: (state: ShareState) => void;
  clear: () => void;
  setTokensFromImport: (tokens: PromptToken[]) => void;
}

export function usePromptState(): UsePromptState {
  const [tokens, setTokens] = useState<PromptToken[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shell, setShell] = useState<ShellId>(DEFAULT_SHELL);
  const hydratedRef = useRef(false);

  /* Hydrate from URL share hash once on mount (client only). */
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const shared = readShareStateFromUrl();
    if (shared) {
      setShell(shared.shell);
      setTokens(shared.tokens);
    }
  }, []);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return tokens.findIndex((t) => t.id === selectedId);
  }, [tokens, selectedId]);

  const selectedToken = useMemo(() => {
    if (selectedIndex < 0) return null;
    return tokens[selectedIndex];
  }, [tokens, selectedIndex]);

  const addToken = useCallback((kind: TokenKind, text?: string) => {
    const newToken: PromptToken = {
      id: crypto.randomUUID(),
      kind,
      text: kind === "literal" ? text ?? "text" : text,
    };
    setTokens((prev) => [...prev, newToken]);
    setSelectedId(newToken.id);
  }, []);

  const removeToken = useCallback(
    (id: string) => {
      setTokens((prev) => prev.filter((t) => t.id !== id));
      setSelectedId((prev) => (prev === id ? null : prev));
    },
    []
  );

  const moveToken = useCallback(
    (id: string, direction: "left" | "right") => {
      setTokens((prev) => {
        const idx = prev.findIndex((t) => t.id === id);
        if (idx < 0) return prev;
        const target = direction === "left" ? idx - 1 : idx + 1;
        if (target < 0 || target >= prev.length) return prev;
        const next = [...prev];
        [next[idx], next[target]] = [next[target], next[idx]];
        return next;
      });
    },
    []
  );

  const reorderTokens = useCallback((fromIndex: number, toIndex: number) => {
    setTokens((prev) => {
      if (
        fromIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex < 0 ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const updateTokenStyle = useCallback((id: string, style: TokenStyle) => {
    setTokens((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              style: {
                ...t.style,
                ...style,
              },
            }
          : t
      )
    );
  }, []);

  const updateTokenText = useCallback((id: string, text: string) => {
    setTokens((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text } : t))
    );
  }, []);

  const selectToken = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const loadPreset = useCallback((presetId: string) => {
    const preset = PRESET_BY_ID[presetId];
    if (!preset) return;
    setTokens(preset.build());
    setSelectedId(null);
  }, []);

  const loadShareState = useCallback((state: ShareState) => {
    setShell(state.shell);
    setTokens(state.tokens);
    setSelectedId(null);
  }, []);

  const clear = useCallback(() => {
    setTokens([]);
    setSelectedId(null);
  }, []);

  const setTokensFromImport = useCallback((newTokens: PromptToken[]) => {
    setTokens(newTokens);
    setSelectedId(null);
  }, []);

  return {
    tokens,
    selectedId,
    shell,
    selectedToken,
    selectedIndex,
    setShell,
    addToken,
    removeToken,
    moveToken,
    reorderTokens,
    updateTokenStyle,
    updateTokenText,
    selectToken,
    loadPreset,
    loadShareState,
    clear,
    setTokensFromImport,
  };
}
