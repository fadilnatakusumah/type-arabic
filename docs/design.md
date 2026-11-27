# Design

The visual system behind TypeArabic. Tokens live in `src/styles/tokens.css` and
`src/styles/base.css`; this file explains what they are for and why the
alternatives were rejected.

---

## Direction: modern manuscript

TypeArabic is a writing instrument. The reference is a printed Arabic page — ink
on paper, a generous column, a single gold rule — not a retro prop and not a
generic SaaS dashboard.

The one moment of boldness is the keyboard map: a physical QWERTY that lights up
the key you press. Everything else stays quiet so that the text is the loudest
thing on screen.

### Rejected

| Idea | Why not |
| --- | --- |
| Arabesque pattern wallpaper | Turns the writing surface into decoration and hurts legibility |
| Gradients and glassmorphism | Reads as a 2019 dashboard; adds nothing to reading |
| Letter-spacing on Arabic | Breaks the cursive joins — it is not a stylistic choice, it is a bug |
| Floating page card with a soft shadow | Nests boxes for no information gain; the column itself is the page |
| Pills for every control | Loses hierarchy — tabs, toggles and buttons should not look alike |

---

## Colour

Two palettes, one semantic role set. Every colour in the app is one of these
tokens; no component hard-codes a hex value.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--bg` | `#FBFAF7` | `#14171F` | Canvas behind everything |
| `--surface` | `#FFFFFF` | `#1B1F29` | Inputs, modals, tabs |
| `--raised` | `#F5F3EE` | `#222732` | Hover, pressed, segmented track |
| `--ink` | `#14161A` | `#E9E6DE` | Body text and glyphs |
| `--quiet` | `#6B6C74` | `#9AA0AE` | Secondary text, labels, status |
| `--lapis` | `#1E3A8A` | `#7FA0D8` | Primary action, focus ring, selection accent |
| `--lapis-soft` | `#DFE6F7` | `#26314A` | Active navigation state |
| `--gold` | `#B98A2E` | `#D6B25E` | Caret, active key, unsaved dot |
| `--line` | `#E3DFD6` | `#2A2F3A` | Hairline borders |
| `--danger` | `#A3341F` | `#E08A76` | Errors, destructive hover |
| `--selection` | `#DBE3F7` | `#2C3B5C` | Text selection in the editor |

Gold is reserved: it means "this is where you are" (caret, active key) or "this
is not saved yet" (the dirty dot). Using it for decoration would destroy that
meaning, so it never appears as a background fill or a border on a static
element.

Lapis and gold both pass 4.5:1 against their canvas in both themes at the sizes
they are used.

---

## Type

| Face | Role | Weights bundled |
| --- | --- | --- |
| IBM Plex Sans Arabic | Interface: labels, buttons, panel text | 400, 500, 600 |
| Noto Naskh Arabic | Default editor face | 400, 700 |
| Amiri | Alternate editor face | 400, 700 |

Arabic + Latin subsets only, shipped as woff2 with woff fallback. The wordmark is
an SVG lockup rather than live text, so no display face is needed.

### Scale

Every step is multiplied by `--ui-scale`, which the **Interface size** setting
writes onto `:root`. One custom property resizes labels, panels, the status bar
and the drawn keyboard together, so nothing drifts out of proportion.

| Token | Size at 1.0 | Use |
| --- | --- | --- |
| `text-micro` | 12 px | Status bar, hints, key labels |
| `text-xs` | 13 px | Panel body, controls |
| `text-sm` | 14 px | Panel headings, tab labels |
| `text-base` | 15 px | Interface body |
| `text-lg` | 17 px | Section titles |
| `text-xl` | 21 px | Default editor size |
| `text-2xl` | 28 px | Modal titles |

Interface size offers **Normal (1.0)**, **Large (1.15, the default)** and
**Larger (1.3)**. The default is not 1.0 because the Latin key labels under the
Arabic glyphs in the keyboard map were unreadable at 11 px — the smallest step
in the scale is the one that carries the most information.

The keyboard map's key height is `calc(40px * var(--ui-scale))` for the same
reason: a fixed 40 px box cannot hold a 19.5 px glyph plus a 15 px label once the
scale grows.

Editor typography is separate and unaffected by this setting — it is a property
of the document, not the chrome.

