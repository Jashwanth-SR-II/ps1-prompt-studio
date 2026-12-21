```markdown
# Contributing to PS1 Prompt Studio

Thanks for your interest in contributing! PS1 Prompt Studio is an open-source, **client-side-only** tool for designing and compiling shell prompts across Bash, Zsh, Fish, POSIX sh, Ksh, PowerShell, and Nushell.

There are two primary ways to contribute:

1. **Add support for a new shell** — extend the compiler engine, data model, and parser so more people can design prompts for their shell of choice.
2. **Improve the look and feel of the site** — refine typography, layout, spacing, motion, and interaction while keeping the strict monochrome aesthetic intact.

Both are equally valuable. This guide walks through each path.

---

## Table of contents

- [Code of conduct](#code-of-conduct)
- [Getting set up](#getting-set-up)
- [Project architecture](#project-architecture)
- [Contributing a new shell](#contributing-a-new-shell)
- [Contributing a UI / design change](#contributing-a-ui--design-change)
- [Guidelines that apply to every PR](#guidelines-that-apply-to-every-pr)
- [Submitting a pull request](#submitting-a-pull-request)
- [Reporting bugs and requesting features](#reporting-bugs-and-requesting-features)

---

## Code of conduct

Be kind, be constructive, assume good faith. Harassment or disrespectful behavior of any kind will not be tolerated. If you see something, say something — open an issue or contact the maintainers directly.

---

## Getting set up

```bash
# 1. Fork the repo (via GitHub UI), then clone your fork
git clone https://github.com/Jashwanth-SR-II/ps1-prompt-studio.git
cd ps1-prompt-studio

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Before every PR, run:

```bash
npx tsc --noEmit      # type check
npm run build         # production build
npm run lint          # lint
```

All three must pass with zero errors.

---

## Project architecture

PS1 Prompt Studio models a prompt as a **typed token AST** and compiles it to each shell's native syntax. Understanding this flow is essential before contributing:

```
PromptToken[]  (typed AST — src/types/prompt.ts)
      │
      ├─► compilers/           → compilePrompt(tokens, shell) → shell config snippet
      ├─► parser.ts            → parsePromptString(input, shell) → PromptToken[]
      ├─► sandboxEngine.ts     → renderPrompt(tokens, state) → styled preview segments
      └─► share.ts             → serialize/deserialize tokens into the URL hash
```

Key directories:

| Path | Purpose |
|---|---|
| `src/types/prompt.ts` | `PromptToken`, `TokenKind`, `TokenStyle`, `ShellId`, `PromptElement`, `ShellMeta` |
| `src/data/elements.ts` | Catalog of available prompt elements (grouped by category) |
| `src/data/shells.ts` | Metadata for each supported shell + config file paths |
| `src/data/presets.ts` | Starter presets |
| `src/lib/compilers/` | One file per shell + `index.ts` dispatcher |
| `src/lib/parser.ts` | Best-effort reverse parser (prompt string → tokens) |
| `src/lib/sandboxEngine.ts` | Mock filesystem + shell command runner + prompt renderer |
| `src/lib/share.ts` | URL hash encode/decode |
| `src/hooks/usePromptState.ts` | Central token state (add, remove, move, reorder, style, select) |
| `src/hooks/useKeyboardShortcuts.ts` | Global `a` / `s` / `f` / `c` / `d` / `←` / `→` / `Esc` listeners |
| `src/components/` | All UI components |
| `src/app/globals.css` | Monochrome design tokens + Tailwind v4 `@theme` |

---

## Contributing a new shell

Adding a shell touches a predictable set of files. Let's walk through it end-to-end using a hypothetical **"Elvish"** shell as an example.

### Step 1 — Add the shell ID

Open `src/types/prompt.ts` and add your shell to the `ShellId` union:

```ts
export type ShellId =
  | "bash"
  | "zsh"
  | "fish"
  | "posix"
  | "ksh"
  | "powershell"
  | "nushell"
  | "elvish"; // ← new
```

### Step 2 — Register the shell in the metadata

Open `src/data/shells.ts` and add an entry to `SHELLS`:

```ts
{
  id: "elvish",
  name: "Elvish",
  shortName: "Elvish",
  configPath: "~/.config/elvish/rc.elv",
  usesPS1: false,
},
```

`configPath` is shown in the Generated Config card and the shell dropdown. `usesPS1` is informational — `false` for shells that don't use a `PS1` variable (like Fish, PowerShell, Nushell, Elvish).

### Step 3 — Write the compiler

Create `src/lib/compilers/elvish.ts`. Every compiler exports a function that takes `PromptToken[]` and returns a `string` — the full config snippet ready to paste into the shell's config file.

