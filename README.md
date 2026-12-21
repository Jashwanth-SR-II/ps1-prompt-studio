# Complete `README.md`

Paste this entire file into `README.md` at the project root:

# PS1 Prompt Studio

A **client-side-only, zero-backend** single-page web application for designing, previewing, and compiling shell prompts (`PS1`). Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, it lets you visually assemble a prompt from draggable tokens, see it live in an interactive terminal sandbox, and export ready-to-paste configuration for **Bash, Zsh, Fish, POSIX sh, Ksh, PowerShell, and Nushell**.

Everything runs in your browser. No accounts, no telemetry, no server calls — just prompt engineering.

---

## What is a PS1 prompt?

`PS1` (Prompt String 1) is the environment variable that defines the **primary prompt** your shell shows before every command. It is the `$` or `#` line you see when you open a terminal — and it can display far more than a `$`:

- who you are (`\u`)
- which host you're on (`\h`, `\H`)
- where you are (`\w`, `\W`)
- what time it is (`\t`, `\T`, `\d`)
- the active git branch, exit status, and much more

### Example — the default Bash prompt

```bash
\u@\h:\w\$
```

renders as:

```
user@devbox:~/project$
```

### How shells interpret it

Different shells use different syntax for the same idea:

| Shell | Config file | Prompt variable / mechanism |
|---|---|---|
| **Bash** | `~/.bashrc` | `PS1` with `\u`, `\h`, `\w`, `\$`, `\[...\]` for non-printing ANSI |
| **Zsh** | `~/.zshrc` | `PROMPT` with `%n`, `%m`, `%~`, `%#`, `%F{...}` for color |
| **Fish** | `~/.config/fish/config.fish` | `function fish_prompt ... end` using `set_color` |
| **POSIX sh** | `~/.profile` | `PS1` — a subset of Bash escapes (no `\[...\]`) |
| **Ksh** | `~/.kshrc` | `PS1` (Ksh-compatible escape set) |
| **PowerShell** | `$PROFILE` | `function prompt { ... }` using `Write-Host` |
| **Nushell** | `config.nu` | `$env.PROMPT_COMMAND = { ... }` |

PS1 Prompt Studio models the prompt as a **typed token AST** and compiles it to each shell's native syntax — so you design once and export correctly for every shell.

---

## Customizing your prompt with PS1 Prompt Studio

### 1. Add elements from the palette

The **Element Palette** on the left lists every available token, grouped by category:

- **User & Host** — `\u`, `\h`, `\H`
- **Path & Directory** — `\w`, `\W`, separators, space
- **Git & State** — git branch, exit code, root/user indicator
- **Date & Time** — 24h time, 12h time, date
- **Special** — newline, `:`, `@`, custom text

You can add elements by **clicking** them, **dragging** them onto the builder, or pressing **`a`** to open a quick searchable picker.

![Element Palette](docs/Element_palette.png "Element Palette")

---

### 2. Build and reorder your prompt

The **Prompt Builder** in the center shows your active tokens in order. Each token is a chip; clicking selects it. Use:

- **Drag and drop** to reorder tokens
- **`←` / `→`** arrow keys or the side **‹ / ›** buttons to move the selected token
- **`s`** to cycle selection
- **`d`** or the `×` button to remove
- **`Esc`** to deselect

![Prompt Builder](docs/Prompt_builder.png "Prompt Builder")

---

### 3. Style individual tokens

Press **`f`** (or **`c`** for color) to open the **Features popover** anchored next to the selected token. From here you can:

- Pick a foreground **color** from the swatch grid (with hex/ANSI readout)
- Toggle **bold** and **underline**
- Move, delete, or edit the token's custom text

Colors are the *only* place the UI uses color — the rest of the interface stays in strict monochrome so the prompt preview is always the focus.

![Features Popover](docs/Features_popover.png "Features Popover")

---

### 4. Preview in the live terminal sandbox

The **Live Terminal Sandbox** on the right renders your prompt exactly as the shell would — with full color, bold, and underline applied. It's not a static preview: you can actually **run simulated commands** to see the prompt react.

Try:

```
help                     # list available commands
ls                       # list files in the mock filesystem
cd ..                    # change directory — \w updates live
git status               # show the mock git state
git checkout -b feat/x   # switch branch — git token updates
false                    # set exit code to 1 — exit-code token appears
true                     # reset exit code to 0
clear                    # clear the transcript
```

The prompt updates live on every state change: change directory, switch git branch, toggle exit code — and watch the token rendering follow.

