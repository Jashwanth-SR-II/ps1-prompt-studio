import type { PromptToken } from "@/types/prompt";

function tokenToPowerShellExpr(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "$env:USERNAME";
    case "host-short":
      return "$env:COMPUTERNAME";
    case "host-full":
      return "$env:COMPUTERNAME";
    case "cwd-full":
      return "$(Get-Location)";
    case "cwd-base":
      return "$(Split-Path -Leaf (Get-Location))";
    case "path-sep":
      return "'/'";
    case "space":
      return "' '";
    case "git-branch":
      return "$(git branch --show-current 2>$null)";
    case "exit-code":
      return "$(if ($LASTEXITCODE -ne 0) { \"[$LASTEXITCODE]\" })";
    case "root-indicator":
      return "$(if ($IsWindows -or $env:USERNAME -eq 'root') { '#' } else { '$' })";
    case "time":
      return "$(Get-Date -Format 'HH:mm:ss')";
    case "time-12":
      return "$(Get-Date -Format 'hh:mm:ss')";
    case "date":
      return "$(Get-Date -Format 'ddd MMM dd')";
    case "newline":
      return "\"`n\"";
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

export function compilePowerShell(tokens: PromptToken[]): string {
  const parts: string[] = [];
  for (const token of tokens) {
    const expr = tokenToPowerShellExpr(token);
    if (token.style?.color) {
      const fg = token.style.color;
      const bold = token.style.bold ? " -Bold" : "";
      const underline = token.style.underline ? " -Underline" : "";
      parts.push(
        `Write-Host -NoNewline ${expr} -ForegroundColor '${fg}'${bold}${underline}`
      );
    } else if (token.style?.bold || token.style?.underline) {
      const flags = [
        token.style.bold ? "-Bold" : "",
        token.style.underline ? "-Underline" : "",
      ]
        .filter(Boolean)
        .join(" ");
      parts.push(`Write-Host -NoNewline ${expr} ${flags}`);
    } else {
      parts.push(`Write-Host -NoNewline ${expr}`);
    }
  }

  return [
    "# $PROFILE",
    "# Add this to your PowerShell profile:",
    "",
    "function prompt {",
    ...parts.map((p) => `    ${p}`),
    "    return ' '",
    "}",
  ].join("\n");
}
