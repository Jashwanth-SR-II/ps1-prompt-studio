import type { PromptToken, ShellId } from "@/types/prompt";
import { compileBash } from "./bash";
import { compileZsh } from "./zsh";
import { compileFish } from "./fish";
import { compilePosix } from "./posix";
import { compileKsh } from "./ksh";
import { compilePowerShell } from "./powershell";
import { compileNushell } from "./nushell";

export function compilePrompt(
  tokens: PromptToken[],
  shell: ShellId
): string {
  switch (shell) {
    case "bash":
      return compileBash(tokens);
    case "zsh":
      return compileZsh(tokens);
    case "fish":
      return compileFish(tokens);
    case "posix":
      return compilePosix(tokens);
    case "ksh":
      return compileKsh(tokens);
    case "powershell":
      return compilePowerShell(tokens);
    case "nushell":
      return compileNushell(tokens);
    default:
      return compileBash(tokens);
  }
}

export {
  compileBash,
  compileZsh,
  compileFish,
  compilePosix,
  compileKsh,
  compilePowerShell,
  compileNushell,
};