Editor typography is a property of the document, not the chrome: size 16–48 px,
line-height 1.6–2.2, column width 40–100 characters. The defaults — 21 px, 1.9,
72 ch — come from Arabic needing more leading than Latin at the same size, since
marks sit above and below the baseline.

Two deliberate rules:

- No letter-spacing anywhere in Arabic text.
- No all-caps Latin labels. `text-micro` with 500 weight is quiet enough without
  shouting.

---

## Layout

```
┌──────────────────────────────────────────────────────────────────┐
│ TitleBar 40px  ◆ TypeArabic                        — □ ✕         │
├──────┬─────────────┬───────────────────────────┬─────────────────┤
│ Rail │ Side panel  │ TabBar                    │ Keyboard map    │
│ 52px │ 360px       ├───────────────────────────┤ 400px           │
│      │ (optional)  │                           │ (optional)      │
│      │             │   column 72ch, centred    │  q w e r t y    │
│      │             │   النص العربي             │  ا ب ت ...      │
│      │             │                           │                 │
├──────┴─────────────┴───────────────────────────┴─────────────────┤
│ StatusBar 28px   layout | 1:1 | 320 chars | utf-8 | ...          │
└──────────────────────────────────────────────────────────────────┘
```

The editor column is `max-width: var(--editor-width)` with `margin: 0 auto`, so
the canvas itself is the page. There is no card, no border, no shadow around the
text.

### Two docks, two jobs

| Dock | Side | Contents | Lifetime |
| --- | --- | --- | --- |
| Tools | Left, 360 px | Marks, find/replace, settings | Transient — open, use, close |
| Keyboard map | Right, 400 px | The layout reference | Persistent — leave it open while writing |

The keyboard map sits on the right because it is a reference you keep beside the
text, not a tool you open and dismiss. That placement is also what makes
flash-on-type work: in a modal you cannot type into the document, so the key
never lights up. As a sidebar it teaches the layout while you use it.

It collapses to zero width with a 150 ms transition, toggled from the rail or
`Ctrl+Shift+K`, and the open state is persisted — a reference you left open
should still be open next launch. The collapsed panel is `inert` rather than
`aria-hidden`, because it still contains focusable buttons.

The number row is omitted from the drawn keyboard: digits pass through in every
layout unless Arabic-Indic mode is on, so those keys would only ever be disabled.
Dropping them buys the width the letter rows need at 400 px.

---

## Motion

| Element | Duration | Easing |
| --- | --- | --- |
| Hover, focus, colour changes | 120 ms | `ease-out` |
| Panel and tab transitions | 160 ms | `ease-out` |
| Keymap flash | 220 ms | `ease-out` |

That is the whole system. There is no page-load animation and no entrance
sequence on panels — a tool that animates when you open it is a tool that wastes
your time.

`prefers-reduced-motion` collapses every transition to 0.01 ms in `base.css`, so
nothing depends on remembering to guard an animation.

The keymap flash is the one exception to "quiet chrome": a 220 ms gold ring on
the key that was just pressed. It is the app teaching its own layout, which is
worth the attention.

---

## Components

All primitives are in `src/components/ui`; panels compose them.

| Component | Notes |
| --- | --- |
| `IconButton` | 32 px target, always labelled, native tooltip, `aria-pressed` when toggleable |
| `Modal` | Radix Dialog: focus trap, Escape, labelled by its title |
| `Panel` (in `PanelHost`) | Docked 360 px column beside the rail |

Shared conventions:

- Focus is always visible: `outline: 2px solid var(--lapis)` with a 2 px offset.
- Disabled controls keep their contrast but drop to 40% opacity.
- Empty states say what to do next ("Type to search"), not how the feature works.
- Errors state what happened and what to do; they never apologise.

---

## Writing style

Sentence case. Verbs keep the same name through a flow: the button that says
**Save** produces the toast "Saved". No exclamation marks. No "Oops".

Panel copy explains the consequence, not the mechanism:

- Good: "Harakat are ignored by default, so searching كتاب finds كِتَاب."
- Bad: "This toggle enables diacritic normalization."

---

## Accessibility floor

- WCAG 2.2 AA contrast for text and controls in both themes.
- Every action reachable from the keyboard; every panel has a shortcut.
- `aria-live` on the find/replace count and the toast stack.
- The editor keeps CodeMirror's own screen-reader surface; nothing overrides it.
- `prefers-reduced-motion` honoured globally rather than per component.