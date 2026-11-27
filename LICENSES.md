# Third-party licences

TypeArabic's own source is MIT (see [LICENSE](./LICENSE)). The bundled fonts are
under the SIL Open Font License 1.1, which permits bundling and redistribution
inside an application, including commercially, provided the licence travels with
the font files and the fonts are not sold on their own.

## Fonts

| Font | Version | Licence | Source |
| --- | --- | --- | --- |
| IBM Plex Sans Arabic | 5.3.0 | SIL OFL 1.1 | https://github.com/IBM/plex |
| Noto Naskh Arabic | 5.3.0 | SIL OFL 1.1 | https://github.com/notofonts/naskh-arabic |
| Amiri | 5.3.0 | SIL OFL 1.1 | https://github.com/aliftype/amiri |

Full licence text: https://openfontlicense.org/open-font-license-official-text/

The fonts are shipped unmodified, as woff2 and woff files inside the application
bundle and the exported HTML. No Reserved Font Name is claimed by this project.

## Runtime dependencies

All runtime dependencies are permissively licensed (MIT, ISC or Apache-2.0).
The authoritative list with versions is `pnpm-lock.yaml`; run
`pnpm licenses list` for the resolved set.

Notable ones:

| Package | Licence |
| --- | --- |
| Tauri | MIT or Apache-2.0 |
| React | MIT |
| CodeMirror 6 | MIT |
| Radix UI | MIT |
| Zustand | MIT |
| Lucide | ISC |
| Astro (landing page) | MIT |

## Rust crates

`cargo license` or `cargo deny` will enumerate the crate licences. The direct
dependencies are `tauri` (MIT/Apache-2.0), `tauri-plugin-dialog`,
`tauri-plugin-window-state`, `serde`, `serde_json` (all MIT/Apache-2.0) and
`encoding_rs` (MIT/Apache-2.0/BSD-3-Clause).
