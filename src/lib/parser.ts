import type { PromptToken, ShellId, TokenKind } from "@/types/prompt";

const BASH_MAP: Record<string, TokenKind> = {
  u: "user",
  h: "host-short",
  H: "host-full",
  w: "cwd-full",
  W: "cwd-base",
  t: "time",
  T: "time-12",
  d: "date",
  n: "newline",
  $: "root-indicator",
};

const ZSH_MAP: Record<string, TokenKind> = {
  n: "user",
  m: "host-short",
  M: "host-full",
  "~": "cwd-full",
  "#": "root-indicator",
  "?": "exit-code",
  "*": "time",
  T: "time-12",
};

const ANSI_FG: Record<number, { hex: string; label: string }> = {
  30: { hex: "#000000", label: "Black" },
  31: { hex: "#cd3131", label: "Red" },
  32: { hex: "#0dbc79", label: "Green" },
  33: { hex: "#e5e510", label: "Yellow" },
  34: { hex: "#2472c8", label: "Blue" },
  35: { hex: "#bc3fbc", label: "Magenta" },
  36: { hex: "#11a8cd", label: "Cyan" },
  37: { hex: "#e5e5e5", label: "White" },
  90: { hex: "#767676", label: "Gray" },
  91: { hex: "#f14c4c", label: "Bright Red" },
  92: { hex: "#23d18b", label: "Bright Green" },
  93: { hex: "#f5f543", label: "Bright Yellow" },
  94: { hex: "#3b8eea", label: "Bright Blue" },
  95: { hex: "#d670d6", label: "Bright Magenta" },
  96: { hex: "#29b8db", label: "Bright Cyan" },
  97: { hex: "#ffffff", label: "Bright White" },
};

const ZSH_COLOR: Record<string, { hex: string; label: string }> = {
  black: { hex: "#000000", label: "Black" },
  red: { hex: "#cd3131", label: "Red" },
  green: { hex: "#0dbc79", label: "Green" },
  yellow: { hex: "#e5e510", label: "Yellow" },
  blue: { hex: "#2472c8", label: "Blue" },
  magenta: { hex: "#bc3fbc", label: "Magenta" },
  cyan: { hex: "#11a8cd", label: "Cyan" },
  white: { hex: "#e5e5e5", label: "White" },
  normal: { hex: "#e5e5e5", label: "Default" },
};

const PS_COLOR: Record<string, { hex: string; label: string }> = {
  black: { hex: "#000000", label: "Black" },
  darkred: { hex: "#cd3131", label: "Red" },
  darkgreen: { hex: "#0dbc79", label: "Green" },
  darkyellow: { hex: "#e5e510", label: "Yellow" },
  darkblue: { hex: "#2472c8", label: "Blue" },
  darkmagenta: { hex: "#bc3fbc", label: "Magenta" },
  darkcyan: { hex: "#11a8cd", label: "Cyan" },
  white: { hex: "#e5e5e5", label: "White" },
  gray: { hex: "#767676", label: "Gray" },
  red: { hex: "#f14c4c", label: "Bright Red" },
  green: { hex: "#23d18b", label: "Bright Green" },
  yellow: { hex: "#f5f543", label: "Bright Yellow" },
  blue: { hex: "#3b8eea", label: "Bright Blue" },
  magenta: { hex: "#d670d6", label: "Bright Magenta" },
  cyan: { hex: "#29b8db", label: "Bright Cyan" },
};

interface PendingStyle {
  color?: string;
  colorLabel?: string;
  bold?: boolean;
  underline?: boolean;
}

function makeToken(
  kind: TokenKind,
  text?: string,
  style?: PendingStyle
): PromptToken {
  const t: PromptToken = { id: crypto.randomUUID(), kind, text };
  if (style && (style.color || style.bold || style.underline)) {
    t.style = { ...style };
  }
  return t;
}