![Live Terminal Sandbox](docs/Live_Terminal_Sandbox.png "Live Terminal Sandbox")

---

### 5. Export the generated config

The **Generated Config** card shows the exact snippet for the selected shell, with:

- **Shell tabs** across the top (Bash, Zsh, Fish, POSIX sh, Ksh, PowerShell, Nushell)
- The **config file path** (e.g. `~/.bashrc`, `~/.zshrc`, `$PROFILE`, `config.nu`)
- A **one-click Copy** button
- A short **append instruction** telling you where to paste it

Each shell compiles differently:

- **Bash** → `export PS1='...'` with `\[...\]` around non-printing ANSI escapes
- **Zsh** → `PROMPT='...'` with `%F{...}`/`%B`/`%U` style codes
- **Fish** → `function fish_prompt ... end` using `set_color`
- **PowerShell** → `function prompt { ... }` using `Write-Host`
- **Nushell** → `$env.PROMPT_COMMAND = { ... }`

![Generated Config](docs/Generated_config.png "Generated Config")

---

### 6. Save, share, or import

- **Presets** — one-click starter prompts: *Standard Minimal*, *Dev + Git*, *Two-Line Prompt*
- **Import** — paste an existing PS1 / prompt string and parse it back into editable tokens. Recognizes Bash `\X` escapes, Zsh `%X` escapes, ANSI color codes (`\e[32m`), Fish `set_color` functions, PowerShell `Write-Host` blocks, and Nushell `PROMPT_COMMAND` snippets
- **Share** — encode the current prompt and shell into the URL hash so you can bookmark or send the exact design to someone else
- **Star on GitHub** — links to the project repository

![Topbar](docs/Topbar.png "Topbar")

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| `a` | Open the element picker |
| `s` | Select first / cycle to next token |
| `f` | Open the Features popover for the selected token |
| `c` | Open Features **and** the color swatch grid |
| `←` / `→` | Move the selected token left / right |
| `d` | Delete the selected token |
| `Esc` | Deselect / close popovers |

All shortcuts are ignored when focus is inside a text input, textarea, select, or contentEditable element.

---

## Tech stack

- **Next.js (App Router)** — static client-side build
- **TypeScript** — strict mode, typed token AST
- **Tailwind CSS v4** — monochrome design tokens
- **`next/font/google`** — Michroma (display), Space Grotesk (UI), IBM Plex Mono (mono)
- **Zero backend** — all compilation, parsing, and terminal simulation run client-side

---

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
# Production build
npm run build

# Start production server locally
npm run start

# Type check
npx tsc --noEmit
```

---

## Project structure

```
ps1-prompt-studio/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Fonts, metadata, monochrome canvas
│   │   ├── page.tsx            # Main one-page workspace
│   │   └── globals.css         # Tailwind v4 + monochrome tokens
│   ├── types/
│   │   ├── prompt.ts           # PromptToken, TokenStyle, ShellId
│   │   └── terminal.ts         # Mock FS/git state, terminal types
│   ├── data/
│   │   ├── elements.ts         # Element catalog by category
│   │   ├── presets.ts          # Starter presets
│   │   └── shells.ts           # Shell metadata & config paths
│   ├── lib/
│   │   ├── compilers/          # bash, zsh, fish, posix, ksh, powershell, nushell
│   │   ├── parser.ts           # Reverse parser (prompt string → tokens)
│   │   ├── share.ts            # URL hash encode/decode
│   │   └── sandboxEngine.ts    # Mock shell command runner
│   ├── hooks/
│   │   ├── usePromptState.ts   # Central prompt state
│   │   └── useKeyboardShortcuts.ts
│   └── components/
│       ├── TopBar.tsx
│       ├── ElementPalette.tsx
│       ├── PromptBuilder.tsx
│       ├── StylePopover.tsx
│       ├── TerminalSandbox.tsx
│       ├── GeneratedConfig.tsx
│       └── modals/
│           ├── ImportPromptModal.tsx
│           └── ElementPickerModal.tsx
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Contributing

Contributions are welcome! A few guidelines:

- Keep the **strict monochrome palette** intact — color only inside the swatch grid and the terminal preview
- No backend calls — everything stays client-side
- Prefer `font-medium` (500) over bolder weights; the font stack is loaded at 400/500 only
- Run `npx tsc --noEmit` and `npm run build` before opening a PR

Open an issue first for larger changes so we can align on the approach.

---

## License

MIT License

Copyright (c) 2026 PS1 Prompt Studio contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.