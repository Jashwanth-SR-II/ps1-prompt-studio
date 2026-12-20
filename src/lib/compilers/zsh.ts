import type { PromptToken } from "@/types/prompt";

/** Nearest Zsh named color for a hex value. */
function hexToZshColor(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const palette: [string, [number, number, number]][] = [
    ["black", [0, 0, 0]],
    ["red", [205, 49, 49]],
    ["green", [13, 188, 121]],
    ["yellow", [229, 229, 16]],
    ["blue", [36, 114, 200]],
    ["magenta", [188, 63, 188]],
    ["cyan", [17, 168, 205]],
    ["white", [229, 229, 229]],
  ];
  let best = "white";
  let bestDist = Infinity;
  for (const [name, [pr, pg, pb]] of palette) {
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = name;
    }
  }
  return best;
}

function styleToZshOpen(style: PromptToken["style"]): string {
  if (!style) return "";
  const parts: string[] = [];
  if (style.bold) parts.push("%B");
  if (style.underline) parts.push("%U");
  if (style.color) parts.push(`%F{${hexToZshColor(style.color)}}`);
  return parts.join("");
}

function styleToZshClose(style: PromptToken["style"]): string {
  if (!style) return "";
  const parts: string[] = [];
  if (style.color) parts.push("%f");
  if (style.underline) parts.push("%u");
  if (style.bold) parts.push("%b");
  return parts.join("");
}

function tokenToZshEscape(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "%n";
    case "host-short":
      return "%m";
    case "host-full":
      return "%M";
    case "cwd-full":
      return "%~";
    case "cwd-base":
      return "%1~";
    case "path-sep":
      return "/";
    case "space":
      return " ";
    case "git-branch":
      return "%F{cyan}($(git_prompt_info))%f";
    case "exit-code":
      return "%(?::.[%?])";
    case "root-indicator":
      return "%#";
    case "time":
      return "%*";
    case "time-12":
      return "%T";
    case "date":
      return "%D{%a %b %d}";
    case "newline":
      return "\n";
    case "colon":
      return ":";
    case "at-sign":
      return "@";
    case "literal":
      return token.text ?? "";
    default:
      return "";
  }
}

export function compileZsh(tokens: PromptToken[]): string {
  const parts: string[] = [];
  for (const token of tokens) {
    const open = styleToZshOpen(token.style);
    const close = styleToZshClose(token.style);
    const body = tokenToZshEscape(token);
    parts.push(open + body + close);
  }
  const ps1 = parts.join("");
  return [
    "# ~/.zshrc",
    "# Add this to your Zsh prompt configuration:",
    `PROMPT='${ps1}'`,
    "",
    "# Tip: %F{...}/%f wrap foreground color, %B/%b bold, %U/%u underline.",
  ].join("\n");
}
