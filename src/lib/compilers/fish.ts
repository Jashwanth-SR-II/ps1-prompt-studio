import type { PromptToken } from "@/types/prompt";

function hexToFishColor(hex: string): string {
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

function tokenToFishBody(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "echo -n $USER";
    case "host-short":
      return "echo -n (hostname -s)";
    case "host-full":
      return "echo -n (hostname)";
    case "cwd-full":
      return "echo -n (prompt_pwd)";
    case "cwd-base":
      return "echo -n (basename $PWD)";
    case "path-sep":
      return "echo -n /";
    case "space":
      return "echo -n ' '";
    case "git-branch":
      return "echo -n (set -l b (git branch --show-current 2>/dev/null); test -n $b; and echo \" ($b)\")";
    case "exit-code":
      return "echo -n (set -l c $status; test $c -ne 0; and echo \"[$c]\")";
    case "root-indicator":
      return "echo -n (if test (id -u) -eq 0; echo '#'; else; echo '$'; end)";
    case "time":
      return "echo -n (date +%H:%M:%S)";
    case "time-12":
      return "echo -n (date +%I:%M:%S)";
    case "date":
      return "echo -n (date +\"%a %b %d\")";
    case "newline":
      return "echo";
    case "colon":
      return "echo -n :";
    case "at-sign":
      return "echo -n @";
    case "literal":
      return `echo -n '${(token.text ?? "").replace(/'/g, "\\'")}'`;
    default:
      return "";
  }
}

export function compileFish(tokens: PromptToken[]): string {
  const lines: string[] = [
    "# ~/.config/fish/config.fish",
    "# Add this to your Fish prompt configuration:",
    "",
    "function fish_prompt",
  ];

  for (const token of tokens) {
    if (token.style?.color) {
      const c = hexToFishColor(token.style.color);
      const attrs: string[] = ["set_color", c];
      if (token.style.bold) attrs.push("--bold");
      if (token.style.underline) attrs.push("--underline");
      lines.push(`    ${attrs.join(" ")}`);
    }
    lines.push(`    ${tokenToFishBody(token)}`);
    if (token.style?.color || token.style?.bold || token.style?.underline) {
      lines.push("    set_color normal");
    }
  }

  lines.push("end");
  return lines.join("\n");
}
