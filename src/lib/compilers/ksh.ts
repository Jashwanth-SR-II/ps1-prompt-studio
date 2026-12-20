import type { PromptToken } from "@/types/prompt";
import { compilePosix } from "./posix";

export function compileKsh(tokens: PromptToken[]): string {
  const posix = compilePosix(tokens);
  return posix
    .replace("# ~/.profile", "# ~/.kshrc")
    .replace(
      "# POSIX sh / Ksh prompt configuration:",
      "# Ksh prompt configuration:"
    );
}
