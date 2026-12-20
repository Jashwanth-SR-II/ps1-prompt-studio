/* ------------------------------------------------------------------ */
/* Mock terminal state                                                 */
/* ------------------------------------------------------------------ */
export interface MockDirNode {
  name: string;
  children?: MockDirNode[];
}

export interface MockGitState {
  /** Current branch name. */
  branch: string;
  /** Whether the working tree is dirty. */
  dirty: boolean;
  /** Number of staged changes (for a potential future badge). */
  staged: number;
}

export interface TerminalState {
  /** Current working directory as an absolute path, e.g. "/home/user/project". */
  cwd: string;
  /** Home directory, used to collapse to "~". */
  home: string;
  /** Mock filesystem root. */
  filesystem: MockDirNode;
  /** Mock git state. */
  git: MockGitState;
  /** Username. */
  user: string;
  /** Hostname. */
  host: string;
  /** Whether the current shell session is "root". */
  isRoot: boolean;
  /** Last exit code (drives the exit-code token). */
  lastExitCode: number;
}

export interface TerminalSegment {
  text: string;
  color?: string;
  bold?: boolean;
  underline?: boolean;
}

export interface TerminalLine {
  id: string;
  kind: "input" | "output" | "error";
  text: string;
  /** Optional styled segments — when present, render these instead of `text`. */
  segments?: TerminalSegment[];
}

/* ------------------------------------------------------------------ */
/* Simulated command execution                                         */
/* ------------------------------------------------------------------ */
export interface TerminalCommandResult {
  /** Lines to append to the terminal transcript. */
  output: string[];
  /** New state to apply (partial merge). */
  nextState?: Partial<TerminalState>;
  /** Whether the command should clear the transcript. */
  clear?: boolean;
}

export type TerminalCommandHandler = (
  args: string[],
  state: TerminalState
) => TerminalCommandResult;

export interface TerminalLine {
  id: string;
  kind: "input" | "output" | "error";
  text: string;
}
