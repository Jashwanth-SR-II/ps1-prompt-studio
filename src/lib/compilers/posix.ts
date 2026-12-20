import type { PromptToken } from "@/types/prompt";
import { styleToAnsiOpen, ANSI_RESET } from "./bash";

function tokenToPosixEscape(token: PromptToken): string {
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
      return "$(git branch --show-current 2>/dev/null)";
    case "exit-code":
      return "$([ $? -ne 0 ] && echo \"[$?]\")";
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

export function compilePosix(tokens: PromptToken[]): string {
  const parts: string[] = [];
  for (const token of tokens) {
    const open = styleToAnsiOpen(token.style);
    const close = open ? ANSI_RESET : "";
    const body = tokenToPosixEscape(token);
    parts.push(open + body + close);
  }
  const ps1 = parts.join("");
  return [
    "# ~/.profile",
    "# POSIX sh / Ksh prompt configuration:",
    `PS1='${ps1}'`,
    "export PS1",
    "",
    "# Tip: Use literal escape sequences (no \\[...\\] wraps) for POSIX sh.",
  ].join("\n");
}
