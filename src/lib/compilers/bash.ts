import type { PromptToken } from "@/types/prompt";

/** ANSI SGR color names -> numeric codes. */
export const ANSI_COLORS: Record<string, number> = {
  black: 30,
  red: 31,
  green: 32,
  yellow: 33,
  blue: 34,
  magenta: 35,
  cyan: 36,
  white: 37,
  brightBlack: 90,
  brightRed: 91,
  brightGreen: 92,
  brightYellow: 93,
  brightBlue: 94,
  brightMagenta: 95,
  brightCyan: 96,
  brightWhite: 97,
};

/** Convert a hex color to the nearest ANSI 256/16 color code. */
export function hexToAnsi(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  // Simple 16-color nearest match.
  const palette: [number, [number, number, number]][] = [
    [30, [0, 0, 0]],
    [31, [205, 49, 49]],
    [32, [13, 188, 121]],
    [33, [229, 229, 16]],
    [34, [36, 114, 200]],
    [35, [188, 63, 188]],
    [36, [17, 168, 205]],
    [37, [229, 229, 229]],
  ];
  let best = 37;
  let bestDist = Infinity;
  for (const [code, [pr, pg, pb]] of palette) {
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = code;
    }
  }
  return best;
}

/** Build an ANSI SGR open sequence for a token's style. */
export function styleToAnsiOpen(style: PromptToken["style"]): string {
  if (!style) return "";
  const codes: string[] = ["0"];
  if (style.bold) codes.push("1");
  if (style.underline) codes.push("4");
  if (style.color) codes.push(String(hexToAnsi(style.color)));
  if (codes.length === 1) return "";
  return `\\e[${codes.join(";")}m`;
}

/** Closing reset sequence. */
export const ANSI_RESET = "\\e[0m";

/** Map a token kind to its Bash PS1 escape sequence. */
export function tokenToBashEscape(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "\\u";
    case "host-short":
      return "\\h";
    case "host-full":
      return "\\H";
    case "cwd-full":
      return "\\w";
    case "cwd-base":
      return "\\W";
    case "path-sep":
      return "/";
    case "space":
      return " ";
    case "git-branch":
      return "$(__git_ps1 \\\"(%s)\\\")";
    case "exit-code":
      return "\\$(if [ $? -ne 0 ]; then echo \\\"[$?]\\\"; fi)";
    case "root-indicator":
      return "\\$";
    case "time":
      return "\\t";
    case "time-12":
      return "\\T";
    case "date":
      return "\\d";
    case "newline":
      return "\\n";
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

/** Compile a token AST to a Bash `export PS1=...` snippet. */
export function compileBash(tokens: PromptToken[]): string {
  const parts: string[] = [];
  for (const token of tokens) {
    const open = styleToAnsiOpen(token.style);
    const close = open ? ANSI_RESET : "";
    const body = tokenToBashEscape(token);
    if (open) {
      parts.push(`\\[${open}\\]${body}\\[${close}\\]`);
    } else {
      parts.push(body);
    }
  }
  const ps1 = parts.join("");
  return [
    "# ~/.bashrc",
    "# Add this to your Bash prompt configuration:",
    `export PS1='${ps1}'`,
    "",
    "# Tip: \\[...\\] marks non-printing characters (ANSI escapes).",
  ].join("\n");
}
