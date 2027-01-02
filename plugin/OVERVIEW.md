Paseo Refined gives the Paseo desktop app a refined interface. A second switch, **Token saver**, gives chats fewer of Paseo's own tools. Both are off until you turn them on, and each works without the other.

What **Refined UI** changes:

- **Sidebar**: your open tabs under each workspace, in one organized list. Both menus of a workspace (⋮ and right click) have Review, Import session and Archived agents. Folded to icons, its ☰ takes the status color of a count that another plugin shows in that menu.
- **Live status**: each tab's model logo takes the color of the chat's status and shimmers while the chat works or its agent is reloaded.
- **Quick reply**: a card for chats that wait for you. Allow, reject or answer without opening the chat.
- **Subagents**: their list with status, and buttons to archive the finished ones or delete them.
- **Usage and hosts**: gauges in the sidebar show what is left of each provider's limits and when it resets. A right click on one refreshes them all.
- **Editor button**: rest the pointer on it to see your installed editors, if there are two or more (or one, while the button stands for GitHub). A click on one opens the project there and makes it the button's editor; a right click on the button takes the next one.
- **Schedules**: a Gantt chart beside the list. Drag a box to move a schedule; a right click on one opens its ⋮ menu.
- **Changes and commits**: a new look with softer diff colors and a commit log whose height you can change.
- **Attachments**: small squares with a preview of the picture, or an icon with the file name on hover.
- **Theme compatibility**: it follows the color and design themes of other plugins.
- The Pretendard interface font, loading skeletons and tidier Archived rows.

## Refined UI: how it works
Paseo loads plugins too late to replace its own screens, so this plugin changes the installed app. When you turn on **Refined UI** (Settings > Plugins > Paseo Refined), it copies its files into the `app-dist` folder of the Paseo desktop app on the computer whose Paseo daemon you have selected (normally this PC; see "Data and limits") and adds two marked tag blocks to that folder's `index.html`. Paseo's own code files are not edited, except on a Mac (see Setup). Reload the window afterwards (the button in the settings, or Ctrl+Shift+R, on Mac Cmd+Shift+R); chats keep running.

- After a Paseo update the plugin puts the interface back by itself. A window that opened with plain Paseo then reloads once. Not on a Mac: there Paseo must be quit with ⌘Q and opened once more, and a row in the left panel says so: "Refined UI is ready: quit and reopen Paseo". A click on it opens the settings page; then the row is gone in that window.
- After an update of this plugin, a window that is still open keeps the interface it loaded; the settings page then offers the reload.
- A piece whose Paseo code changed in an update stays plain Paseo and is listed in the settings.
- A piece that crashes falls back to plain Paseo; a box in the window says so. If Paseo's own error screen appears while Refined UI is on, the window reloads with plain Paseo, and the box has a button to turn Refined UI back on.
- When Refined UI is on but cannot fit a new Paseo yet, a notification says so once, and the left panel of plain Paseo shows "Refined UI waits for an update". A click opens the settings page, which says why; then the row is gone until the next Paseo version.
- When a newer version of this plugin is out, a card in the left panel says "Update available" (Paseo 0.23.0 and newer; not for a copy installed from a folder). "What's new" opens the releases page on GitHub, "View update" opens Paseo's Plugins page, where you install it. Nothing installs by itself. × hides the card until the next version.

## Token saver: how it works
Turn on **Token saver** on the same settings page. It works on any system and host, with Refined UI on or off, and applies to chats you start from then on, without a restart; older chats follow when Paseo loads them again, for example after a restart.

