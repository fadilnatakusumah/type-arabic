# TypeArabic — Implementation Plan

Status: **v0.1 implemented.** Typing, layouts, tabs, save/autosave/recovery,
search, keymap panel, custom keymaps, themes, typography, export and
transliteration are built and tested. See *Implementation status* at the end.
Revised: rev 2 (2026-11-27). Revision notes in *Changes from rev 1* at the end.

---

## TL;DR

Build a Tauri 2 + React 19 + TypeScript desktop editor whose editing surface is CodeMirror 6,
with a pure TypeScript Arabic input engine (layered, conflict-free phonetic keymap), a
manuscript-inspired design system, document tabs with autosave/recovery, diacritic-insensitive
search, a signature visual keymap panel, and cross-platform packaging.

De-risk RTL caret behavior in CodeMirror with a Phase 0 spike **before** building features.
Ship in three tagged releases, not one.

---

## 1. Context

### 1.1 Why this exists

ArabicPad (v1.4, 2011, Windows freeware) is a plain-text editor for people who write Arabic on a
non-Arabic keyboard. It remaps QWERTY so each key's letter sound hints at the Arabic letter
(`a` → ا, `b` → ب, `t` → ت). It has been unmaintained for over a decade, is Windows-only, uses a
72pt Arial default on an unadorned Win32 window, and carries known keyboard defects.

TypeArabic rebuilds that idea for Windows, Linux and macOS with modern typography, real document
handling, and a layout that can be learned rather than memorized.

### 1.2 Reference behavior to preserve

- Phonetic Latin→Arabic key mapping, including harakat and the Jawi extras used in Malaysia.
- A small, fast, portable text editor — open, type, save.
- Non-Arabic-keyboard first: no OS Arabic keyboard or RTL language pack required.

### 1.3 Audiences (all three, confirmed)

| Audience | What they need |
| --- | --- |
| Non-Arabic speakers (Indonesia/Malaysia) | Phonetic layout, Jawi letters, familiar conventions, ID localization later |
| Global learners of Arabic | Visible keymap, letter forms, transliteration, diacritics |
| Native Arabic writers | Typographic quality, diacritic search/normalization, mixed bidi text, system-keyboard passthrough |

### 1.4 ArabicPad defects to fix

- `h` maps to **both** ح and ه (PHP-style split: lowercase `h` → ح, uppercase `H` → ه in the
  original; ambiguous either way).
- Doubled-letter digraphs `ee` / `ii` / `uu` for tanwin are ambiguous with real doubled letters and
  break undo/redo granularity.
- No search beyond literal match; harakat make any find brittle.
- No tabs, no autosave, no recovery.
- Windows-1256-era files open as mojibake with no encoding control.

---

## 2. Product decisions

| Area | Decision |
| --- | --- |
| Runtime | **Tauri 2** (Electron rejected: ~10x installer size, no toolchain advantage) |
| Editor | **CodeMirror 6** (gated by Phase 0 spike) |
| UI stack | React 19, TypeScript strict, Vite, Tailwind v4 utilities + token CSS |
| Components | Radix primitives (dialog, dropdown, tooltip, tabs) |
| State | Zustand |
| Tests | Vitest (units), Playwright + axe (e2e) |
| Fonts | IBM Plex Sans Arabic (UI), Noto Naskh Arabic (editor default) — bundled, OFL |
| Default layout | New conflict-free phonetic; ArabicPad Legacy selectable |
| UI language | English in MVP (i18n keys from day one); Indonesian in v0.3 |
| Save format | Always UTF-8 (BOM optional); legacy encodings converted only on explicit command |

### 2.1 Design skill usage

- **Primary:** `frontend-design` (art direction process, anti-cliché rules) and `ui-ux-pro-max`
  (palettes, font pairings, UX guidelines) — both available locally.
- **Not used as token source:** `taste-skill` targets marketing/landing pages (heroes, scroll
  scenes, photography). Only its discipline of verifying output in a real browser is borrowed,
  into the Playwright gate.
