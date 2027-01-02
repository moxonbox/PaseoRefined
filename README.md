# Paseo Refined

An unofficial plugin for the [Paseo](https://github.com/getpaseo/paseo) desktop app. It is not made, checked or supported by the Paseo project; its icon, a pale blue glass picture, has the shape of Paseo's logo only to show which app it is for.

![Paseo Refined](plugin/assets/cover.jpg)

[Watch the video](https://youtu.be/kOMjqSI1UKM)

![Refined UI: the sidebar with open tabs, usage gauges and a quick reply card, beside the Schedules chart](plugin/assets/screenshot-en.png)

It has two switches. Both are off until you turn them on, and each works without the other.

- **Refined UI**: a redesigned interface. A sidebar with your open tabs, quick reply to chats that wait for you, sub-agent controls, a list of your editors at the editor button, usage gauges (what is left of each provider's limits; a right click on one refreshes them all), a Schedules page with a list and a chart, attachments as small squares, softer diff colors and the Pretendard font. On a Mac the window buttons move to the right.
- **Token saver**: new chats get fewer of Paseo's own tools. With current Claude Code and Codex it saves few tokens, see [What Token saver does](#what-token-saver-does).

## Before you install
- **Refined UI changes files of the Paseo app on your computer.** Plugins normally do not do that. It adds files to Paseo's `app-dist` folder and two marked blocks to `index.html` there. Turning it off puts Paseo's own files back.
- **Mac: a preview.** Refined UI also changes three files inside `app.asar`, Paseo's main program, to move the window buttons. Any change inside the app breaks its signature seal until you turn Refined UI off. If macOS refuses the change, allow Paseo in System Settings > Privacy & Security > App Management. If several users share the Mac's Paseo, all of them see Refined UI, and only the one who installed Paseo can switch it. On 30 December 2026 an earlier build of 1.0.0 ran on a real Mac (macOS 27.3, Apple silicon, Paseo 0.23.0) in the Paseo in use, with all its pieces. In a separate copy of Paseo there, quitting and reopening worked, and turning Refined UI off put every byte back, with Apple's signature valid. A restart of the Mac with a still earlier build on worked too. Turning it off in the Paseo in use, and full screen, have not been tried on a real Mac yet.
- **Windows**: used and tested. Paseo must be installed only for you: in an install for all users (Program Files) it may not change its own files.
- **Linux**: tested in a simulation; on a real Linux only putting it on and taking it off, without a window. Paseo must be able to write in its own folder, so a deb or rpm install does not work as it is: use the `tar.gz` from Paseo's release page, unpacked in your home folder.
- No telemetry and no LLM calls; the plugin sends no data about you or your projects. While Refined UI is on, it has Paseo look for a new version of this plugin each time a Paseo window loads, once a day while it stays open (every hour after a failed check) and when your plugins change (Paseo 0.23.0 and newer). Paseo asks the place you installed it from: its own plugin list or GitHub. Token saver's short rules go to the chat's AI provider, as part of the chat's instructions.

[plugin/OVERVIEW.md](plugin/OVERVIEW.md) has the details for each system.

## Paseo versions
Refined UI is tested on Paseo 0.21.3 to 0.21.6, 0.22.0 to 0.22.4 and 0.23.0 to 0.23.3. A later patch release of these series (0.23.4, for example) is accepted by itself when at least 85 % of the pieces of Refined UI fit; a piece that does not fit stays plain Paseo. On any newer version, and on nightly builds, you keep plain Paseo until this plugin is updated, and the plugin says so: once in a notification, once in the left panel, and in its settings. Token saver turns on in a version that was not tested only if Paseo's settings still look as it knows them; if not, its switch says so. On a version older than 0.21.3 Paseo refuses to install the plugin.

## Install
Git must be installed on the computer that runs Paseo (without it Paseo says `spawn git ENOENT`; restart Paseo after you install Git).

1. In Paseo, open Settings > Plugins and the tab **Installed**. If it says that plugins are off, press **Turn on** (Paseo 0.23: **Enable**).
2. On the tab **Browse**, search for **Paseo Refined** and install it. When Paseo asks about this plugin, choose **Allow**. Paseo's warning there applies here too: plugin code runs with your user rights, and you trust later updates as well.
3. On the tab **Installed**, click **Paseo Refined** (in a terminal its name is `paseo-ui-enhanced`) and turn on **Refined UI**, **Token saver** or both.
4. After Refined UI, press **Reload Paseo** on the same page. Chats keep running. On a Mac, quit Paseo with ⌘Q and open it again: the window buttons move then.

Or do step 2 in a terminal:

```sh
paseo plugin add moxonbox/paseo-refined
```

Paseo's list has the version that Paseo reviewed. To take the newest one straight from this repository, press **⋯** > **Install from source** on the tab **Installed** and enter `github:moxonbox/PaseoRefined:plugin`, or run `paseo plugin install github:moxonbox/PaseoRefined:plugin`; there `--ref <tag or commit>` picks one exact version. Windows, if `paseo` is not found: use `& "$env:LOCALAPPDATA\Programs\Paseo\resources\bin\paseo.cmd"` in PowerShell instead of `paseo`. Mac: `/Applications/Paseo.app/Contents/Resources/bin/paseo`. Linux: `resources/bin/paseo` in Paseo's folder.

After a Paseo update the plugin puts Refined UI back by itself; a window that opened with plain Paseo then reloads once. On a Mac quit Paseo with ⌘Q and open it once more instead; a row in the left panel says so: "Refined UI is ready: quit and reopen Paseo". Token saver pauses while Paseo updates and turns itself on again afterwards. A new version of the plugin shows up on Paseo's Plugins page (Settings > Plugins) with an **Update** button; `paseo plugin update paseo-ui-enhanced` in a terminal shows it too and asks before it installs it. On Paseo 0.23.0 and newer, Refined UI also shows a card in the left panel, "Update available"; its "View update" opens the Plugins page. Nothing installs by itself. Installed from Paseo's list, all of them offer the newest version that Paseo reviewed. Installed from this repository, they offer its newest version, even if you took an exact one with `--ref`. From 0.23 on Paseo can ask "Allow changed plugin code in this app?" after an update of the plugin, sometimes also after one of Paseo: choose **Allow**. Until then the plugin's settings page and messages are missing, and a Token saver that paused for the update stays paused. What is new: [CHANGELOG.md](CHANGELOG.md).

## Undo and remove
1. Open a Paseo window. Turn off both switches in Settings > Plugins > Paseo Refined, then reload the window (on a Mac, quit and reopen Paseo). Paseo's own files and settings are back. (An empty `agentProfiles` list and two tool groups set to `true` can stay in Paseo's settings file; both are Paseo's defaults.)
2. To take the plugin off: **⋯** > **Uninstall** on its page, or `paseo plugin remove paseo-ui-enhanced`. To keep it but switch everything off: `paseo plugin disable paseo-ui-enhanced`.

- If the plugin's page says its process failed, restart Paseo before you remove it.
- If two Paseo folders share one `~/.paseo`, turn Refined UI off in each of them: only the Paseo that is running is cleaned.
- If the disk is full, free some space before you turn Refined UI off.

Removing or disabling the plugin undoes both switches too; reload the window afterwards. Turning them off first is still better: the settings page then says so if something could not be undone. On Paseo before 0.23, if no window or chat was opened since Paseo started, the changes of Token saver end only at Paseo's next start: restart it. The provider "Claude Lead (Token saver)" can stay in the list, without limits. To take it out too, or if more is still there, see the way by hand below. If the plugin is gone and Refined UI is still there, see [Removing the refined UI by hand](plugin/OVERVIEW.md#removing-the-refined-ui-by-hand). Reinstalling Paseo also brings its own files back; your chats and settings stay.

### Taking Token saver's changes out by hand
Only if the plugin was removed and its changes are still there (agent profiles or a provider marked "(Token saver)", no Paseo tools in Claude and Codex chats). Try this first, from version 1.0.0b on: install the plugin again, turn **Token saver** on and off again, then remove the plugin. What you changed yourself in the meantime stays. If something is still there:
1. Quit Paseo and stop its server: `paseo daemon stop`. This ends running chats' current work.
2. Make a copy of `config.json` in the folder `.paseo` of your user folder. The file can hold keys: do not send it to anybody.
3. In `config.json` delete: under `daemon.agentProfiles` the entries whose name ends with "(Token saver)"; under `daemon.tools.groups` the lines `schedules`, `changeRequests` and `browser` that say `false`; under `agents.providers` the entry `token-saver-claude-lead`, and `paseoTools` inside `claude`, `codex` and `antigravity`, and inside each account added to one of them (its `extends` names the provider, and it has `instanceSettings`).
4. Start Paseo. If it does not start, put your copy back. Paseo's browser tools are off by default: if you had them on, turn them on again.

## If Paseo does not start or looks broken
Try these in this order:
1. In a terminal: `paseo plugin disable paseo-ui-enhanced`, then reload the window (on a Mac, quit and reopen Paseo). It needs Paseo's server, not a window, and puts Paseo's own files back. If you can still reach the switch of Token saver, turn it off first. Do not remove the plugin before Paseo's window works again.
2. If Paseo's server does not run, take Refined UI off by hand: [Removing the refined UI by hand](plugin/OVERVIEW.md#removing-the-refined-ui-by-hand). Do step 1 as soon as Paseo runs again: until then the plugin is still on and puts Refined UI back, within about half a minute.
3. If that does not help, reinstall Paseo, then do step 1. Your chats and settings stay.

## What Token saver does
It changes Paseo's settings on the selected host, for chats you start from then on; older chats follow when Paseo loads them again, for example after a restart:
- Paseo's tools for schedules, change requests and the browser are switched off.
- Claude and Codex chats get no Paseo tools at all. **This also hides the agent tools that other plugins add.** Antigravity, and the profile "Claude Lead (Token saver)", keep the 13 needed to lead other agents (start, message, watch, stop and archive them, make a workspace).
- It adds agent profiles marked "(Token saver)".
- It adds about 200 tokens of rules for working with other agents to a chat that has Paseo's tools: the Claude Lead, Antigravity, and other programs, which keep all of Paseo's tools except the three groups above. A chat without Paseo's tools gets nothing added.
- A second account that is only a copy of a provider in `config.json` stays without these limits: its chats keep all of Paseo's tools that are switched on. From 0.23 on Paseo can also add an account to a provider: one with settings of its own (a folder or a login) gets the provider's limits. If you add it while Token saver is on, that happens at once in an open Paseo window, or when the next one opens.

Mainly, an agent can use fewer tools by itself. **It saves few tokens today**, because current Claude Code and Codex load Paseo's tools only when needed. Measured in December 2026: about 350 tokens in Claude Code 2.1.354 (2 % of a chat's first request), almost none in Codex 0.180. Only a program that loads all tools at once saves more, about 7,700. Turning it off puts the settings back, except what you changed yourself in the meantime.

## Common questions
- **"Windows does not let Paseo change its own folder"**: Paseo is installed for all users, or your company blocks changes in program folders, or a virus scanner holds a file. The settings page says what to try. On a managed PC ask your administrator: Refined UI changes files of an installed program. Token saver works without that.
- **The page still looks like plain Paseo**: press **Reload Paseo** on the plugin's page (on a Mac quit with ⌘Q and open Paseo again, also after each Paseo update). The page also says when the plugin waits for an update.
- **The switches are gray**: from Paseo 0.23 on only an owner of the host can change them. The page says so.
- **I use Paseo in the browser or on a phone**: Refined UI needs the desktop app on the computer that runs Paseo's server. The phone app stays plain, and so does Paseo's experimental native app: it has no web page that Refined UI could change.

## Report a problem
Open an [issue](https://github.com/moxonbox/PaseoRefined/issues). Please do not send problems with this plugin to the Paseo project: turn both switches off first (Token saver: then start a new chat), and if the problem stays, it is Paseo's own.

Helpful: your Paseo version, the plugin's **Version** (in the details on its page in Settings > Plugins; `paseo plugin ls` calls it REVISION; installed from a folder: the `hash` from the second line of `server/generated/assets.json` there), your system and its version, what that page says (the line "Pieces on" and any piece listed below it), other plugins that are on, what you did and what you saw. If a box said that something crashed, add the lines with `[paseo-refined]` from Paseo's `main.log` (Windows: `%APPDATA%\Paseo\logs`, Mac: `~/Library/Logs/Paseo`, Linux: `~/.config/Paseo/logs`).

A security fault: use **Report a vulnerability** on the repository's security page, not a public issue.

Issues are public. Leave out names, email addresses, keys, chat text and private folder paths, also in screenshots.

## License and contributions
Copyright (c) 2026 moxonbox. Free and open source under the **GNU General Public License, version 3 only** ([LICENSE.txt](LICENSE.txt)), with a few terms of its own ([ADDITIONAL_TERMS.txt](ADDITIONAL_TERMS.txt)). In short:

- Free for personal, commercial and company use. Changes that you keep to yourself need not be published.
- You may share it, changed or not, under the same license and with its source. A changed version needs a name and an icon of its own.
- The source of Refined UI is in [adapter/](adapter/README.md); `node adapter/build-plugin.cjs` builds `plugin/server/generated/` from it.
- Bug reports and feedback are welcome via [Issues](https://github.com/moxonbox/PaseoRefined/issues); external pull requests are not accepted ([CONTRIBUTING.md](CONTRIBUTING.md)).
- Third-party parts (Paseo, React Native for Web, react-native-enriched-markdown, Lucide, Feather, Pretendard Variable) keep their own licenses: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) and [plugin/NOTICE](plugin/NOTICE).