What it mainly does: an agent can use fewer tools by itself. It saves little today, because current Claude Code and Codex load these tools only when needed: about 350 tokens in Claude Code (2 % of a chat's first request) and almost none in Codex, measured in December 2026 (Claude Code 2.1.354, Codex 0.180). It saves more, about 7,700, only where a program loads all tools at once.

- Switches off Paseo's tools for schedules, change requests and the browser.
- Claude and Codex chats get no Paseo tools, and no agent tools of other plugins, which Paseo hands out the same way; Antigravity and the Claude Lead get the 13 a lead needs: start, message, watch, stop and archive agents, make a workspace, four lists, and subscribe and unsubscribe (told when a worker finishes, instead of polling). A provider you set up yourself (`paseoTools`) stays as it is. So does a second account that is only a copy of a provider in `config.json`: its chats keep all tools that are switched on. An account that Paseo 0.23 adds to a provider gets, once it has settings of its own (a folder or a login), the provider's limits.
- Adds agent profiles marked "(Token saver)": Claude Worker, Claude Lead, Codex Worker, Antigravity Lead. Only for providers that are available. They set no model: a new chat in Paseo's window takes the model and effort you used last with that provider, or the provider's default if there is none.
- Adds about 200 tokens of rules for working with other agents to a chat that has Paseo's tools: the Claude Lead, Antigravity, and other programs, which keep all of Paseo's tools except the three groups above. A chat without Paseo's tools gets nothing added. A Codex older than 0.121 does not get the rules, because it would refuse to open the chat.

Turning it off puts Paseo's settings back, except what you changed yourself in the meantime. An empty `agentProfiles` list and the tool groups `schedules` and `changeRequests` set to `true` can stay in `config.json`; both are what Paseo does by default. Chats started as Claude Lead (Token saver) go on: while one of them exists, or an agent profile of your own uses that provider, it stays in the list, without the limits. It goes after nothing uses it any more.

When the Paseo app downloads an update of itself, Token saver pauses: it puts Paseo's settings back, and turns itself on again when a window of the new Paseo opens. If it cannot, a notification or its switch says so.

## Setup
- Refined UI: the Paseo desktop app 0.21.3, 0.21.4, 0.21.5, 0.21.6, 0.22.0, 0.22.1, 0.22.2, 0.22.3, 0.22.4, 0.23.0, 0.23.1, 0.23.2 or 0.23.3. On a later patch release of these series (such as 0.23.4) it goes on when at least 85 % of its pieces still fit. Otherwise, and on any other release (a nightly too), it waits for an update of this plugin, keeps plain Paseo and says so; switching off still removes it. It works in the desktop app and the web UI, not in the mobile app or in Paseo's experimental native app, which has no web page to change.
  - Windows: used and tested. Paseo must be installed only for you, not for all users: Windows does not let it change its own folder in Program Files. Linux: the look is tested in a simulation. Putting Refined UI on and taking it off also ran on a real Linux (Ubuntu under WSL, Paseo 0.22.4, an earlier build of 1.0.0), but without opening a Paseo window there. Mac: a **preview**. On 30 December 2026 an earlier build of 1.0.0 ran on a real Mac (macOS 27.3, Apple silicon, Paseo 0.23.0) in the Paseo in use, with all 115 pieces. In a separate running copy of Paseo there, quitting and reopening with Refined UI on worked. Turning it off by its switch, by disabling and by removing the plugin put every byte back there, and Apple's signature was valid. A restart of the Mac with a still earlier build on worked too. Not yet tried on a real Mac: turning it off in the Paseo in use, and full screen.
  - Web UI: when this PC's daemon serves Paseo's web UI from the same app folder, browsers get the refined files too. A browser with a mouse, touchpad or pen shows the desktop look; a phone or touch-only browser keeps Paseo's touch layout with some refined styling. This is best effort: it is not tested on every browser, and a piece that does not fit stays plain Paseo.
  - Mac: Paseo must be in the Applications folder. If macOS refuses the change, allow Paseo in System Settings > Privacy & Security > App Management. If another user of the Mac installed Paseo, only that user can switch Refined UI on: download Paseo again and put that copy into the Applications folder inside your home folder. (Not a copy of an app that has Refined UI in it: macOS may refuse to start that from a new place.) The settings page says so. Everybody who uses the same Paseo app sees Refined UI. Changing files inside the app breaks its signature seal; turning Refined UI off restores the files.
  - Mac window buttons: Refined UI puts the red, yellow and green buttons on the right, as on Windows. For that it changes three files inside Paseo's `app.asar` (its main program) without changing their size, and keeps the original bytes beside it. Quit Paseo with ⌘Q and open it again after switching Refined UI on or off: the buttons move at the next start, and the page follows them. Until then the bar at the left edge is a little wider, so that they fit over it. Settings shows where they are now, where they will be, and whether the original bytes can be put back. If the Paseo build checks its `app.asar`, nothing is changed there and the buttons stay on the left; Settings says why. After a Paseo update, plain Paseo stays until you quit and open it once more.
  - Linux: Paseo must be able to write in its own folder. A deb or rpm install belongs to root: use a copy of Paseo that your user owns instead: unpack the `tar.gz` from Paseo's release page in your home folder and start `Paseo` in it. An AppImage itself cannot be changed; unpacked with `--appimage-extract` and started with `squashfs-root/AppRun` it works too. The plugin does not change folder owners. Such a copy does not update itself; unpack each new version again. On systems that restrict user namespaces (Ubuntu 24.04 and later) it runs without Chromium's sandbox, which a deb install has.
- From Paseo 0.23 on only an owner of the host can see and change the two switches.
- No account, token or external tool is needed.

## Undo
Turn **Refined UI** off. It removes every file it copied and restores `index.html` byte for byte; reload the window. Turn **Token saver** off; it puts Paseo's settings back at once.

If the plugin's page says that its process failed, restart Paseo before you remove or disable it. Removing or disabling the plugin while Paseo is open turns both off too; then reload the window (Mac: quit Paseo and open it again). Quitting or restarting Paseo, or updating the plugin, leaves them on. After you enable the plugin again, both come back.

If changes of Token saver are still there after the plugin was removed (agent profiles or a provider marked "(Token saver)", no Paseo tools in Claude and Codex chats): install the plugin again, turn **Token saver** on and off again, then remove it. By hand, with Paseo and its server stopped and a copy of `config.json` (in the folder `.paseo` of your user folder) put aside: delete under `daemon.agentProfiles` the entries whose name ends with "(Token saver)", under `daemon.tools.groups` the lines `schedules`, `changeRequests` and `browser` that say `false`, under `agents.providers` the entry `token-saver-claude-lead`, and `paseoTools` inside `claude`, `codex` and `antigravity` and inside each account added to one of them.

## If Paseo does not start or looks broken
Try these in this order:

1. In a terminal, run `paseo plugin disable paseo-ui-enhanced`, then reload the window (Mac: quit Paseo and open it again). It needs Paseo's server, not a window, and puts Paseo's own files back. On Paseo before 0.23, if no window or chat was opened since Paseo started, Token saver's changes end only when you restart Paseo. Its provider "Claude Lead (Token saver)" can stay in the list, without limits. On Windows, if `paseo` is not found, use `& "$env:LOCALAPPDATA\Programs\Paseo\resources\bin\paseo.cmd"` in PowerShell instead; on a Mac `/Applications/Paseo.app/Contents/Resources/bin/paseo`, on Linux `resources/bin/paseo` in Paseo's folder (deb and rpm: `/opt/Paseo`).
2. If Paseo's server does not run, take Refined UI off with the command under "Removing the refined UI by hand". Do step 1 as soon as Paseo runs again: until then the plugin is still on and puts Refined UI back, within about half a minute.
3. If that does not help, reinstall Paseo, then do step 1. Your chats and settings stay.

In a fault report, give the **Version** from the details on the plugin's page in Settings (at the side or on the tab **Details** if you installed it from Paseo's plugin list, else at the bottom; `paseo plugin ls` calls it REVISION): it names the exact build. A plugin installed from a folder has none there: give the `hash` from the second line of `server/generated/assets.json` in that folder instead.