```ts
import type { PromptToken } from "@/types/prompt";

function tokenToElvishExpr(token: PromptToken): string {
  switch (token.kind) {
    case "user":
      return "whoami";
    case "host-short":
      return "(hostname | str:split .)[0]";
    case "cwd-full":
      return "~";
    case "root-indicator":
      return "';'"; // placeholder — replace with real Elvish logic
    // … handle every TokenKind
    default:
      return "''";
  }
}

export function compileElvish(tokens: PromptToken[]): string {
  const parts = tokens.map(tokenToElvishExpr);
  return [
    "# ~/.config/elvish/rc.elv",
    "# Add this to your Elvish configuration:",
    "",
    "set edit:prompt = {",
    `    ${parts.join(" + ")}`,
    "}",
  ].join("\n");
}
```

**Rules for compilers:**

- Handle **every** `TokenKind` in the `switch` (use a `default` that returns `""` or a literal fallback — never throw).
- If the token has a `style.color` / `bold` / `underline`, apply the shell's native color syntax. Look at `bash.ts` (`hexToAnsi`), `zsh.ts` (`hexToZshColor`), `fish.ts` (`set_color`), `powershell.ts` (`Write-Host -ForegroundColor`), and `nushell.ts` (`ansi color { ... }`) for reference.
- Include a comment header with the shell's config file path and a short instruction ("Add this to your …").
- Compile `newline` tokens into a real line break in the shell's syntax.
- `literal` tokens must be escaped properly for the shell's string quoting.

### Step 4 — Wire the dispatcher

Open `src/lib/compilers/index.ts` and add your compiler to the switch:

```ts
import { compileElvish } from "./elvish";

export function compilePrompt(tokens: PromptToken[], shell: ShellId): string {
  switch (shell) {
    // … existing cases
    case "elvish":
      return compileElvish(tokens);
    default:
      return compileBash(tokens);
  }
}
```

Also re-export it from the bottom of the file:

```ts
export {
  compileBash,
  // … existing exports
  compileElvish,
};
```

### Step 5 — Add parser support (optional but recommended)

If users paste an Elvish prompt into the **Import** modal, `src/lib/parser.ts` needs to recognize it. Two places to extend:

1. **`unwrapShellSource`** — if the pasted text is a full config snippet (e.g. `set edit:prompt = { ... }`), strip the wrapper and return only the inner body, with `shellHint: "elvish"`.

2. **`matchShellExpression`** — add regex patterns for Elvish-specific expressions like `whoami`, `(hostname)` so they map to the right `TokenKind`.

If you skip this step, the import modal will still produce *some* tokens (as literals) — just not perfectly mapped. You can add parser support in a follow-up PR.

### Step 6 — Add a shell preset (optional)

If your shell has an idiomatic default prompt, add it to `src/data/presets.ts` so users can load it with one click.

### Step 7 — Test

1. Start the dev server
2. Open the shell dropdown → **your shell should appear**
3. Add a few tokens (user, host, path, root-indicator, time)
4. Click **your shell's tab** in the Generated Config card
5. Verify the snippet:
   - Compiles without errors
   - Contains the expected color/style codes when tokens are styled
   - Can be pasted into a real shell and works (if you have that shell available)
6. Try the **Import** modal — paste a snippet in your shell's format and confirm the parsed tokens look correct

### Step 8 — Document it

Update `README.md`:

- Add a row to the **"How shells interpret it"** table
- Add your shell to the **Generated Config** section describing what it compiles to

---

## Contributing a UI / design change

Design contributions are welcome — the goal is to make the interface feel **more functional, more modern, and more cool** without breaking the core aesthetic.

### The rules that must stay intact

1. **Strict monochrome palette** — the entire UI uses only black, white, and gray. **Color is allowed in exactly two places:**
   - The swatch grid inside `StylePopover.tsx`
   - The prompt + output rendering inside `TerminalSandbox.tsx`

   Everywhere else, use the design tokens (`bg-canvas`, `bg-card`, `bg-surface-2`, `border-hairline`, `text-ink`, `text-ink-muted`, etc.). No hex literals in components.

2. **No bold** — the font stack is loaded at weights 400 and 500 only. Global CSS maps `font-bold` / `font-semibold` → `500`. Hierarchy comes from **size, tracking, family, and spacing**, not weight.

3. **Zero backend** — no `fetch`, no API routes, no server actions, no analytics. Everything stays client-side.

4. **Accessibility** — every interactive control has an `aria-label` or visible label, focus rings stay visible, touch targets are ≥ 32px on mobile, keyboard shortcuts are ignored inside inputs.

### What you can change

- **Typography** — swap fonts via `next/font/google` in `src/app/layout.tsx` and update CSS variables in `globals.css`. Keep weights to 400/500 and preserve the **display / UI / mono** three-family structure.
- **Spacing and layout** — the desktop 3-column grid (`lg:grid-cols-12`: 3 / 5 / 4) and the mobile/tablet stacking can be refined as long as no horizontal overflow appears at 1440 / 768 / 375.
- **Component styling** — refine hover states, borders, shadows, radii, transitions. Use the existing token classes wherever possible; propose new tokens in `globals.css` if needed.
- **Interaction details** — improve dropdowns, popovers, drag-and-drop feedback, keyboard affordances. Keep shortcut semantics (`a`, `s`, `f`, `c`, `d`, `←`, `→`, `Esc`) intact.
- **Micro-animations** — subtle motion is welcome, but respect `prefers-reduced-motion` (the base CSS already disables it globally).