- **Optional reference:** a `typeui` style skill (`editorial`, `refined`) may inform layout, never
  supply tokens.

---

## 3. Art direction — "Lapis & gold-leaf on ivory"

Modern manuscript, not a retro prop. Display type and ornament come from Arabic calligraphy;
the interface stays restrained and flat.

**Palette (light)**

| Token | Hex | Role |
| --- | --- | --- |
| `--bg` | `#FBFAF7` | Canvas ivory |
| `--surface` | `#FFFFFF` | Page card |
| `--ink` | `#14161A` | Body text |
| `--lapis` | `#1E3A8A` | Selection, primary action, focus ring |
| `--gold` | `#B98A2E` | Caret, active key, accent rules |
| `--line` | `#E3DFD6` | Hairline borders |

**Palette (dark)**

| Token | Hex | Role |
| --- | --- | --- |
| `--bg` | `#14171F` | Canvas |
| `--surface` | `#1B1F29` | Page card |
| `--ink` | `#E9E6DE` | Body text |
| `--lapis` | `#7FA0D8` | Selection, focus ring |
| `--gold` | `#D6B25E` | Caret, active key |
| `--line` | `#2A2F3A` | Borders |

**Typography**

- UI: **IBM Plex Sans Arabic** — one family, weights 400/500/600 only (bundled subset).
- Editor: **Noto Naskh Arabic**, 400/700. Amiri available as an opt-in alternate in v0.2.
- Wordmark: SVG star lockup, not live text — no Reem Kufi dependency.
- Type scale: 11 / 12 / 13 / 15 / 17 / 21 / 28. Editor default 21px, line-height 1.9,
  page width max 72ch (Arabic Naskh needs the extra leading).

**Layout**

```
┌──────────────────────────────────────────────────────┐
│ TitleBar 40px   ● TypeArabic        — □ ✕            │
├────┬─────────────────────────────────────────────────┤
│Rail│  TabBar   [doc 1 ●] [doc 2]                     │
│52px├─────────────────────────────────────────────────┤
│    │      ┌───────────────────────────────┐          │
│    │      │  page card (max 72ch, center) │          │
│    │      │        النص العربي            │          │
│    │      └───────────────────────────────┘          │
├────┴─────────────────────────────────────────────────┤
│ StatusBar 28px   عبد  |  1:1  |  Naskh 21  | Saved 14:02 │
└──────────────────────────────────────────────────────┘
```

**Signature element:** the keymap panel is a drawn physical QWERTY keyboard that flashes the key
matching the character just typed, and accepts clicks to insert. It is the one place that carries
boldness; everything else stays quiet.

**Anti-patterns to avoid** (per `frontend-design`): gradient washes, arabesque wallpaper,
letter-spacing on Arabic (breaks joining), pill-shaped everything, ALL-CAPS eyebrows, identical
rounded cards with uniform shadows, animated editor text.

**Motion:** 160ms `ease-out` standard; panel slide and palette use CSS transitions plus
`@starting-style`; one 120ms app fade after fonts load. No animation on editor text.
`prefers-reduced-motion` removes all of it.

---

## 4. Keymap design

### 4.1 Engine rules

