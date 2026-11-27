# TypeArabic

Write Arabic on a Latin keyboard. A modern successor to ArabicPad — same idea,
rebuilt for Windows, Linux and macOS.

ArabicPad taught a generation to type Arabic without an Arabic keyboard, then
stopped being maintained in 2011. TypeArabic keeps the phonetic key idea,
removes its two ambiguities, and adds the things a writing tool needs in 2026:
real typography, tabs, autosave, crash recovery, and a find/replace that ignores
harakat.

```
a b t  →  ابت
```

---

## What it does

**Typing**
- Conflict-free phonetic layout: `h` is ه, `H` is ح, `K` is خ — no double duty.
- Tanwin on Shift (`E I U`) instead of ArabicPad's ambiguous `ee ii uu`.
- Hamza carriers on Alt: `Alt+a` أ, `Alt+i` إ, `Alt+w` ؤ, `Alt+y` ئ.
- Jawi letters for Malay: چ ڠ ڤ ۏ ڬ ڽ, plus گ on `Alt+g`.
- Arabic punctuation (`?` → ؟), optional Arabic-Indic digits, tatweel.
- Marks stay attached to their letter and in canonical order.
- `Ctrl+Backspace` deletes a whole letter with its marks, never half a cluster.

**Layouts** — TypeArabic Phonetic (default) · ArabicPad Legacy (the exact 2011
table) · Buckwalter · Jawi · System keyboard. See [docs/keymaps.md](./docs/keymaps.md).
Rebind any key in the keyboard map, with conflict checks and JSON import/export.

**Learning** — a keyboard map sidebar that draws your physical QWERTY, switches
between base / Shift / Alt, searches by letter name or glyph, and flashes the key
you just pressed. Click any key to insert it. Toggle it with `Ctrl+Shift+K`; it
remembers whether you left it open.

**Documents** — tabs, autosave after 1.2 s of idle, atomic writes, a recovery
journal that offers unsaved work back after a crash, recent-file detection, and
unsaved-change prompts on tab close and window close.

**Search** — ignore harakat, unify ا/أ/إ/آ, unify ى/ي, treat ة as ه. Searching
`كتاب` finds `كِتَابٌ`. Regex mode is available and bounded.

**Typography** — Naskh or Amiri, 16–48 px, line-height 1.6–2.2, column width in
characters, RTL or LTR, typewriter mode, light and dark themes. The interface
itself has its own size setting (Normal / Large / Larger) for labels, panels and
the keyboard map.

**Files** — opens UTF-8, UTF-8 with BOM, UTF-16 LE/BE and Windows-1256 (with a
notice), preserves CRLF, and always saves UTF-8. Export as plain text or as a
self-contained HTML file with the font embedded.

**Transliteration** — type `madrasah`, press space, get مدرسة. Documented
conventions, one word at a time, no retroactive rewriting.

---

## Requirements

- Node 20 or newer (developed on Node 24)
- pnpm 10 or newer (`corepack enable` will pick up the pinned version)
- Rust 1.77 or newer with the platform toolchain
  - Windows: MSVC build tools + WebView2 runtime
  - macOS: Xcode command line tools
  - Linux: `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`

---

## Development

```bash
pnpm install
pnpm tauri dev
```

`pnpm dev` alone runs the interface in a browser. Typing, search, themes and
the keymap all work there; file open/save and crash recovery need the desktop
shell, so Save falls back to a download.

---

## Build

```bash
pnpm tauri build
```

Outputs an NSIS installer and MSI on Windows, AppImage and deb on Linux, and a
dmg on macOS, under `src-tauri/target/release/bundle`.

---

## Tests

```bash
pnpm test                                                   # Vitest: keymaps, marks, search, transliteration
cargo test --manifest-path src-tauri/Cargo.toml             # encoding detection, atomic write
pnpm test:e2e                                               # Playwright against the web build
```

Every layout is validated on every test run: two keys may not claim the same
Latin character, one physical key may not be defined twice, and no Arabic glyph
may be reachable from two keys.

---

## Architecture

```
src/core/          pure TypeScript, no DOM and no Tauri
  keymap/          layouts, resolver, validator
  arabic/          marks, clusters, normalisation, punctuation
  search/          normalisation-aware matching
  documents/       document store, autosave, recovery
  transliterate/   Latin → Arabic rules
  platform/        Tauri wrappers with browser fallbacks
src/components/    editor (CodeMirror 6), shell, panels
src/app/           wiring, commands, shortcuts
src-tauri/         Rust: file IO, encoding detection, atomic writes, recovery journal
```

Arabic logic is pure so it is unit-testable without a browser, and the editor
library can be replaced without touching document or keymap code.

Full plan: [docs/plan.md](./docs/plan.md). Design system: [docs/design.md](./docs/design.md).

---

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl+N` | New document |
| `Ctrl+O` | Open |
| `Ctrl+S` | Save |
| `Ctrl+Shift+S` | Save as |
| `Ctrl+W` | Close tab |
| `Ctrl+Tab` | Next tab |
| `Ctrl+F` | Find and replace |
| `Ctrl+Shift+K` | Keyboard map |
| `Ctrl+,` | Settings |
| `Ctrl+K` | Command palette |
| `Ctrl+/` | Shortcut list |
| `Ctrl+P` | Print |
| `Ctrl+Backspace` | Delete a letter with its marks |

`Ctrl` means `Cmd` on macOS.

---

## How it improves on ArabicPad 1.4

| ArabicPad 1.4 | TypeArabic |
| --- | --- |
| Windows only, last released 2011 | Windows, Linux, macOS |
| `h` mapped to both ح and ه | `h` → ه, `H` → ح |
| `ee` / `ii` / `uu` for tanwin | Shift+`E` / `I` / `U` |
| One document, no autosave | Tabs, autosave, recovery |
| Literal search only | Harakat-insensitive search and replace |
| No encoding control | UTF-8/UTF-16/Windows-1256 detection, always saves UTF-8 |
| 72 pt Arial on a blank window | Naskh/Amiri, 16–48 px, light and dark themes |
| No way to learn the layout | Interactive keyboard map with click-to-insert |
| Jawi letters on Shift only | Jawi layout preset, Jawi palette, transliteration |
| Portable ini holding the window position | Settings persisted per machine |

---

## Licence

MIT. Bundled fonts are OFL: IBM Plex Sans Arabic, Noto Naskh Arabic, Amiri.