## Removing the refined UI by hand
If the refined interface is still there after the plugin was removed or disabled (for example while Paseo was not running), it stays until the next Paseo update. To take it off without Node, let Paseo's own program run the plugin's installer, then reload the window (Windows, PowerShell; `<plugin folder>` is the folder you installed the plugin from; Paseo deletes its own copy of a plugin from GitHub, so download the repository again and take its `plugin` folder):

```powershell
$paseo = "$env:LOCALAPPDATA\Programs\Paseo" # the folder with Paseo.exe: change it if yours is elsewhere
$env:ELECTRON_RUN_AS_NODE = "1"
& "$paseo\Paseo.exe" "<plugin folder>\server\generated\apply-refined.cjs" "$paseo\resources\app-dist" --remove | Out-Host
Remove-Item Env:ELECTRON_RUN_AS_NODE
```

It should print `removed` (`| Out-Host` makes PowerShell wait for it). On Mac or Linux, in a terminal (quit Paseo first on a Mac):

```sh
# Mac: also puts app.asar back; start Paseo again afterwards
ELECTRON_RUN_AS_NODE=1 /Applications/Paseo.app/Contents/MacOS/Paseo "<plugin folder>/server/generated/apply-refined.cjs" /Applications/Paseo.app/Contents/Resources/app-dist --remove
# Linux, deb or rpm (folder owned by root)
sudo env ELECTRON_RUN_AS_NODE=1 /opt/Paseo/Paseo "<plugin folder>/server/generated/apply-refined.cjs" /opt/Paseo/resources/app-dist --remove
# Linux, unpacked tar.gz or AppImage (here: squashfs-root)
ELECTRON_RUN_AS_NODE=1 ./squashfs-root/Paseo "<plugin folder>/server/generated/apply-refined.cjs" ./squashfs-root/resources/app-dist --remove
```

