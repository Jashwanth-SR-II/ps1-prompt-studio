"use client";

import { useCallback, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { ElementPalette } from "@/components/ElementPalette";
import { PromptBuilder } from "@/components/PromptBuilder";
import { TerminalSandbox } from "@/components/TerminalSandbox";
import { GeneratedConfig } from "@/components/GeneratedConfig";
import { ImportPromptModal } from "@/components/modals/ImportPromptModal";
import { ElementPickerModal } from "@/components/modals/ElementPickerModal";
import { usePromptState } from "@/hooks/usePromptState";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { buildShareUrl, copyToClipboard } from "@/lib/share";
import type { TokenKind } from "@/types/prompt";

export default function HomePage() {
  const state = usePromptState();
  const [importOpen, setImportOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [featuresRequestTick, setFeaturesRequestTick] = useState(0);
  const [colorRequestTick, setColorRequestTick] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  useKeyboardShortcuts({
    enabled: !importOpen && !pickerOpen,
    onAdd: () => setPickerOpen(true),
    onDelete: () => {
      if (state.selectedId) state.removeToken(state.selectedId);
    },
    onSelectNext: () => {
      if (state.tokens.length === 0) return;
      if (!state.selectedId) {
        state.selectToken(state.tokens[0].id);
        return;
      }
      const idx = state.tokens.findIndex((t) => t.id === state.selectedId);
      const next = state.tokens[(idx + 1) % state.tokens.length];
      if (next) state.selectToken(next.id);
    },
    onOpenColor: () => {
      if (!state.selectedId) {
        if (state.tokens.length === 0) return;
        state.selectToken(state.tokens[0].id);
      }
      setColorRequestTick((t) => t + 1);
    },
    onOpenFeatures: () => {
      if (!state.selectedId) {
        if (state.tokens.length === 0) return;
        state.selectToken(state.tokens[0].id);
      }
      setFeaturesRequestTick((t) => t + 1);
    },
    onMoveLeft: () => {
      if (!state.selectedId) {
        const last = state.tokens[state.tokens.length - 1];
        if (last) state.selectToken(last.id);
        return;
      }
      state.moveToken(state.selectedId, "left");
    },
    onMoveRight: () => {
      if (!state.selectedId) {
        const first = state.tokens[0];
        if (first) state.selectToken(first.id);
        return;
      }
      state.moveToken(state.selectedId, "right");
    },
    onEscape: () => state.selectToken(null),
  });

  const handleShare = useCallback(async () => {
    const url = buildShareUrl({ shell: state.shell, tokens: state.tokens });
    const ok = await copyToClipboard(url);
    showToast(ok ? "Share link copied to clipboard" : "Could not copy link");
  }, [state.shell, state.tokens, showToast]);

  const handleAddElement = useCallback(
    (kind: TokenKind, text?: string) => {
      state.addToken(kind, text);
    },
    [state]
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <TopBar
        shell={state.shell}
        onShellChange={state.setShell}
        onLoadPreset={state.loadPreset}
        onImportClick={() => setImportOpen(true)}
        onShareClick={handleShare}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-3 xl:col-span-3">
            <ElementPalette onAddElement={handleAddElement} />
          </div>

          <div className="lg:col-span-5 xl:col-span-5">
            <PromptBuilder
              tokens={state.tokens}
              selectedId={state.selectedId}
              featuresRequestTick={featuresRequestTick}
              colorRequestTick={colorRequestTick}
              onSelect={state.selectToken}
              onRemove={state.removeToken}
              onMove={state.moveToken}
              onReorder={state.reorderTokens}
              onUpdateStyle={state.updateTokenStyle}
              onUpdateText={state.updateTokenText}
              onAddElement={handleAddElement}
              onClear={state.clear}
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-4">
            <div className="min-h-[300px] flex-1">
              <TerminalSandbox tokens={state.tokens} />
            </div>
            <div className="min-h-[300px] flex-1">
              <GeneratedConfig
                tokens={state.tokens}
                shell={state.shell}
                onShellChange={state.setShell}
              />
            </div>
          </div>
        </div>
      </main>

      <ImportPromptModal
        open={importOpen}
        shell={state.shell}
        onClose={() => setImportOpen(false)}
        onImport={(tokens) => {
          state.setTokensFromImport(tokens);
          setImportOpen(false);
          showToast("Prompt imported");
        }}
      />

      <ElementPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(kind, text) => {
          handleAddElement(kind, text);
          showToast("Element added");
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-ink-inverse shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}