/* ------------------------------------------------------------------ */
/* ANSI SGR                                                            */
/* ------------------------------------------------------------------ */
interface ParsedSgr {
  color?: { hex: string; label: string };
  bold?: boolean;
  noBold?: boolean;
  underline?: boolean;
  noUnderline?: boolean;
  reset?: boolean;
}

function parseSgr(codes: number[]): ParsedSgr {
  const out: ParsedSgr = {};
  let i = 0;
  while (i < codes.length) {
    const c = codes[i];
    if (c === 0) out.reset = true;
    else if (c === 1) out.bold = true;
    else if (c === 22) out.noBold = true;
    else if (c === 4) out.underline = true;
    else if (c === 24) out.noUnderline = true;
    else if (ANSI_FG[c]) out.color = ANSI_FG[c];
    else if (c === 39) out.color = { hex: "#e5e5e5", label: "Default" };
    else if (c === 38 && codes[i + 1] === 5 && codes[i + 2] !== undefined) {
      const n = codes[i + 2];
      const mapped = ANSI_FG[n] ?? rgb256(n);
      if (mapped) out.color = mapped;
      i += 2;
    } else if (c === 38 && codes[i + 1] === 2 && codes[i + 2] !== undefined) {
      const r = codes[i + 2];
      const g = codes[i + 3];
      const b = codes[i + 4];
      const hex = `#${[r, g, b]
        .map((x) => (x ?? 0).toString(16).padStart(2, "0"))
        .join("")}`;
      out.color = { hex, label: "Truecolor" };
      i += 4;
    }
    i++;
  }
  return out;
}

function rgb256(n: number): { hex: string; label: string } | undefined {
  if (n < 16) {
    const map: Record<number, { hex: string; label: string }> = {
      0: { hex: "#000000", label: "Black" },
      1: { hex: "#cd3131", label: "Red" },
      2: { hex: "#0dbc79", label: "Green" },
      3: { hex: "#e5e510", label: "Yellow" },
      4: { hex: "#2472c8", label: "Blue" },
      5: { hex: "#bc3fbc", label: "Magenta" },
      6: { hex: "#11a8cd", label: "Cyan" },
      7: { hex: "#e5e5e5", label: "White" },
      8: { hex: "#767676", label: "Gray" },
      9: { hex: "#f14c4c", label: "Bright Red" },
      10: { hex: "#23d18b", label: "Bright Green" },
      11: { hex: "#f5f543", label: "Bright Yellow" },
      12: { hex: "#3b8eea", label: "Bright Blue" },
      13: { hex: "#d670d6", label: "Bright Magenta" },
      14: { hex: "#29b8db", label: "Bright Cyan" },
      15: { hex: "#ffffff", label: "Bright White" },
    };
    return map[n];
  }
  if (n >= 16 && n <= 231) {
    const idx = n - 16;
    const r = Math.floor(idx / 36);
    const g = Math.floor((idx % 36) / 6);
    const b = idx % 6;
    const step = (x: number) => (x === 0 ? 0 : 55 + x * 40);
    const hex = `#${[step(r), step(g), step(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")}`;
    return { hex, label: `256:${n}` };
  }
  const gray = 8 + (n - 232) * 10;
  const hex = `#${[gray, gray, gray]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")}`;
  return { hex, label: `Gray${n}` };
}

/* ------------------------------------------------------------------ */
/* Unwrap shell wrappers                                               */
/* ------------------------------------------------------------------ */
interface Unwrapped {
  body: string;
  shellHint: ShellId | null;
}