Use the real place of Paseo if it is elsewhere (on a Mac also `~/Applications/Paseo.app`). If a Mac refuses (`EPERM` in the message), nothing was changed: allow Terminal in System Settings > Privacy & Security > App Management and run the command again.

## Data and limits
- Where: the plugin's server half runs in the Paseo daemon you selected, and works on that computer's files. With this PC's own daemon (the usual case) that is this PC. If you select another host's daemon and switch Refined UI on, it looks for a Paseo desktop app on that host and changes it there. Any web browser served Paseo's web UI from the same app folder gets the refined files too.
- Refined UI writes files in the Paseo app's `app-dist` folder, and `index.html` there. On a Mac it also changes three files in `app.asar` and keeps their original bytes in `app.asar.paseo-refined.json` beside it. In the window's storage it keeps a few layout preferences (such as panel sizes, or list or chart for Schedules), the logos of terminal tabs, the ids of chats you hid or have already seen in quick reply, and which update card you closed; these small notes stay after you remove the plugin. Unsent quick-reply text stays in the window until the window closes.
- "Delete" and "Delete all completed" in a chat's sub-agent list ask first. Sub-agents that are Paseo agents of their own are then deleted with their history, which cannot be undone; a running one is stopped first, and its own sub-agents that are still at work or wait for you become normal chats (if that chat's host can do that). An agent's built-in sub-agents only leave the list: from Paseo 0.22 on they are also marked as archived on that chat's host (with Paseo's own archive request), so they leave the list in every window. They stay archived there after you remove the plugin.
- Refined UI reads Paseo's installed app files, to find the pieces it edits.
- Token saver changes Paseo's settings (tool groups, providers, agent profiles) and keeps what it changed in the plugin's own settings, to undo it. Nothing of these settings leaves the computer, except that the rules it adds to a chat go to that chat's AI provider with the chat's other instructions.
- Token saver reads Paseo's settings file (`config.json`, which can hold keys) whenever it changes Paseo's settings, so that what you changed in the file by hand stays. While a switch is on, the plugin also reads it and looks for its own saved settings in Paseo's `plugin-settings` folder when Paseo stops it: only so can it tell whether it was removed or turned off, or Paseo just quits. If it was, it undoes its changes; where Paseo offers no other way, it takes Token saver's changes out of that file itself. While Token saver is on, it can also read the file when a window opens, to see whether its changes are still there.
- No LLM calls and no telemetry. The plugin sends no data about you or your projects and installs nothing by itself.
- Refined UI has Paseo look for a new version of this plugin each time a Paseo window loads, once a day while it stays open (every hour after a failed check) and when your plugins change (Paseo 0.23.0 and newer; not for a copy installed from a folder). Paseo by itself looks only while its Plugins page is open. Paseo's own update check does it, on the computer of each connected host that has the plugin: it asks the place the plugin was installed from, Paseo's plugin list or GitHub. With Refined UI off, this check does not run.
- The usage gauges show what Paseo itself asks from each provider; a right click makes Paseo ask again. Its switches and status travel as Paseo's normal messages between the window and the selected daemon, which may be on another computer if you connected to one.
- Changing the app folder is outside what Paseo's plugin registrations normally do.
- `server/generated/` is built from the folder `adapter/` of the same repository. The interface code in it is plain text inside `assets.json`; `font.json` holds only the Pretendard font, compressed and written as text, with its checksum.