- Declarative layered layouts: `base` / `shift` / `alt`, stored as data, validated at load.
- **Resolution rule:** no modifier → resolve by `event.key` (respects the user's OS layout);
  modifier held → resolve by `event.code` (physical key, fixes macOS Option composition such as
  Option+a → å); "physical key positions" setting resolves everything by `code` (AZERTY, Dvorak).
- Never intercept `Ctrl`/`Cmd` combinations.
- Ignore input while `event.isComposing` (IME safety).
- Modifier marks inserted with a composed Arabic letter merge into one cluster (see §4.3).

### 4.2 TypeArabic Phonetic (default)

Base (nothing held):

| Key | Char | Key | Char | Key | Char | Key | Char |
| --- | --- | --- | --- | --- | --- | --- | --- |
| a | ا | b | ب | t | ت | Z | ث |
| j | ج | h | ه | H | ح | K | خ |
| d | د | D | ذ | r | ر | z | ز |
| s | س | S | ش | c | ص | C | ض |
| p | ط | P | ظ | ' | ع | g | غ |
| f | ف | q | ق | k | ك | l | ل |
| m | م | n | ن | w | و | y | ي |
| Y | ى | T | ة | x | ء | A | ٰ |

Marks:

| Key | Char | Name |
| --- | --- | --- |
| e | َ | fatha |
| i | ِ | kasra |
| u | ُ | damma |
| o | ْ | sukun |
| v | ّ | shadda |
| ~ | ٓ | maddah |
| < | ٔ | hamza above |
| > | ٕ | hamza below |

Shift = tanwin (no doubled letters):

| Key | Char | Name |
| --- | --- | --- |
| E | ً | fathatan |
| I | ٍ | kasratan |
| U | ٌ | dhammatan |

Alt = hamza carriers:

| Key | Char |
| --- | --- |
| Alt+a | أ |
| Alt+i | إ |
| Alt+w | ؤ |
| Alt+y | ئ |
| Alt+Shift+a | آ |

Jawi on free shift keys:

| Key | Char | Name |
| --- | --- | --- |
| Shift+J | چ | cha |
| Shift+G | ڠ | nga |
| Shift+F | ڤ | pa |
| Shift+V | ۏ | va |
| Shift+X | ڬ | gaf |
| Shift+N | ڽ | nya |

Extras:

- `_` → tatweel `ـ` (except when adjacent to a digit, per ArabicPad's smart bypass).
- Arabic punctuation setting: `?` → ؟, `,` → ،, `;` → ؛, `%` → ٪. Digits stay Western unless
  Arabic-Indic mode is enabled.
- Superscript alif `ٰ` on `A`, subscript alif `ٖ` on `Alt+a` in the Quranic extras set.

### 4.3 Harakat composition rules

- Marks attach to the preceding base letter; typed before any letter, they are inserted literally.
- Canonical order enforced (shadda before the vowel, hamza before a mark):
  `base → shadda → vowel/tanwin → sukun → hamza above/below`.
- Inserting a vowel onto a letter already carrying tanwin upgrades tanwin to the matching single
  vowel rather than stacking (`ً` + kasra → `ٍ`).
- Backspace deletes marks one at a time; `Ctrl/Cmd+Backspace` deletes the whole cluster
  (base + attached marks) as one grapheme.

### 4.4 Presets

| Preset | Purpose |
| --- | --- |
| TypeArabic Phonetic | Default; conflict-free |
| ArabicPad Legacy | Exact 2011 table including `h`/`H` split and `ee`/`ii`/`uu` sequences — for migration |
| Buckwalter | ASCII transliteration scheme for interchange and tooling |
| Jawi | Malay-focused subset surfaced first |
| System keyboard | Passthrough, for users who enable the OS Arabic layout |

---

## 5. Architecture

```
┌────────────────────────────────────────────────────────────┐
│ React shell                                                │
│  TitleBar · Rail · TabBar · StatusBar · Panels · Toasts    │
├────────────────────────────────────────────────────────────┤
│ CodeMirror 6 editor surface                                │
│  compartments: direction · theme · font · input mode       │
├────────────────────────────────────────────────────────────┤
│ Core (pure TypeScript, no DOM, no Tauri)                   │
│  keymap/  arabic/  search/  documents/  transliterate      │
├────────────────────────────────────────────────────────────┤
│ Platform layer (src/core/platform)                         │
│  files · settings · fonts · clipboard                      │
│  Tauri invoke  ──or──  web fallback (dev/browser mode)     │
├────────────────────────────────────────────────────────────┤
│ Rust (src-tauri)                                           │
│  read/write text · encoding detection · atomic save        │
│  font enumeration (fontdb) · dialogs · window state        │
└────────────────────────────────────────────────────────────┘
```

**Why this split:** all Arabic logic is pure and unit-tested without a browser; the editor library
can be swapped (§Phase 0) without touching document or keymap code; the web fallback keeps the app
runnable with plain `pnpm dev` for design work and Playwright.

### 5.1 Repository layout

```
type-arabic/
├─ docs/
│  ├─ plan.md          ← this file
│  ├─ keymaps.md       ← layout decisions + conflict table (step 0)
│  └─ design.md        ← tokens, type, motion rules (step 0)
├─ src/
│  ├─ core/
│  │  ├─ keymap/{engine.ts,layouts/,validate.ts}
│  │  ├─ arabic/{marks.ts,clusters.ts,normalize.ts,punctuation.ts}
│  │  ├─ search/queryBuilder.ts
│  │  ├─ documents/{documentStore.ts,autosave.ts,recovery.ts}
│  │  ├─ transliterate/{transliterate.ts,rules.ts}
│  │  └─ platform/{files.ts,settings.ts,fonts.ts,clipboard.ts}
│  ├─ components/
│  │  ├─ editor/{Editor.tsx,editorTheme.ts,arabicInput.ts}
│  │  ├─ panels/{KeymapPanel,MarksPalette,FindReplace,CommandPalette,SettingsSheet,Onboarding}.tsx
│  │  └─ shell/{TitleBar,Rail,TabBar,StatusBar,Toast}.tsx
│  ├─ styles/{tokens.css,base.css,editor.css}
│  ├─ i18n/strings.ts
│  └─ app/{App.tsx,commands.ts}
├─ src-tauri/
│  ├─ src/{lib.rs,files.rs,fonts.rs,window.rs}
│  ├─ tauri.conf.json
│  ├─ capabilities/default.json
│  └─ Cargo.toml
├─ tests/*.test.ts
├─ e2e/editor.spec.ts
└─ README.md
```

---

## 6. Steps

Releases: **v0.1** = Phases 0–4 · **v0.2** = Phases 5–7 · **v0.3** = Phase 8.
v0.1 is the first release people can actually type in; feedback from it shapes the rest.

### Step 0 — Repo conventions (no code)

0. Create `docs/plan.md` (this file), `docs/keymaps.md` (layout decisions + conflict table),
   `docs/design.md` (tokens, type, motion rules), and `README.md` stub.

### Phase 0 — De-risk spike (blocks everything)

1. Scaffold at the workspace root with `npm create tauri-app@latest` (React + TS), identifier
   `com.typearabic.app`, product name `TypeArabic`. Enable strict TS, ESLint, Vitest.
2. Add CodeMirror 6 with `dir="rtl"`, line wrapping, `drawSelection`. Verify: typing, caret and
   selection across harakat clusters, mixed Arabic/Latin bidi lines, a 100k-char document, and no
   IME interference.
3. Add Rust commands `read_text_file` / `write_text_file` plus the dialog plugin. Round-trip UTF-8,
   UTF-16 LE/BE and windows-1256 correctly.
4. **Gate:** RTL caret/selection must be visually correct on Windows and Linux. If it is not,
   replace CodeMirror with a plain textarea implementation **now** (a swap, not a dual engine) and
   report before continuing. Do not build an `EditorEngine` abstraction unless this gate fails.

### Phase 1 — Design system & shell *(v0.1)*

5. `tokens.css` with light/dark tokens; Fontsource imports for the two bundled fonts (selected
   weights only); base typography; star logomark SVG; generate app icons with `npx tauri icon`.
   *Depends on 1.*
6. Shell: custom slim title bar (`data-tauri-drag-region`, macOS traffic-light overlay), icon rail,
   panel host, centered page card, status bar. Radix dialog/dropdown/tooltip/tabs. Visible focus
   rings, reduced-motion handling. *Depends on 1.*
7. Settings store (Tauri store plugin with web fallback), theme light/dark/system, window geometry
   restore. *Depends on 6.*

### Phase 2 — Arabic engine + editor *(v0.1)*

8. Pure keymap engine (`resolveKey`) with layer selection and modifier rules, plus layout data and
   a conflict validator. Ship phonetic + ArabicPad Legacy + system passthrough. *Depends on 4.*
9. Harakat module: mark metadata, canonical order, tanwin upgrade, smart insertion, cluster-aware
   backspace, tatweel and punctuation, Arabic-Indic digit conversion command. *Parallel with 8.*
10. CodeMirror integration: compartments for direction/theme/font/input mode; highest-precedence
    input handler; update listener feeding debounced metrics; dirty tracking. *Depends on 8, 9.*
11. Vitest suite: every mapping unique and reachable; ArabicPad parity table; mark ordering;
    cluster deletion; punctuation rules; `event.code` vs `event.key` resolution.

### Phase 3 — Documents *(v0.1)*

12. Document store: one immutable `EditorState` per document, tab bar with dirty dots, switching
    preserves selection and scroll. *Depends on 10.*
13. New/Open/Save/Save As, recent files, encoding detection (BOM → strict UTF-8 → windows-1256),
    status-bar encoding picker with preview, line-ending preservation, drag-and-drop, unsaved-change
    prompts on tab close and window close. *Depends on 12.*
14. Autosave at 1.2s idle with atomic temp+rename writes; crash-recovery journal; session restore;
    "Saved HH:MM" status. *Depends on 13.*
15. Rust tests: encoding detection, atomic write, recovery-file lifecycle.

### Phase 4 — Signature panels & search *(v0.1 → release v0.1)*

16. Keymap panel: drawn QWERTY with layer switcher, letter name / isolated-medial-final forms /
    transliteration, search, click-to-insert, flash-on-type, "coming from ArabicPad" toggle.
    *Depends on 8.*
17. Harakat and extras palette: core marks, Quranic extras, Jawi, Arabic punctuation, invisible
    characters, with hover key hints. *Depends on 9.*
18. Find & replace: restyled CodeMirror search with ignore-harakat and normalize
    alef/ya/ta-marbuta toggles compiled into a generated regex; regex mode; replace-all warning
    when normalization alters matched text. *Depends on 10.*
19. Command palette (`Ctrl/Cmd+K`) and shortcuts overlay; all actions registered in one command
    registry. *Depends on 6.*

**Release v0.1** — typing, tabs, save/autosave/recovery, search, keymap panel, themes.

### Phase 5 — Layouts & customization *(v0.2)*

20. Buckwalter and Jawi presets as data; per-layout help table. *Depends on 8.*
21. Custom keymap editor: press-a-key rebinding, conflict validation, reset, import/export JSON,
    persisted per user. *Depends on 20.*
22. First-run layout choice (ArabicPad vs new) stored in settings. *Depends on 21.*

### Phase 6 — Typography, bidi, export *(v0.2)*

23. Bundled font picker, size 16–48, line-height 1.6–2.2, page width, alignment right/center,
    document direction toggle, focus/typewriter mode, show-invisibles decorations. *Depends on 10.*
24. Copy menu: plain, strip diacritics, HTML, bidi-isolated (FSI/PDI); insert RLM/LRM.
    *Depends on 23.*
25. Export: TXT (UTF-8, BOM optional), self-contained HTML with embedded woff2 and print CSS, print
    via the webview where available. Export never mutates the document. *Depends on 23.*
26. Contrast QA for caret, selection and every panel in both themes.

### Phase 7 — Transliteration mode *(v0.2 → release v0.2)*

27. `transliterate.ts`: greedy digraph rules, word-commit on space/enter/punctuation
    (deliberate simplification, marked with a `ponytail:` note), live status-bar preview, read-only
    rules JSON, `TR` badge. Tests for `sh/kh/th/dh/gh/aa/3/'` and the final-`ah`→ة convention.
    Insert-mode only; no retroactive conversion. *Depends on 10.*

**Release v0.2** — custom keymaps, typography controls, export, transliteration.

### Phase 8 — Polish & ship *(v0.3)*

28. Onboarding sheet (layout + theme + "type a b t → ابت"), empty state, letter-forms reference,
    microcopy pass. *Depends on 22, 27.*
29. Accessibility and performance: axe in Playwright, keyboard-only walkthrough, contrast,
    reduced motion, 100k-char latency under 16ms per keystroke, startup under 1.5s.
    *Depends on 26.*
30. Packaging: NSIS + MSI, AppImage + deb, dmg; minimum window 720×480; README and user guide
    (a modern successor to ArabicPad's readme); GitHub Actions matrix via `tauri-action`.
    *Depends on 29.*
31. System font enumeration via Rust `fontdb`; Indonesian UI; signed builds and auto-update;
    optional spellcheck, PDF export, portable-mode flag.

**Release v0.3** — polish, packaging, localization, signed builds.

---

## 7. Cross-cutting rules

### 7.1 Encoding safety

- Opening a file never rewrites it. Detection order: BOM → strict UTF-8 → windows-1256.
- The detected encoding appears in the status bar and can be overridden with a live preview.
- **Saving always writes UTF-8** (BOM optional). Converting a legacy file is an explicit command
  that shows a notice — never a silent re-save, which is the classic path to mojibake data loss.
- Line endings are preserved on save.

### 7.2 Search safety

- Generated normalization regexes are disabled above ~64 characters of query text.
- Optional-mark runs are capped so backtracking cannot blow up.
- Verified against 100k-char documents with 20k harakat.

### 7.3 Text integrity

- Backspace and cursor movement operate on grapheme clusters, never split a base letter from its
  marks.
- Autosave writes to a temp file and renames atomically; a crash never leaves a half-written file.

### 7.4 Accessibility

- Full keyboard operation for every action; visible focus rings at all times.
- Contrast meets WCAG 2.2 AA in both themes, including the caret and selection highlight.
- `prefers-reduced-motion` disables all shell motion.

---

## 8. Verification

1. `pnpm tauri dev` — `a b t` → ابت; `madrasah` → مدرسة in transliteration mode; backspace
   through a shadda+fatha cluster deletes marks one at a time; a mixed Arabic/English URL line keeps
   the caret sane.
2. `pnpm test` — keymap, marks, normalization, transliteration and punctuation suites pass.
3. `cargo test --manifest-path src-tauri\Cargo.toml` — encoding and atomic-save tests pass.
4. `pnpm test:e2e` — click-to-insert from the keymap, search "كتاب" finds "كِتَاب", theme
   persists across restart, axe scan clean, no console errors.
5. `pnpm tauri build` — installer under 20 MB; open a Windows-1256 legacy file, save, reopen;
   kill the process mid-edit and confirm the recovery offer.
6. Screenshot review at 1440×900, 1024×700 and 760×600 against tokens; reduced-motion and
   keyboard-only passes.
7. CI artifacts from Windows, Linux and macOS run the same script. Linux WebKitGTK Arabic shaping is
   checked with bundled fonts only (no system font fallback).

---

## 9. Risks

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| CodeMirror RTL caret/selection defects | Medium | Phase 0 spike; fallback is a textarea swap behind the same document store |
| WebKitGTK Arabic shaping differs on Linux | Medium | Bundle fonts; CI smoke test with fonts only; document known gaps |
| Generated search regex catastrophic backtracking | Low–Medium | Length cap, bounded optional-mark runs, large-document tests |
| Transliteration produces wrong Arabic | High (inherent) | Insert-mode only, word-commit, documented conventions, editable rules later |
| Bundled fonts inflate installer | Low | Two families, subset weights, woff2 |
| Legacy users lose a familiar layout | Low | ArabicPad Legacy preset ships in v0.1 |

---

## 10. Explicitly out of scope

Rich text or Markdown, kashida justification, letter-spacing (breaks Arabic joining), cloud sync,
accounts, collaborative editing, mobile, spellcheck in MVP, PDF export in MVP.

---

## 11. Open questions (not blocking v0.1)

1. Signing and notarization certificates — needed before wide distribution; recommend shipping
   unsigned v0.1 with documented SmartScreen/Gatekeeper steps.
2. Indonesian localization priority — English MVP with i18n keys; ID in v0.3 unless early users ask.
3. Transliteration conventions (final ta marbuta, short vowels) — documented defaults now,
   user-editable rules later.

---

## Changes from rev 1

1. Ship in three tags (**v0.1 / v0.2 / v0.3**) instead of one, so typing feedback arrives early.
2. Dropped the `motion` dependency — CSS transitions, `@starting-style` and View Transitions cover
   the same effects.
3. Bundle **two** fonts, not four: IBM Plex Sans Arabic (UI) and Noto Naskh Arabic (editor). The
   wordmark is an SVG lockup, so Reem Kufi is unnecessary; Amiri and system fonts are opt-in extras.
4. Encoding policy made explicit: save always UTF-8, legacy conversion only as an explicit command
   with a notice (§7.1).
5. Input resolution reduced to one rule with a `code`-based fallback, plus a "physical key
   positions" setting (§4.1).
6. Phase 0 fallback is a swap, not a dual engine.
7. Search regex safety limits added (§7.2).
8. Transliteration limited to insert-mode, word-commit, read-only rules in v0.2.
9. Docs are written into the project (`docs/`) instead of living only in a design folder.
---

## Implementation status (2026-11-27)

Everything below is built, typechecked, unit-tested and covered by the e2e suite.

| Area | State |
| --- | --- |
| Tauri 2 shell, custom title bar, window state | Done |
| Rust file IO: UTF-8 / UTF-16 LE+BE / windows-1256 detection, atomic write, recovery journal | Done, 7 Rust tests |
| Keymap engine: character resolution, physical fallback, Alt layers, digraphs | Done |
| Layouts: Phonetic, ArabicPad Legacy, Buckwalter, Jawi, System | Done, validated |
| Custom keymaps: rebind, validate, reset, import/export JSON | Done |
| Marks: canonical ordering, cluster-aware delete, tatweel, punctuation, digits | Done |
| Editor: CodeMirror 6, RTL, compartments, search highlights, placeholder | Done |
| Documents: tabs, dirty state, autosave, crash recovery, unsaved prompts | Done |
| Search: harakat-insensitive, alef/ya/ta-marbuta unification, regex, replace | Done |
| Panels: keymap, marks, find/replace, settings, command palette, shortcuts | Done |
| Typography: Naskh/Amiri, size, leading, width, alignment, direction, typewriter | Done |
| Export: TXT, self-contained HTML with embedded font, print | Done |
| Transliteration: digraphs, Arabizi, Jawi, word exceptions | Done |
| Themes: light, dark, system | Done |
| First-run layout choice | Done |
| Tests | 63 unit, 8 e2e, 7 Rust |

### Deviations from the plan

1. **Print uses a hidden iframe**, not the webview's native print dialog. Tauri 2
   exposes no portable print command, and WebView2/WKWebView only offer it from
   the host. One code path on all three platforms beats three.
2. **Settings persist through zustand + localStorage**, not the Tauri store
   plugin. The plugin added a dependency and a capability for a key-value store
   the webview already has; the browser preview now shares the same code path.
3. **The keyboard map is a right sidebar**, not a modal. It is a reference you
   leave open while writing, and as a sidebar the flash-on-type feedback actually
   works — in a modal you cannot type into the document. It collapses to zero
   width and its open state persists.
4. **`motion` was not needed.** CSS transitions cover every animation in the
   design system, as planned in rev 2.
5. **Custom keymaps and first-run choice shipped in v0.1**, ahead of the v0.2
   schedule, because the keymap panel already had the data model they needed.

### Not yet done

- System font enumeration (`fontdb`) — bundled Naskh and Amiri only.
- Indonesian UI strings — English only, with no i18n layer yet.
- Signed builds, notarization, auto-update.
- Spellcheck, PDF export, portable-mode flag.