function unwrapShellSource(input: string): Unwrapped {
  let src = input.trim();
  src = src.replace(/^(?:#[^\n]*\n)+/g, "");

  let m = src.match(/^(?:export\s+)?PS1\s*=\s*(['"])([\s\S]*?)\1\s*;?\s*$/);
  if (m) return { body: m[2], shellHint: "bash" };

  m = src.match(/^(?:PROMPT|PS1)\s*=\s*(['"])([\s\S]*?)\1\s*;?\s*$/);
  if (m) return { body: m[2], shellHint: "zsh" };

  m = src.match(/function\s+fish_prompt[\s\S]*?\n([\s\S]*?)\nend\s*$/);
  if (m) return { body: m[1], shellHint: "fish" };

  m = src.match(/function\s+prompt\s*\{([\s\S]*)\}\s*$/);
  if (m) return { body: m[1], shellHint: "powershell" };

  m = src.match(/\$env\.PROMPT_COMMAND\s*=\s*\{([\s\S]*)\}\s*$/);
  if (m) return { body: m[1], shellHint: "nushell" };

  return { body: src, shellHint: null };
}

/* ------------------------------------------------------------------ */
/* Fish body → ANSI stream                                             */
/* ------------------------------------------------------------------ */
function fishBodyToStream(body: string): string {
  const lines = body.split("\n").map((l) => l.trim());
  let out = "";

  for (const line of lines) {
    if (!line) continue;

    const scMatch = line.match(/^set_color\s+(.+)$/);
    if (scMatch) {
      const parts = scMatch[1].trim().split(/\s+/);
      const colorName = parts[0].toLowerCase();
      const bold = parts.includes("--bold");
      const underline = parts.includes("--underline");

      if (colorName === "normal") {
        out += "\\e[0m";
      } else {
        const c = ZSH_COLOR[colorName];
        if (c) {
          const hex = c.hex.replace("#", "");
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          const codes = ["38", "2", String(r), String(g), String(b)];
          if (bold) codes.push("1");
          if (underline) codes.push("4");
          out += `\\e[${codes.join(";")}m`;
        }
      }
      continue;
    }

    const echoLitMatch = line.match(/^echo\s+-n\s+(['"])(.*?)\1\s*$/);
    if (echoLitMatch) {
      out += echoLitMatch[2];
      continue;
    }

    if (/^echo\s*$/.test(line)) {
      out += "\\n";
      continue;
    }

    const echoExprMatch = line.match(/^echo\s+-n\s+(.+)$/);
    if (echoExprMatch) {
      out += echoExprMatch[1];
      continue;
    }

    out += line;
  }

  return out;
}

/* ------------------------------------------------------------------ */
/* PowerShell body → ANSI stream                                       */
/* ------------------------------------------------------------------ */
function powershellBodyToStream(body: string): string {
  const lines = body.split("\n").map((l) => l.trim());
  let out = "";
  let openColor: string | null = null;

  for (const line of lines) {
    const wh = line.match(/^Write-Host\s+-NoNewline\s+([\s\S]+)$/);
    if (wh) {
      if (openColor) {
        out += "\\e[0m";
        openColor = null;
      }
      // Extract ForegroundColor + bold/underline
      const fgMatch = line.match(/-ForegroundColor\s+['"]?([A-Za-z]+)['"]?/);
      const bold = /-Bold\b/.test(line);
      const underline = /-Underline\b/.test(line);

      // Expression = everything after -NoNewline up to the first flag
      let expr = wh[1];
      const flagIdx = expr.search(/\s+-(ForegroundColor|Bold|Underline)\b/);
      if (flagIdx !== -1) expr = expr.slice(0, flagIdx);
      expr = expr.trim();

      if (fgMatch) {
        const c = PS_COLOR[fgMatch[1].toLowerCase()];
        if (c) {
          const hex = c.hex.replace("#", "");
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          const codes = ["38", "2", String(r), String(g), String(b)];
          if (bold) codes.push("1");
          if (underline) codes.push("4");
          out += `\\e[${codes.join(";")}m`;
          openColor = fgMatch[1];
        }
      } else if (bold || underline) {
        const codes: string[] = [];
        if (bold) codes.push("1");
        if (underline) codes.push("4");
        out += `\\e[${codes.join(";")}m`;
      }
      out += expr;
      continue;
    }

    if (/^return\s+['"] ['"]/.test(line)) {
      out += " ";
      continue;
    }
    if (/^return\s*$/.test(line)) continue;
  }

  if (openColor) out += "\\e[0m";
  return out;
}

/* ------------------------------------------------------------------ */
/* Main parser                                                         */
/* ------------------------------------------------------------------ */
export function parsePromptString(
  input: string,
  shell?: ShellId
): PromptToken[] {
  const unwrapped = unwrapShellSource(input);
  let stream = unwrapped.body;

  if (unwrapped.shellHint === "fish") {
    stream = fishBodyToStream(stream);
  } else if (unwrapped.shellHint === "powershell") {
    stream = powershellBodyToStream(stream);
  } else if (unwrapped.shellHint === "nushell") {
    stream = stream.replace(/\n\s*/g, " ").trim();
  }

  const tokens: PromptToken[] = [];
  let literal = "";
  let pending: PendingStyle = {};

  const flushLiteral = () => {
    if (literal.length > 0) {
      if (/^ +$/.test(literal)) {
        for (let k = 0; k < literal.length; k++) {
          tokens.push(makeToken("space", undefined, pending));
        }
      } else {
        tokens.push(makeToken("literal", literal, pending));
      }
      literal = "";
    }
  };

  const pushToken = (kind: TokenKind, text?: string) => {
    flushLiteral();
    tokens.push(makeToken(kind, text, pending));
  };

  /* The critical fix: flush literal BEFORE changing pending style */
  const applySgr = (sgr: ParsedSgr) => {
    flushLiteral();
    if (sgr.reset) pending = {};
    if (sgr.noBold) pending.bold = undefined;
    if (sgr.noUnderline) pending.underline = undefined;
    if (sgr.bold) pending.bold = true;
    if (sgr.underline) pending.underline = true;
    if (sgr.color) {
      pending.color = sgr.color.hex;
      pending.colorLabel = sgr.color.label;
    }
  };

  let i = 0;
  while (i < stream.length) {
    const ch = stream[i];

    /* --- Bash \[...\] wrap --- */
    if (ch === "\\" && stream[i + 1] === "[") {
      const endIdx = stream.indexOf("\\]", i + 2);
      if (endIdx !== -1) {
        const inner = stream.slice(i + 2, endIdx);

        if (/^(?:\\e|\\033|\x1b)\]/.test(inner)) {
          i = endIdx + 2;
          continue;
        }

        const m = inner.match(/(?:\\e|\\033|\x1b)\[([0-9;]*)m/);
        if (m) {
          const codes = m[1] ? m[1].split(";").map(Number) : [0];
          applySgr(parseSgr(codes));
        }
        i = endIdx + 2;
        continue;
      }
    }

    /* --- Raw OSC / CSI --- */
    if (
      ch === "\x1b" ||
      (ch === "\\" &&
        (stream[i + 1] === "e" ||
          stream[i + 1] === "E" ||
          stream.slice(i + 1, i + 4) === "033"))
    ) {
      let startOffset = 0;
      if (ch === "\x1b") startOffset = i + 1;
      else if (stream[i + 1] === "e" || stream[i + 1] === "E") startOffset = i + 2;
      else startOffset = i + 4;

      const rest = stream.slice(startOffset);

      if (rest.startsWith("]")) {
        const belIdx = rest.search(/(?:\\a|\x07)/);
        const stIdx = rest.indexOf("\\e\\\\");
        const endIdx =
          belIdx !== -1 && (stIdx === -1 || belIdx < stIdx)
            ? belIdx + (rest[belIdx] === "\\" ? 2 : 1)
            : stIdx !== -1
              ? stIdx + 3
              : -1;
        if (endIdx !== -1) {
          i = startOffset + endIdx;
          continue;
        }
      }

      if (rest.startsWith("[")) {
        const close = rest.indexOf("m");
        if (close !== -1) {
          const body = rest.slice(1, close);
          if (/^[0-9;]*$/.test(body)) {
            const codes = body ? body.split(";").map(Number) : [0];
            applySgr(parseSgr(codes));
            i = startOffset + close + 1;
            continue;
          }
        }
      }
    }

    /* --- Bash \X escapes --- */
    if (ch === "\\" && i + 1 < stream.length) {
      const next = stream[i + 1];
      if (next in BASH_MAP) {
        pushToken(BASH_MAP[next]);
        i += 2;
        continue;
      }
      if (next === "\\" && stream[i + 2] === "$") {
        const after = stream.slice(i + 3, i + 5);
        if (after === "\\[" || i + 3 === stream.length) {
          pushToken("root-indicator");
          i += 3;
          continue;
        }
      }
      literal += next;
      i += 2;
      continue;
    }

    /* --- Zsh % escapes --- */
    if (ch === "%" && i + 1 < stream.length) {
      const next = stream[i + 1];

      if (next === "D" && stream[i + 2] === "{") {
        const close = stream.indexOf("}", i + 3);
        if (close !== -1) {
          pushToken("date");
          i = close + 1;
          continue;
        }
      }

      if (next === "F" && stream[i + 2] === "{") {
        const close = stream.indexOf("}", i + 3);
        if (close !== -1) {
          flushLiteral(); // flush literal under current pending before color change
          const name = stream.slice(i + 3, close).trim().toLowerCase();
          if (ZSH_COLOR[name]) {
            pending.color = ZSH_COLOR[name].hex;
            pending.colorLabel = ZSH_COLOR[name].label;
          } else if (/^#[0-9a-f]{6}$/.test(name)) {
            pending.color = name;
            pending.colorLabel = "Custom";
          }
          i = close + 1;
          continue;
        }
      }
      if (next === "f") {
        flushLiteral();
        pending.color = undefined;
        pending.colorLabel = undefined;
        i += 2;
        continue;
      }
      if (next === "B") {
        flushLiteral();
        pending.bold = true;
        i += 2;
        continue;
      }
      if (next === "b") {
        flushLiteral();
        pending.bold = undefined;
        i += 2;
        continue;
      }
      if (next === "U") {
        flushLiteral();
        pending.underline = true;
        i += 2;
        continue;
      }
      if (next === "u") {
        flushLiteral();
        pending.underline = undefined;
        i += 2;
        continue;
      }
      if (next in ZSH_MAP) {
        pushToken(ZSH_MAP[next]);
        i += 2;
        continue;
      }
      if (next === "%") {
        literal += "%";
        i += 2;
        continue;
      }
      if (/[A-Za-z{]/.test(next)) {
        i += 2;
        if (i < stream.length && stream[i] === "{") {
          let depth = 1;
          i++;
          while (i < stream.length && depth > 0) {
            if (stream[i] === "{") depth++;
            if (stream[i] === "}") depth--;
            i++;
          }
        }
        continue;
      }
    }

    /* --- Shell-specific full expressions --- */
    const shellMatch = matchShellExpression(stream.slice(i));
    if (shellMatch) {
      pushToken(shellMatch.kind);
      i += shellMatch.length;
      continue;
    }

    /* --- Standalone $ or # --- */
    if (ch === "$" || ch === "#") {
      const nextCh = stream[i + 1];
      const next2 = stream.slice(i + 1, i + 3);
      const atEnd = i === stream.length - 1;
      const followedBySpaceOrEol =
        atEnd || nextCh === " " || nextCh === "\n" || nextCh === undefined;
      const followedByWrap = next2 === "\\[";
      if (followedBySpaceOrEol || followedByWrap) {
        pushToken("root-indicator");
        i++;
        continue;
      }
    }

    if (ch === ":") {
      pushToken("colon");
      i++;
      continue;
    }
    if (ch === "@") {
      pushToken("at-sign");
      i++;
      continue;
    }
    if (ch === " ") {
      pushToken("space");
      i++;
      continue;
    }
    if (ch === "/") {
      pushToken("path-sep");
      i++;
      continue;
    }

    literal += ch;
    i++;
  }

  flushLiteral();
  return tokens;
}

/* ------------------------------------------------------------------ */
/* Shell expression matchers                                           */
/* ------------------------------------------------------------------ */
interface ShellMatch {
  kind: TokenKind;
  length: number;
}

function matchShellExpression(input: string): ShellMatch | null {
  const patterns: Array<{ re: RegExp; kind: TokenKind }> = [
    { re: /^\$env:USERNAME\b/, kind: "user" },
    { re: /^\$env:COMPUTERNAME\b/, kind: "host-short" },
    { re: /^\$\(Get-Location\)/, kind: "cwd-full" },
    { re: /^\$\(Split-Path -Leaf \(Get-Location\)\)/, kind: "cwd-base" },
    { re: /^\$\(git branch --show-current[^)]*\)/, kind: "git-branch" },
    { re: /^\$\(Get-Date -Format 'HH:mm:ss'\)/, kind: "time" },
    { re: /^\$\(Get-Date -Format 'hh:mm:ss'\)/, kind: "time-12" },
    { re: /^\$\(Get-Date -Format 'ddd MMM dd'\)/, kind: "date" },
    { re: /^\$\(if \(\$LASTEXITCODE -ne 0\) \{[^}]*\}\)/, kind: "exit-code" },

    { re: /^\$USER\b/, kind: "user" },
    { re: /^\(hostname -s\)/, kind: "host-short" },
    { re: /^\(hostname\)/, kind: "host-full" },
    { re: /^\(prompt_pwd\)/, kind: "cwd-full" },
    { re: /^\(basename \$PWD\)/, kind: "cwd-base" },
    { re: /^\(date \+%H:%M:%S\)/, kind: "time" },
    { re: /^\(date \+%I:%M:%S\)/, kind: "time-12" },
    { re: /^\(date \+"%a %b %d"\)/, kind: "date" },
    {
      re: /^\(set -l b \(git branch --show-current[^)]*\)[^)]*\)/,
      kind: "git-branch",
    },
    { re: /^\(set -l c \$status[^)]*\)/, kind: "exit-code" },
    { re: /^\(if test \(id -u\) -eq 0;[^)]*\)/, kind: "root-indicator" },

    { re: /^\$env\.USER\b/, kind: "user" },
    { re: /^\$env\.PWD\b/, kind: "cwd-full" },
    { re: /^\(sys host \| get hostname\)/, kind: "host-short" },
    { re: /^\(date now \| format date '%H:%M:%S'\)/, kind: "time" },
    { re: /^\(date now \| format date '%I:%M:%S'\)/, kind: "time-12" },
    { re: /^\(date now \| format date '%a %b %d'\)/, kind: "date" },
    {
      re: /^\(if \$env\.LAST_EXIT_CODE != 0 \{[^}]*\}\)/,
      kind: "exit-code",
    },

    { re: /^\$\(__git_ps1[^)]*\)/, kind: "git-branch" },
    { re: /^\$\(git branch --show-current[^)]*\)/, kind: "git-branch" },
    {
      re: /^\$\(if \[ \$\? -ne 0 \]; then echo "\[\$\?\]"; fi\)/,
      kind: "exit-code",
    },
    { re: /^\$\(date \+%H:%M:%S\)/, kind: "time" },
    { re: /^\$\(date \+%I:%M:%S\)/, kind: "time-12" },
    { re: /^\$\(date \+"%a %b %d"\)/, kind: "date" },

    { re: /^%F\{cyan\}\(\$\(git_prompt_info\)\)%f/, kind: "git-branch" },
    { re: /^%\(\?::\.\[\%\?\]\)/, kind: "exit-code" },
  ];

  for (const { re, kind } of patterns) {
    const m = input.match(re);
    if (m) return { kind, length: m[0].length };
  }
  return null;
}