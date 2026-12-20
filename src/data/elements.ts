import type { ElementCategory, PromptElement, TokenKind } from "@/types/prompt";

export const ELEMENT_CATEGORIES: ElementCategory[] = [
  "User & Host",
  "Path & Directory",
  "Git & State",
  "Date & Time",
  "Special",
];

export const PROMPT_ELEMENTS: PromptElement[] = [
  /* ---------------------------- User & Host ---------------------------- */
  {
    kind: "user",
    label: "User",
    symbol: "\\u",
    description: "Current username",
    category: "User & Host",
  },
  {
    kind: "host-short",
    label: "Host",
    symbol: "\\h",
    description: "Hostname up to first dot",
    category: "User & Host",
  },
  {
    kind: "host-full",
    label: "Full Host",
    symbol: "\\H",
    description: "Full hostname",
    category: "User & Host",
  },

  /* ------------------------- Path & Directory ------------------------- */
  {
    kind: "cwd-full",
    label: "Full Path",
    symbol: "\\w",
    description: "Current working directory (~ for home)",
    category: "Path & Directory",
  },
  {
    kind: "cwd-base",
    label: "Base Path",
    symbol: "\\W",
    description: "Basename of current working directory",
    category: "Path & Directory",
  },
  {
    kind: "path-sep",
    label: "Separator",
    symbol: "/",
    description: "Literal slash separator",
    category: "Path & Directory",
  },
  {
    kind: "space",
    label: "Space",
    symbol: "␣",
    description: "Literal space separator",
    category: "Path & Directory",
  },

  /* ---------------------------- Git & State --------------------------- */
  {
    kind: "git-branch",
    label: "Git Branch",
    symbol: "git",
    description: "Active git branch (with dirty marker)",
    category: "Git & State",
  },
  {
    kind: "exit-code",
    label: "Exit Code",
    symbol: "$?",
    description: "Last command exit status (shown when non-zero)",
    category: "Git & State",
  },
  {
    kind: "root-indicator",
    label: "Root / User",
    symbol: "#/$",
    description: "# when root, $ otherwise",
    category: "Git & State",
  },

  /* ---------------------------- Date & Time --------------------------- */
  {
    kind: "time",
    label: "Time",
    symbol: "\\t",
    description: "Current time (24h HH:MM:SS)",
    category: "Date & Time",
  },
  {
    kind: "time-12",
    label: "Time (12h)",
    symbol: "\\T",
    description: "Current time (12h HH:MM:SS)",
    category: "Date & Time",
  },
  {
    kind: "date",
    label: "Date",
    symbol: "\\d",
    description: "Current date (e.g. Mon Jan 01)",
    category: "Date & Time",
  },

  /* ------------------------------ Special ----------------------------- */
  {
    kind: "newline",
    label: "Newline",
    symbol: "\\n",
    description: "Line break (two-line prompt)",
    category: "Special",
  },
  {
    kind: "colon",
    label: "Colon",
    symbol: ":",
    description: "Literal colon",
    category: "Special",
  },
  {
    kind: "at-sign",
    label: "At Sign",
    symbol: "@",
    description: "Literal @ sign",
    category: "Special",
  },
  {
    kind: "literal",
    label: "Custom Text",
    symbol: "abc",
    description: "Literal text — type your own",
    category: "Special",
  },
];

/** Fast lookup by kind. */
export const ELEMENT_BY_KIND: Record<TokenKind, PromptElement> =
  PROMPT_ELEMENTS.reduce(
    (acc, el) => {
      acc[el.kind] = el;
      return acc;
    },
    {} as Record<TokenKind, PromptElement>
  );
