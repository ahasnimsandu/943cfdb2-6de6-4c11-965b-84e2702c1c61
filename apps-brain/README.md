# Four small macOS apps

Hand-built AppKit + SwiftUI utilities. Each one does a single job, keeps all data on
your Mac, and has no network code.

| App | Version | What it does |
|---|---|---|
| **ClipVault** | 2.0.0 | Menu bar agent. Watches the clipboard, marks passwords, API keys and tokens, and clears the clipboard after a delay you set. Search the history, click a row to put it back, and restore recently cleared items. |
| **SourceTrace** | 1.3.0 | Shows the URL a file was downloaded from, using the quarantine record macOS writes. Also shows size, SHA-256, signature and the Gatekeeper verdict. A Finder service and a command line tool are included. |
| **Leftover Sweep** | 1.3.0 | Finds files an app leaves behind after you delete it. Uninstalls an app with its files, finds orphans, and exports a CSV report. Moves items to the Trash. |
| **Recent Hub** | 2.4.0 | Menu bar list of files you opened. Logs real open events, adds the macOS recent list and Spotlight's last-used files as fallbacks. Search, pin, Quick Look, reveal in Finder, or forget a file. |

## Build

SwiftPM and `xcodebuild` do not work on this machine, so the build is a script that
calls `swiftc` and assembles the `.app` bundles by hand:

```bash
cd apps-brain
./build.sh            # build the apps, the CLI, and run the tests
./build.sh --package  # also write zips into dist/
```

Each binary is built for arm64 and x86_64, then joined with `lipo`, so one bundle runs
on both kinds of Mac.

Output:

```
ClipVault/ClipVault.app
SourceTrace/SourceTrace.app
LeftoverSweep/LeftoverSweep.app
RecentHub/RecentHub.app
bin/sourcetrace
```

Run any app with `open ClipVault/ClipVault.app`. The apps are unsigned, so the first
launch needs **right click ▸ Open**, or:

```bash
xattr -dr com.apple.quarantine AppName.app
```

## Source layout

```
<App>/Sources/<Target>/   app sources (SourceTrace uses Sources/GUI and Sources/CLI)
<App>/Info.plist          bundle metadata, copied into the bundle by build.sh
<App>/<App>.icns          app icon
tests/<module>/main.swift logic tests, compiled and run by build.sh
```

Do not give two source folders names that differ only by case: the macOS file system
is case-insensitive, so `sourcetrace/` and `SourceTrace/` are the same folder.

## `sourcetrace`

```bash
sourcetrace ~/Downloads/file.zip                # prints the origin URL
sourcetrace --json ~/Downloads/file.zip         # one JSON object
sourcetrace --help
```

Exit status is 0 when an origin is found for every file, 1 otherwise.

## Notes and limits

- **ClipVault** runs as a menu bar agent and keeps running after you close its window.
  Left click shows the clipboard, right click or option click shows the menu. History
  stays in memory only and is gone when the app quits. Turn on **Launch at Login** from
  the menu if you want it to start with your Mac. Notifications are off by default;
  turning them on asks macOS for permission once. The detector covers common patterns
  (provider tokens, JWTs, `key = value` pairs, private key headers, long hex strings).
  It is a safety net, not a guarantee. Clicking a row puts the item back on the
  clipboard and does not start the clear timer.
- **SourceTrace** can only report what macOS recorded. Files created on this Mac, or
  files whose quarantine attribute was removed, show "not found". SHA-256 is computed
  for files up to 512 MB; folders and larger files show size only. The signature and
  Gatekeeper rows come from `codesign` and `spctl`, so they can take a moment. In
  Finder, right click a file ▸ Services ▸ **Trace Origin with SourceTrace**. macOS lists
  that service only when SourceTrace sits in `/Applications` or `~/Applications`, so
  drag it there first, then launch it once.
- **Leftover Sweep** matches by app name and bundle ID, so a short app name can match
  more than one folder. It moves items to the Trash, never deletes them outright. It
  never asks for a password: an item is moved only when your account can write to its
  folder. Items in `/Library` or `/System` are listed with an **admin only** mark and
  are skipped.
- **Orphan scan** treats a dotted folder name as a bundle ID and checks it with
  LaunchServices. A leftover folder is listed only when no installed app owns that ID,
  a helper ID with the same prefix, or (for group containers) the same vendor prefix.
  Folders named after an app, like `Slack`, are not checked.
- **Recent Hub** cannot see opens inside other apps: macOS gives no API for that.
  Opens routed through Recent Hub are logged with exact times; other files come from
  the macOS recent list or from Spotlight's last-used date, and are labelled with
  where they came from.
- **Recent Hub full screen hiding** checks the window list: if a window covers the whole
  display, or the menu bar window is gone and the usable area fills the screen, the icon
  hides. Turn it off with right click ▸ Hide Icon in Full Screen.
- **Recent Hub controls:** left click opens the list, right click or option click opens
  the menu (Show, Open File, Refresh, Hide Icon in Full Screen, Quit).
