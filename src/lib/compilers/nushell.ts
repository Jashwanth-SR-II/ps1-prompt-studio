import type { PromptToken } from "@/types/prompt";

function tokenToNuExpr(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "$env.USER";
    case "host-short":
      return "(sys host | get hostname)";
    case "host-full":
      return "(sys host | get hostname)";
    case "cwd-full":
      return "($env.PWD | path expand)";
    case "cwd-base":
      return "($env.PWD | path basename)";
    case "path-sep":
      return "'/'";
    case "space":
      return "' '";
    case "git-branch":
      return "(try { git branch --show-current | str trim } catch { '' })";
    case "exit-code":
      return "(if $env.LAST_EXIT_CODE != 0 { $\"[$env.LAST_EXIT_CODE]\" } else { '' })";
    case "root-indicator":
      return "(if (id -u) == 0 { '#' } else { '$' })";
    case "time":
      return "(date now | format date '%H:%M:%S')";
    case "time-12":
      return "(date now | format date '%I:%M:%S')";
    case "date":
      return "(date now | format date '%a %b %d')";
    case "newline":
      return "'\\n'";
    case "colon":
      return "':'";
    case "at-sign":
      return "'@'";
    case "literal":
      return `'${(token.text ?? "").replace(/'/g, "''")}'`;
    default:
      return "''";
  }
}

export function compileNushell(tokens: PromptToken[]): string {
  const parts: string[] = [];
  for (const token of tokens) {
    const expr = tokenToNuExpr(token);
    if (token.style?.color) {
      const attrs = [
        token.style.bold ? "b" : "",
        token.style.underline ? "u" : "",
      ]
        .filter(Boolean)
        .join("");
      const colorSpec = attrs
        ? `{fg: '${token.style.color}', attr: '${attrs}'}`
        : `{fg: '${token.style.color}'}`;
      parts.push(`$"(${expr} | ansi color ${colorSpec})"`);
    } else {
      parts.push(expr);
    }
  }
  const joined = parts.join(" + ");

  return [
    "# config.nu",
    "# Add this to your Nushell configuration:",
    "",
    "$env.PROMPT_COMMAND = {",
    `    ${joined}`,
    "}",
    "",
    "# For the right-side prompt (optional):",
    "# $env.PROMPT_COMMAND_RIGHT = { '' }",
  ].join("\n");
}
