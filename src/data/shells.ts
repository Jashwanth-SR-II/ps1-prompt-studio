import type { ShellId, ShellMeta } from "@/types/prompt";

export const SHELLS: ShellMeta[] = [
  {
    id: "bash",
    name: "Bash (PS1)",
    shortName: "Bash",
    configPath: "~/.bashrc",
    usesPS1: true,
  },
  {
    id: "zsh",
    name: "Zsh",
    shortName: "Zsh",
    configPath: "~/.zshrc",
    usesPS1: true,
  },
  {
    id: "fish",
    name: "Fish",
    shortName: "Fish",
    configPath: "~/.config/fish/config.fish",
    usesPS1: false,
  },
  {
    id: "posix",
    name: "POSIX sh",
    shortName: "POSIX sh",
    configPath: "~/.profile",
    usesPS1: true,
  },
  {
    id: "ksh",
    name: "Ksh",
    shortName: "Ksh",
    configPath: "~/.kshrc",
    usesPS1: true,
  },
  {
    id: "powershell",
    name: "PowerShell",
    shortName: "PowerShell",
    configPath: "$PROFILE",
    usesPS1: false,
  },
  {
    id: "nushell",
    name: "Nushell",
    shortName: "Nushell",
    configPath: "config.nu",
    usesPS1: false,
  },
];

export const SHELL_BY_ID: Record<ShellId, ShellMeta> = SHELLS.reduce(
  (acc, sh) => {
    acc[sh.id] = sh;
    return acc;
  },
  {} as Record<ShellId, ShellMeta>
);

export const DEFAULT_SHELL: ShellId = "bash";
