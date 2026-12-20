import type { PromptToken, ShellId } from "@/types/prompt";
import { DEFAULT_SHELL, SHELL_BY_ID } from "@/data/shells";

export interface ShareState {
  shell: ShellId;
  tokens: PromptToken[];
}

/** Compact token shape for serialization (drops ids, they're regenerated). */
interface ShareToken {
  k: string; // kind
  t?: string; // text
  s?: {
    c?: string; // color
    cl?: string; // color label
    b?: boolean; // bold
    u?: boolean; // underline
  };
}

interface SharePayload {
  v: 1;
  sh: string;
  tk: ShareToken[];
}

function encodeBase64Url(str: string): string {
  if (typeof window === "undefined") return "";
  const b64 = btoa(unescape(encodeURIComponent(str)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(str: string): string {
  if (typeof window === "undefined") return "";
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  return decodeURIComponent(escape(atob(padded + pad)));
}

export function serializeShareState(state: ShareState): string {
  const payload: SharePayload = {
    v: 1,
    sh: state.shell,
    tk: state.tokens.map((t) => {
      const st: ShareToken = { k: t.kind };
      if (t.text) st.t = t.text;
      if (t.style) {
        const s: ShareToken["s"] = {};
        if (t.style.color) s.c = t.style.color;
        if (t.style.colorLabel) s.cl = t.style.colorLabel;
        if (t.style.bold) s.b = true;
        if (t.style.underline) s.u = true;
        if (Object.keys(s).length > 0) st.s = s;
      }
      return st;
    }),
  };
  return encodeBase64Url(JSON.stringify(payload));
}

export function deserializeShareState(encoded: string): ShareState | null {
  try {
    const json = decodeBase64Url(encoded);
    const payload = JSON.parse(json) as SharePayload;
    if (payload.v !== 1 || !Array.isArray(payload.tk)) return null;
    const shell: ShellId =
      payload.sh in SHELL_BY_ID ? (payload.sh as ShellId) : DEFAULT_SHELL;
    const tokens: PromptToken[] = payload.tk.map((st) => {
      const token: PromptToken = {
        id: crypto.randomUUID(),
        kind: st.k as PromptToken["kind"],
        text: st.t,
      };
      if (st.s) {
        token.style = {
          color: st.s.c,
          colorLabel: st.s.cl,
          bold: st.s.b,
          underline: st.s.u,
        };
      }
      return token;
    });
    return { shell, tokens };
  } catch {
    return null;
  }
}

/** Build a full shareable URL from the current state. */
export function buildShareUrl(state: ShareState): string {
  if (typeof window === "undefined") return "";
  const encoded = serializeShareState(state);
  const url = new URL(window.location.href);
  url.hash = `s=${encoded}`;
  return url.toString();
}

/** Read share state from the current URL hash, if present. */
export function readShareStateFromUrl(): ShareState | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash.startsWith("s=")) return null;
  return deserializeShareState(hash.slice(2));
}

/** Copy text to clipboard with a fallback. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      return true;
    } catch {
      return false;
    }
  }
}