### What to avoid

- Adding any color outside the swatch grid / terminal preview
- Loading a third font family beyond display / UI / mono
- Introducing a CSS framework or UI library
- Adding heavy dependencies for simple effects (use Tailwind + inline styles)
- Breaking keyboard shortcuts or their input-focus guards
- Changing the token AST (`PromptToken` / `TokenKind`) — that's a breaking change for compilers and share URLs

### Suggested workflow for UI PRs

1. Open an **issue first** describing the direction (before/after screenshots or a mockup are ideal)
2. Wait for a thumbs-up from a maintainer so we can align on scope
3. Keep the diff focused — one cohesive change per PR
4. Include **before and after screenshots** at 1440px, 768px, and 375px in the PR description
5. Verify all three checks pass: `tsc --noEmit`, `build`, `lint`

---

## Guidelines that apply to every PR

### Code style

- **TypeScript strict** — no `any`, no `@ts-ignore`. If you truly need an escape hatch, explain why in a comment.
- **No unused imports** — `npm run lint` catches these
- **Functional components** — no class components
- **`"use client"` at the top of any file that uses state, effects, or browser APIs**
- **No `console.log`** in committed code

### Commits and PRs

- Use clear, imperative commit messages (`add elvish compiler`, not `added stuff`)
- **One cohesive change per PR** — don't bundle a shell addition with a UI refresh
- Reference related issues in the PR description (`Closes #42`)
- Include screenshots for UI changes
- Include the actual compiled output for shell additions

### Tests

There is currently no automated test suite. For shell additions, **manual verification** is required — include in your PR description:

- The tokens you used
- The generated config snippet from the Generated Config card
- Whether it works when pasted into the real shell (if you have it available)
- The Import round-trip: does pasting the generated config back into Import produce the same tokens?

---

## Submitting a pull request

1. **Fork the repo** and create a branch from `main`:

   ```bash
   git checkout -b feat/add-elvish-shell
   ```

2. **Make your change** following the relevant guide above

3. **Run all checks:**

   ```bash
   npx tsc --noEmit
   npm run build
   npm run lint
   ```

4. **Commit and push:**

   ```bash
   git add .
   git commit -m "feat(compilers): add Elvish shell support"
   git push origin feat/add-elvish-shell
   ```

5. **Open a PR** against `main` with:
   - A clear title (`feat(compilers): add Elvish shell support` or `style: refresh typography to Sora + DM Sans`)
   - A short description of what changed and why
   - Screenshots for UI changes
   - The manual verification notes for shell additions

6. **Respond to review feedback** — maintainers may ask for adjustments; that's normal and part of the process

Once approved and all checks pass, the PR will be merged.

### Commit message conventions

We loosely follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(compilers): add <shell> shell support`
- `feat(parser): recognize <shell> prompt syntax`
- `style: refresh typography / spacing / hover states`
- `fix(terminal): preserve token colors in echoed lines`
- `docs: update README with <shell> instructions`
- `refactor: extract <something> into a helper`

Not strictly enforced, but appreciated.

---

## Reporting bugs and requesting features

### Bug reports

Open an issue with:

- **What you expected** vs **what actually happened**
- **Steps to reproduce** (shell, tokens used, commands run)
- **Browser and OS**
- Screenshots or a share URL (copy from the Share button) whenever possible

### Feature requests

- For a **new shell**: check `src/data/shells.ts` first to confirm it isn't already supported. Then open an issue describing the shell (name, config path, how prompts work in it) so we can align on compiler behavior before you start.
- For a **UI/design direction**: open an issue with a rough sketch, reference links, or a description of the feel you want. Alignment before implementation saves everyone time.

---

## Questions?

Open a [GitHub Discussion](../../discussions) or an issue with the `question` label. We're happy to help you scope a contribution.

Thanks for making PS1 Prompt Studio better — happy prompt hacking! ⌘
```

---

## Notes

- The `../../discussions` link assumes GitHub Discussions is enabled on the repo — if not, swap it for a link to the issues page.
- The example shell ("Elvish") is real and worth considering as a genuine contribution — its prompt system is `set edit:prompt = { ... }`, which fits the existing compiler pattern cleanly.
- All three file/path references in the guide (`src/types/prompt.ts`, `src/data/shells.ts`, `src/lib/compilers/*.ts`, `src/lib/parser.ts`) match the actual project structure, so contributors won't be sent on a wild goose chase.
- The "contributing a UI / design change" section deliberately echoes the exact constraints you've been enforcing throughout the project (monochrome, no-bold, zero-backend, a11y) — so new contributors don't accidentally break those invariants in their first PR.