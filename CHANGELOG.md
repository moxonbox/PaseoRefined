# Changelog

What changed for people who use the plugin, newest first. In Paseo, **Version** on the plugin's page (Settings > Plugins > Paseo Refined) is the commit of this repository that you have, not the number used here.

## 1.0.1a (2027-01-02)

- **Schedules chart**: a right click on any box opens its ⋮ menu, on thin bars too. The ⋮ of a long box stays in view while you scroll.
- **Left panel**: its list fades into a soft blur at the top and bottom edge, like the lists of the right panel.
- **Left panel folded to icons**: the ☰ icon takes the status color of a count or mark that another plugin shows in its menu. The count looks like the circle of a folded workspace.
- **Hover texts** now say what a right click does: quick reply, refresh, or group by project or status.
- **Fixed**: the notice about parts that a new Paseo changed no longer covers the last row of the left panel.
- **Fixed**: with Windows' contrast themes you can see which workspace, chat and tab is selected.
- **Fixed**: the blurred edges of the lists: with Windows at 125 % or 150 % no thin line of text shows under them any more, and a row that you move to with the keyboard stops clear of them.
- **Fixed**: the Russian word for "weekly" in the usage box.

## 1.0.0b (2027-01-02)

Tested with Paseo 0.23.1, 0.23.2 and 0.23.3 too.

- **Card for a new version**: with Paseo 0.23.0 or newer, the left panel says when a new version of this plugin is out. Nothing installs by itself; × hides the card until the next version. For this, Refined UI now has Paseo ask the place you installed the plugin from (Paseo's list or GitHub) each time a window loads and once a day.
- **Editor button**: with two or more editors, it shows their list when the pointer rests on it, also with one editor while the button stands for GitHub.
- **Workspace menus**: "Archived agents" is in the ⋮ menu and the right-click menu of a workspace, "Review" and "Import session" are now in the right-click menu too.
- **Folded side panels**: the gray bar that opens them is whole and easy to see on both sides.
- **Sub-agents over the message box**: when they are in different states, each count has the sub-agent icon in the color of its state.
- **Reload agent**: the chat's icon shimmers in its own color while its agent is reloaded.
- **Fixed**: a click on "More actions" or "Hosts" keeps the menu open instead of closing it.
- **Fixed**: after a change of account in Codex or Claude, a right click on a usage gauge brings the new account's numbers.
- **Fixed**: "Delete all completed" leaves sub-agents alone that work again, wait for your answer, are about to go on, have a sub-agent at work or belong to another chat by then.
- **Fixed**: if you delete a sub-agent whose own sub-agents are still at work or wait for you, these become normal chats. Before, they went on without being in any list.
- **Fixed**: "Review" works for a workspace that has not been opened since Paseo started.
- **Fixed**: menus and lists in the left panel: a message no longer covers an open menu, a long title no longer makes the list of archived agents very wide, and in a narrow window the ⋮ of a project no longer lies on its +. In a current browser (web UI) they open beside their button also when the panel is scrolled.
- **Fixed**: Token saver's changes that stayed behind after the plugin was removed: install it again, turn Token saver on and off, and they are gone.
- **Fixed**: Refined UI goes on at Paseo's start also when another program, such as a virus scanner, holds Paseo's page for a moment; and two Paseo servers on one Paseo folder can no longer lose that page.
- **Fixed**: smaller things: the same names as in Paseo for a chat's status, one name for the right panel in each language, the Russian heading of the left panel, and the keyboard's place after the card for a new version is closed.

## 1.0.0 (2026-12-30, tag v1.0.0a)

First public release, for Paseo 0.21.3 to 0.21.6, 0.22.0 to 0.22.4 and 0.23.0.

- **Refined UI**: left panel with open tabs and status colors, quick reply card for chats that wait for you, sub-agent lists and pages, usage gauges with several accounts, Schedules as a list and a chart, attachments as squares, softer diff colors, Pretendard font. It follows color themes of other plugins.
- **Token saver**: fewer of Paseo's own tools in new chats, and short rules for chats that lead other agents.
- Both are off until you switch them on. Off, disable and remove put Paseo's own files and settings back.
- Mac is a preview: it ran on a real Mac with all its pieces, but turning it off was tried there only in a copy of Paseo. After a Paseo update on a Mac, quit Paseo and open it once more; a row in the left panel says so.
- Linux is mostly tested in a simulation.
- Open source under GPL-3.0, with the source of Refined UI in `adapter/`.
