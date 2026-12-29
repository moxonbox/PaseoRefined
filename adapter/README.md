# Source of Refined UI

This folder is the source of the files in `plugin/server/generated/`. After a change here, build them again (tested with Node.js 24; no packages needed):

```sh
node adapter/build-plugin.cjs
```

| File | Role |
|---|---|
| `apply-refined.cjs` | The installer: puts Refined UI into Paseo's `app-dist` folder and takes it off again (`--check`, `--remove`). `apply.cmd` runs it on Windows without the plugin; use one or the other, not both. |
| `build-ports.cjs` | Finds the modules of the installed Paseo that Refined UI edits, applies the edits and writes one script for that Paseo. A module that does not match stays as Paseo made it. |
| `patches/patches.json` | The edits to Paseo's modules, with variants for the older Paseo versions. |
| `patches/99000x.js` | Refined UI's own modules (sidebar, quick reply, usage gauges, Schedules chart and more). |
| `paseo-refined-adapter.js` | Runs first in the window and hands Paseo the edited modules. |
| `paseo-refined.css` | The styles. |
| `PretendardVariable.ttf`, `PretendardVariable-OFL.txt` | The font, unchanged, and its license. |
| `build-plugin.cjs` | The build. |

The numbers in `patches/` are those of one Paseo build (`base` in `patches.json`); the installer finds the same modules in other builds by their text. The author's tests are not here: they need copies of Paseo's own files.

License: GPL-3.0-only with the terms in [ADDITIONAL_TERMS.txt](../ADDITIONAL_TERMS.txt); parts that come from Paseo and others keep their licenses, see [NOTICE](../plugin/NOTICE).
