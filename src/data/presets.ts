import type { PresetDefinition, PromptToken, TokenKind } from "@/types/prompt";

/** Small helper to build a token without worrying about ids. */
function makeToken(
  kind: TokenKind,
  opts: { text?: string; style?: PromptToken["style"] } = {}
): PromptToken {
  return {
    id: crypto.randomUUID(),
    kind,
    text: opts.text,
    style: opts.style,
  };
}

export const PRESETS: PresetDefinition[] = [
  {
    id: "standard-minimal",
    name: "Standard Minimal",
    description: "user@host in path $ — a clean, classic single-line prompt.",
    build: () => [
      makeToken("user"),
      makeToken("at-sign"),
      makeToken("host-short"),
      makeToken("colon"),
      makeToken("cwd-full"),
      makeToken("root-indicator"),
    ],
  },
  {
    id: "dev-git",
    name: "Dev + Git",
    description: "Adds a git branch badge and exit-code indicator for dev workflows.",
    build: () => [
      makeToken("user"),
      makeToken("at-sign"),
      makeToken("host-short"),
      makeToken("colon"),
      makeToken("cwd-base"),
      makeToken("literal", { text: " (" }),
      makeToken("git-branch"),
      makeToken("literal", { text: ")" }),
      makeToken("exit-code"),
      makeToken("root-indicator"),
    ],
  },
  {
    id: "two-line",
    name: "Two-Line Prompt",
    description: "Info line on top, a clean $ on the second line.",
    build: () => [
      makeToken("user"),
      makeToken("at-sign"),
      makeToken("host-short"),
      makeToken("colon"),
      makeToken("cwd-full"),
      makeToken("git-branch"),
      makeToken("newline"),
      makeToken("root-indicator"),
    ],
  },
];

export const PRESET_BY_ID: Record<string, PresetDefinition> = PRESETS.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<string, PresetDefinition>
);
