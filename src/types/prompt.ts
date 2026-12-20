/* ------------------------------------------------------------------ */
/* Shell identifiers                                                   */
/* ------------------------------------------------------------------ */
export type ShellId =
  | "bash"
  | "zsh"
  | "fish"
  | "posix"
  | "ksh"
  | "powershell"
  | "nushell";

/* ------------------------------------------------------------------ */
/* Token styling                                                       */
/* ------------------------------------------------------------------ */
export interface TokenStyle {
  /** Optional foreground color (hex like "#22c55e"). Only used in style popover + terminal. */
  color?: string;
  /** Optional human/ANSI label for the chosen color (e.g. "Green", "ANSI 32"). */
  colorLabel?: string;
  bold?: boolean;
  underline?: boolean;
}

/* ------------------------------------------------------------------ */
/* Token kinds (element catalog drives these)                          */
/* ------------------------------------------------------------------ */
export type TokenKind =
  // User & Host
  | "user"
  | "host-short"
  | "host-full"
  // Path & Directory
  | "cwd-full"
  | "cwd-base"
  | "path-sep"
  | "space"
  // Git & State
  | "git-branch"
  | "exit-code"
  | "root-indicator"
  // Date & Time
  | "time"
  | "time-12"
  | "date"
  // Special
  | "newline"
  | "colon"
  | "at-sign"
  | "literal";

/* ------------------------------------------------------------------ */
/* A single prompt token in the AST                                    */
/* ------------------------------------------------------------------ */
export interface PromptToken {
  /** Stable unique id (used for selection, removal, reordering). */
  id: string;
  /** Which catalog element this token represents. */
  kind: TokenKind;
  /** Only meaningful for kind === "literal". */
  text?: string;
  /** Optional per-token styling. */
  style?: TokenStyle;
}

/* ------------------------------------------------------------------ */
/* Element catalog entry                                               */
/* ------------------------------------------------------------------ */
export interface PromptElement {
  kind: TokenKind;
  /** Short display name shown on the chip. */
  label: string;
  /** The shell-ish representation shown under the label (e.g. "\\u"). */
  symbol: string;
  /** Longer description for the palette row / tooltip. */
  description: string;
  /** Category the element belongs to in the palette. */
  category: ElementCategory;
}

export type ElementCategory =
  | "User & Host"
  | "Path & Directory"
  | "Git & State"
  | "Date & Time"
  | "Special";

/* ------------------------------------------------------------------ */
/* Preset definition                                                   */
/* ------------------------------------------------------------------ */
export interface PresetDefinition {
  id: string;
  name: string;
  description: string;
  /** Factory returning fresh tokens (fresh ids) each time it's loaded. */
  build: () => PromptToken[];
}

/* ------------------------------------------------------------------ */
/* Shell metadata                                                      */
/* ------------------------------------------------------------------ */
export interface ShellMeta {
  id: ShellId;
  /** Display name, e.g. "Bash (PS1)". */
  name: string;
  /** Short name, e.g. "Bash". */
  shortName: string;
  /** Config file path shown in Generated Config, e.g. "~/.bashrc". */
  configPath: string;
  /** Whether the shell uses Bash-style PS1 (affects UI hints). */
  usesPS1: boolean;
}
