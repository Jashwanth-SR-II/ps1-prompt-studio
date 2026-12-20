import type {
  MockDirNode,
  TerminalCommandResult,
  TerminalState,
} from "@/types/terminal";

/* ------------------------------------------------------------------ */
/* Default mock filesystem                                             */
/* ------------------------------------------------------------------ */
export function createDefaultFilesystem(): MockDirNode {
  return {
    name: "/",
    children: [
      {
        name: "home",
        children: [
          {
            name: "user",
            children: [
              {
                name: "project",
                children: [
                  { name: "src" },
                  { name: "README.md" },
                  { name: "package.json" },
                ],
              },
              {
                name: "notes",
                children: [
                  { name: "todo.md" },
                  { name: "ideas.txt" },
                  { name: "meeting-notes.md" },
                  { name: "archive" },
                ],
              },
            ],
          },
        ],
      },
      { name: "etc" },
      { name: "usr" },
    ],
  };
}

export function createDefaultTerminalState(): TerminalState {
  return {
    cwd: "/home/user/project",
    home: "/home/user",
    filesystem: createDefaultFilesystem(),
    git: { branch: "main", dirty: false, staged: 0 },
    user: "user",
    host: "devbox",
    isRoot: false,
    lastExitCode: 0,
  };
}

/* ------------------------------------------------------------------ */
/* Path helpers                                                        */
/* ------------------------------------------------------------------ */
function normalizePath(path: string): string {
  const parts = path.split("/").filter(Boolean);
  const out: string[] = [];
  for (const part of parts) {
    if (part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

function resolvePath(cwd: string, target: string, home: string): string {
  if (!target) return cwd;
  if (target === "~") return home;
  if (target.startsWith("~/")) return normalizePath(home + "/" + target.slice(2));
  if (target.startsWith("/")) return normalizePath(target);
  return normalizePath(cwd + "/" + target);
}

function findNode(
  root: MockDirNode,
  absPath: string
): MockDirNode | null {
  if (absPath === "/") return root;
  const parts = absPath.split("/").filter(Boolean);
  let node: MockDirNode = root;
  for (const part of parts) {
    const next = node.children?.find((c) => c.name === part);
    if (!next) return null;
    node = next;
  }
  return node;
}

/** Collapse home directory to ~ for display. */
export function collapseHome(absPath: string, home: string): string {
  if (absPath === home) return "~";
  if (absPath.startsWith(home + "/")) return "~" + absPath.slice(home.length);
  return absPath;
}

/* ------------------------------------------------------------------ */
/* Command runner                                                      */
/* ------------------------------------------------------------------ */
export function runTerminalCommand(
  input: string,
  state: TerminalState
): TerminalCommandResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { output: [], nextState: { lastExitCode: 0 } };
  }

  const [cmd, ...args] = trimmed.split(/\s+/);

  switch (cmd) {
    case "help":
      return {
        output: [
          "Available commands:",
          "  ls [path]      list directory contents",
          "  cd [path]      change directory",
          "  pwd            print working directory",
          "  git status     show mock git status",
          "  git checkout -b <branch>  switch mock branch",
          "  true           set exit code to 0",
          "  false          set exit code to 1",
          "  whoami         print current user",
          "  echo <text>    print text",
          "  clear          clear the terminal",
          "  help           show this help",
        ],
        nextState: { lastExitCode: 0 },
      };

    case "clear":
      return { output: [], clear: true, nextState: { lastExitCode: 0 } };

    case "pwd":
      return { output: [state.cwd], nextState: { lastExitCode: 0 } };

    case "whoami":
      return { output: [state.user], nextState: { lastExitCode: 0 } };

    case "echo":
      return { output: [args.join(" ")], nextState: { lastExitCode: 0 } };

    case "true":
      return { output: [], nextState: { lastExitCode: 0 } };

    case "false":
      return { output: [], nextState: { lastExitCode: 1 } };

    case "ls": {
      const target = args[0] ?? ".";
      const abs = resolvePath(state.cwd, target, state.home);
      const node = findNode(state.filesystem, abs);
      if (!node || !node.children) {
        return {
          output: [`ls: cannot access '${target}': No such file or directory`],
          nextState: { lastExitCode: 2 },
        };
      }
      const names = node.children
        .map((c) => c.name)
        .sort((a, b) => a.localeCompare(b));
      return {
        output: [names.join("  ")],
        nextState: { lastExitCode: 0 },
      };
    }

    case "cd": {
      const target = args[0] ?? "~";
      const abs = resolvePath(state.cwd, target, state.home);
      const node = findNode(state.filesystem, abs);
      if (!node) {
        return {
          output: [`cd: no such file or directory: ${target}`],
          nextState: { lastExitCode: 1 },
        };
      }
      return {
        output: [],
        nextState: { cwd: abs, lastExitCode: 0 },
      };
    }

    case "git": {
      const sub = args[0];
      if (sub === "status") {
        const clean = !state.git.dirty;
        return {
          output: [
            `On branch ${state.git.branch}`,
            clean
              ? "nothing to commit, working tree clean"
              : "Changes not staged for commit:",
            ...(clean ? [] : ["  modified:   src/index.ts"]),
          ],
          nextState: { lastExitCode: 0 },
        };
      }
      if (sub === "checkout" && args[1] === "-b" && args[2]) {
        return {
          output: [`Switched to a new branch '${args[2]}'`],
          nextState: {
            git: { ...state.git, branch: args[2], dirty: false },
            lastExitCode: 0,
          },
        };
      }
      if (sub === "branch" && args[1] === "--show-current") {
        return { output: [state.git.branch], nextState: { lastExitCode: 0 } };
      }
      return {
        output: [
          `git: '${sub ?? ""}' is not a supported mock command.`,
          "Try: git status | git checkout -b <branch>",
        ],
        nextState: { lastExitCode: 1 },
      };
    }

    default:
      return {
        output: [`${cmd}: command not found`],
        nextState: { lastExitCode: 127 },
      };
  }
}

/* ------------------------------------------------------------------ */
/* Expand prompt tokens to plain rendered text (for terminal preview)  */
/* ------------------------------------------------------------------ */
import type { PromptToken } from "@/types/prompt";

export interface RenderedPrompt {
  text: string;
  /** Per-token style metadata for styled rendering. */
  segments: Array<{
    text: string;
    color?: string;
    bold?: boolean;
    underline?: boolean;
  }>;
}

function formatTime(date: Date): string {
  return date.toTimeString().slice(0, 8);
}

function formatDate(date: Date): string {
  return date.toDateString().slice(0, 10);
}

export function renderPrompt(
  tokens: PromptToken[],
  state: TerminalState,
  now: Date = new Date()
): RenderedPrompt {
  const segments: RenderedPrompt["segments"] = [];
  let plain = "";

  for (const token of tokens) {
    let text = "";
    switch (token.kind) {
      case "user":
        text = state.user;
        break;
      case "host-short":
        text = state.host.split(".")[0];
        break;
      case "host-full":
        text = state.host;
        break;
      case "cwd-full":
        text = collapseHome(state.cwd, state.home);
        break;
      case "cwd-base":
        text = state.cwd.split("/").filter(Boolean).pop() ?? "/";
        break;
      case "path-sep":
        text = "/";
        break;
      case "space":
        text = " ";
        break;
      case "git-branch":
        text = ` (${state.git.branch}${state.git.dirty ? "*" : ""})`;
        break;
      case "exit-code":
        text = state.lastExitCode !== 0 ? `[${state.lastExitCode}]` : "";
        break;
      case "root-indicator":
        text = state.isRoot ? "#" : "$";
        break;
      case "time":
        text = formatTime(now);
        break;
      case "time-12":
        text = now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        break;
      case "date":
        text = formatDate(now);
        break;
      case "newline":
        text = "\n";
        break;
      case "colon":
        text = ":";
        break;
      case "at-sign":
        text = "@";
        break;
      case "literal":
        text = token.text ?? "";
        break;
      default:
        text = "";
    }
    if (text.length === 0) continue;
    segments.push({
      text,
      color: token.style?.color,
      bold: token.style?.bold,
      underline: token.style?.underline,
    });
    plain += text;
  }

  return { text: plain, segments };
}
