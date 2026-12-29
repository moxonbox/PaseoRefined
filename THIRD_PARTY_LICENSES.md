# Third-party licenses

Paseo Refined is free software, Copyright (c) 2026 moxonbox, under the
[GNU General Public License, version 3 only](LICENSE.txt), with the terms in
[ADDITIONAL_TERMS.txt](ADDITIONAL_TERMS.txt).

The plugin also incorporates, bundles, or modifies the third-party components listed
below. Each third-party component remains governed by its own upstream license.
Nothing in these files overrides or restricts the rights granted by these upstream
licenses.

## Summary

| Component | Version / Scope | Upstream License | Attribution |
|---|---|---|---|
| [Paseo](https://github.com/getpaseo/paseo) | Modified interface modules derived from installed Paseo desktop app via `plugin/server/generated/assets.json` (sidebar, quick reply, subagents, styles, and related modules) and, on macOS, three modified `app.asar` main-process files (`dist/window/window-manager.js`, `dist/preload.js`, `dist/main.js`) | Apache License 2.0 | Copyright (c) 2025-present Mohamed Boudra |
| [React Native for Web](https://github.com/necolas/react-native-web) | `0.21.2` (one edited style preprocessor module for default font stack, patched via `plugin/server/generated/assets.json` from Paseo's bundle) | MIT License | Copyright (c) Nicolas Gallagher |
| [react-native-enriched-markdown](https://github.com/software-mansion/enriched-markdown) | The form bundled in Paseo (one edited style module for the default font stack of Markdown text, patched via `plugin/server/generated/assets.json` from Paseo's bundle) | MIT License | Copyright (c) 2025 Software Mansion |
| [Lucide](https://github.com/lucide-icons/lucide) | `1.50.0` (selected SVG icon drawings, including `calendar-check` from `1.20.0`, shipped in `plugin/server/generated/assets.json`) | ISC License | Copyright (c) 2026 Lucide Icons and Contributors |
| [Feather](https://github.com/feathericons/feather) | Icons derived from Feather via Lucide (see list in `plugin/NOTICE`) | MIT License | Copyright (c) 2013-present Cole Bemis |
| [Pretendard Variable](https://github.com/orioncactus/pretendard) | `1.309` (unmodified bundled font software; Reserved Font Names: `Pretendard`, `Source`, `Inter`, `M PLUS 1`) | SIL Open Font License 1.1 | Copyright (c) 2021 Kil Hyung-jin; Adobe; The Inter Project Authors; The M+ FONTS Project Authors |

## Verbatim license texts

Full verbatim copyright notices, modification notices (Apache-2.0 Section 4),
derived icon lists, and complete upstream license texts (Apache-2.0, MIT, ISC,
and SIL OFL 1.1) are shipped inside the installable plugin directory:

- [plugin/NOTICE](plugin/NOTICE): complete verbatim notices and license texts for all components above.
- [plugin/server/generated/PretendardVariable-OFL.txt](plugin/server/generated/PretendardVariable-OFL.txt): upstream SIL OFL 1.1 text and embedded font credits for Pretendard Variable.
