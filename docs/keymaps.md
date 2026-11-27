# Keymaps

Every key this app recognises, and the reasoning behind it. The plan's
requirements live in [plan.md](./plan.md); this file is the reference a
contributor needs when adding a layout.

---

## Why the mapping is by character, not by position

A phonetic layout works only if the key you press is the one with the letter
whose *sound* you know. On a US keyboard that is the QWERTY position. On AZERTY
the physical positions are different, so pressing the key labelled `A` gives `q`.

TypeArabic resolves by the **character the key produces** (`KeyboardEvent.key`),
so the letter you see on your keycaps is the letter that gets transliterated.
For people who want the original physical positions — Dvorak, AZERTY, or muscle
memory from a US keyboard — the **Physical key positions** setting switches
resolution to `KeyboardEvent.code`.

Alt layers always resolve by `code`. macOS turns Option+a into `å`, so the
produced character cannot identify the key there.

Guard rails:

- `Ctrl` / `Cmd` combinations are never intercepted.
- `AltGr` is never intercepted — it types characters, and swallowing it breaks
  European layouts.
- Input is ignored while `event.isComposing` is true, so an IME keeps working.

---

## TypeArabic Phonetic (default)

Designed to remove ArabicPad's two ambiguities: `h` for both ح and ه, and
`ee` / `ii` / `uu` for tanwin.

### Letters — unshifted

| Key | Letter | Name | Key | Letter | Name | Key | Letter | Name |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a | ا | alif | s | س | sin | z | ز | zay |
| b | ب | ba | d | د | dal | x | ء | hamza |
| t | ت | ta | f | ف | fa | c | ص | sad |
| j | ج | jim | g | غ | ghayn | v | ّ | shadda |
| h | ه | ha | k | ك | kaf | n | ن | nun |
| q | ق | qaf | l | ل | lam | m | م | mim |
| w | و | waw | y | ي | ya | ' | ع | ayn |
| r | ر | ra | p | ط | ta emphatic | | | |

### Letters — Shift

| Key | Letter | Name |
| --- | --- | --- |
| H | ح | ha (pharyngeal) |
| K | خ | kha |
| S | ش | shin |
| D | ذ | dhal |
| C | ض | dad |
| P | ظ | zha |
| Z | ث | tha |
| T | ة | ta marbuta |
| Y | ى | alef maksura |
| A | ٰ | superscript alif |

Shift on a letter that has no shifted glyph still produces that letter, so
`Shift+B` is ب rather than a Latin `B`.

### Marks — unshifted

| Key | Mark | Name | Key | Mark | Name |
| --- | --- | --- | --- | --- | --- |
| e | َ | fatha | o | ْ | sukun |
| i | ِ | kasra | `~` | ٓ | maddah |
| u | ُ | damma | `<` | ٔ | hamza above |
| v | ّ | shadda | `>` | ٕ | hamza below |

### Tanwin — Shift

| Key | Mark | Name |
| --- | --- | --- |
| E | ً | fathatan |
| I | ٍ | kasratan |
| U | ٌ | dhammatan |

### Hamza carriers — Alt

| Key | Letter |
| --- | --- |
| Alt+a | أ |
| Alt+i | إ |
| Alt+w | ؤ |
| Alt+y | ئ |
| Alt+Shift+a | آ |

### Jawi letters — Shift

| Key | Letter | Name | Key | Letter | Name |
| --- | --- | --- | --- | --- | --- |
| J | چ | cha | V | ۏ | va |
| G | ڠ | nga | X | ڬ | gaf |
| F | ڤ | pa | N | ڽ | nya |

`Alt+g` also produces گ for Persian and Urdu.

---

## ArabicPad Legacy

The 2011 table, reproduced exactly. Two quirks are deliberate:

| Behaviour | ArabicPad Legacy | TypeArabic Phonetic |
| --- | --- | --- |
| `h` | ح | ه |
| `H` | ه | ح |
| `Shift+U` | ٗ inverted damma | ٌ dhammatan |
| `u` `u` | ٌ dhammatan | ُ then ُ |
| `i` `i` | ٍ kasratan | ِ then ِ |
| `Shift+I` `Shift+I` | ٖ subscript alif | ٍ then ٍ |

Everything else is identical to the phonetic layout, including the Alt hamza
carriers and the Jawi letters, so switching layouts does not lose letters.

The doubled-vowel behaviour is a **digraph**: pressing the same short-vowel key
twice within the same cluster replaces the first mark with its tanwin. It is
implemented as a sentence-level rule (`digraphUpgrade`) rather than as a second
keymap, so it cannot fire across a word boundary or a caret move.

---

## Buckwalter

The ASCII↔Arabic scheme used by corpora. Included so Buckwalter text can be
typed and read without leaving the app.

