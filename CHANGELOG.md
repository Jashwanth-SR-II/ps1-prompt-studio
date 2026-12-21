
---
# Changelog

All notable changes to PS1 Prompt Studio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-12-21

### Added

- **Multi-shell compiler engine** — Bash, Zsh, Fish, POSIX sh, Ksh,
  PowerShell, and Nushell compilers with native escape/color syntax
- **Visual prompt builder** — draggable token strip with selection,
  reordering, and per-token styling
- **Element Palette** — searchable, categorized catalog of prompt elements
- **Element Picker modal** — press `a` to open a searchable picker
- **Style Popover** — 16-color swatch grid with hex/ANSI readout,
  Bold and Underline toggles; anchored as a floating popover via portal
- **Features Popover** — press `f` to open token features next to the
  selected token (move, delete, color, custom text)
- **Live Terminal Sandbox** — interactive mock shell with mock filesystem
  (`~/project`, `~/notes`), git state, exit-code handling, and `cat` support
- **Generated Config** — shell tabs, compiled snippet, config-file path,
  and one-click Copy
- **Import modal** — reverse parser for Bash, Zsh, Fish, PowerShell, and
  Nushell prompt strings, including ANSI color codes and Zsh `%F{...}` colors
- **Share** — URL hash encoding of prompt + shell state
- **Presets** — Standard Minimal, Dev + Git, Two-Line Prompt
- **Token types** — `\u`, `\h`, `\H`, `\w`, `\W`, `/`, `space`, git branch,
  exit code, root indicator, `\t` (24h), `\T` (12h), `\d`, `\n`, `:`, `@`,
  custom text
- **Keyboard shortcuts** — `a` add, `s` select, `f` features, `c` color,
  `←` / `→` move, `d` delete, `Esc` deselect, with input-focus guards
- **Responsive TopBar** — collapsible mobile panel with shell/presets/
  Import/Share and GitHub star CTA
- **Strict monochrome design** — black/white/gray palette; color only in
  the swatch grid and terminal preview
- **Typography** — Michroma (display), Space Grotesk (UI), IBM Plex Mono (mono),
  loaded at weights 400/500 only
- **Favicon** — monochrome `$` + cursor tile
- **Documentation** — `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `LICENSE` (MIT)

### Fixed

- Trailing-space tokens in imported prompts now parse as `space` instead of
  `literal`
- Colored tokens followed by ANSI reset now retain their color in the
  parsed AST
- Live terminal sandbox now preserves token colors in echoed input lines
- Import parser handles full shell wrappers (`function fish_prompt`,
  `function prompt`, `$env.PROMPT_COMMAND`, `export PS1=`, `PROMPT=`)
- `time-12`, `date`, and `root-indicator` now parse correctly with colors

### Security

- Zero backend — no network requests, no telemetry, no analytics
- All state lives in the browser; share URLs are self-contained

[1.0.0]: https://github.com/Jashwanth-SR-II/ps1-prompt-studio/releases/tag/v1.0.0