| ASCII | Arabic | ASCII | Arabic | ASCII | Arabic |
| --- | --- | --- | --- | --- | --- |
| ' | ء | A | ا | a | َ |
| \| | آ | b | ب | u | ُ |
| \> | أ | p | ة | i | ِ |
| & | ؤ | t | ت | ~ | ّ |
| < | إ | v | ث | o | ْ |
| } | ئ | j | ج | F | ً |
| H | ح | x | خ | N | ٍ |
| h | ه | d | د | K | ٌ |
| \* | ذ | r | ر | ` | ٰ |
| z | ز | s | س | $ | ش |
| S | ص | D | ض | T | ط |
| Z | ظ | E | ع | g | غ |
| \_ | ـ | f | ف | q | ق |
| k | ك | l | ل | m | م |
| n | ن | w | و | Y | ى |
| y | ي | , | ، | ; | ؛ |
| ? | ؟ | | | | |

Arabic punctuation mapping is off for this preset because the table carries its
own punctuation cells.

---

## Jawi (Malay)

Same letters as the phonetic layout, with the six Jawi extras already on Shift
(چ ڠ ڤ ۏ ڬ ڽ) and `Alt+g` for گ. Latin punctuation is left as typed, since
Malay text mixes Latin and Arabic punctuation more often than Indonesian Arabic
text does.

---

## System keyboard

Passes every keystroke through. For writers who already have an OS Arabic layout
and only want the editor, the find/replace, and the export.

---

## Arabic punctuation and digits

Handled as settings rather than as layout cells, so they apply to every layout
(except Buckwalter and Jawi, which turn them off).

| Typed | Inserted when enabled |
| --- | --- |
| `,` | ، |
| `?` | ؟ |
| `;` | ؛ |
| `%` | ٪ |
| `_` | ـ tatweel |

Digits stay Western by default. With **Arabic digits** on, `0`–`9` become
٠–٩.

---

## Combining-mark behaviour

- A mark typed immediately after a letter attaches to it.
- Marks are kept in canonical combining-class order, so type shadda then fatha
  and the stored string is `base + fatha + shadda` — which equals its NFC form,
  making search and string comparison predictable.
- Typing a mark before any letter inserts it as a standalone character rather
  than leaving it dangling.
- `Backspace` deletes one mark, then the base letter. `Ctrl/Cmd+Backspace`
  deletes the whole cluster including its marks.

---

## Transliteration conventions

Deliberately simple and documented, because guessing per word is worse than a
stated rule.

| Rule | Example |
| --- | --- |
| Single short vowels are dropped | `kataba` → كتب |
| Doubled vowels are long vowels | `kitaab` → كتاب, `nuur` → نور |
| Doubled consonants are gemination | `Hajj` → حجّ |
| Word-final `ah` becomes ta marbuta | `madrasah` → مدرسة |
| Emphatics are uppercase | `Sabr` → صبر, `T` → ط, `H` → ح |
| Arabizi digits | `3` → ع, `7` → ح, `2` → ء |
| Malay digraphs | `ng` → ڠ, `ny` → ڽ, `ch` → چ, `sy` → ش |

`kitab` (single `i`) therefore produces كتب, not كتاب. Type `kitaab` for the
long vowel. This is the one convention users are most likely to trip over, so it
is stated in the panel and in the status bar rather than buried.

A short list of very common words bypasses the rules entirely: `allah`,
`bismillah`, `alhamdulillah`, `subhanallah`, `inshaallah`, `mashaallah`,
`astaghfirullah`, `assalamualaikum`, `wassalamualaikum`.

The mode commits one word at a time, on space, Enter, or punctuation. Nothing is
converted retroactively, so the caret never jumps.

---

## Adding a layout

1. Add `src/core/keymap/layouts/<id>.ts` exporting a `LayoutDefinition`.
2. Register it in `src/core/keymap/index.ts` (`LAYOUTS`, and the re-export).
3. Run `pnpm test`. `validateLayout` fails the suite on a duplicate key, a
   duplicate physical key, or a glyph reachable from two keys, which are the
   three mistakes that make a layout feel broken.
4. Add the preset to the table in this file.

---

## Custom keymaps

Any preset except **System keyboard** can be rebound without editing code.

- Open the keyboard map (`Ctrl+Shift+K`), press **Customise keys**, click the key
  you want to move, then press the physical key it should move to.
- A move carries every layer and the readable name, and empties the old key, so
  nothing is left behind producing a duplicate glyph.
- Every move is validated with the same `validateLayout` the test suite uses. A
  move that would make two keys produce the same Arabic glyph is rejected with
  the reason, and the previous keymap is kept.
- Overrides belong to the preset they were built on (`customBase`). Switching to
  another preset ignores them rather than silently changing that preset's keys;
  the panel says so and offers a reset.
- **Export JSON** writes `{ version, base, overrides }`. **Import JSON** accepts
  that shape (or a bare overrides object), checks the base is a known layout, and
  validates before applying.

The stored shape is a map from `KeyboardEvent.code` to the glyphs for each
layer, with an empty string meaning "this layer produces nothing":

```json
{
  "version": 1,
  "base": "phonetic",
  "overrides": {
    "KeyH": { "base": "ح", "shift": "ه", "name": "ha" },
    "KeyJ": { "base": "", "shift": "", "alt": "", "altShift": "" }
  }
}
```

Because overrides are keyed by physical code, a custom keymap keeps working when
the user switches between character-based and physical resolution.