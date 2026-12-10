# Four small macOS apps

Hand-built AppKit + SwiftUI utilities. Each one does a single job, keeps all data on
your Mac, and has no network code.

| App | Version | What it does |
|---|---|---|
| **ClipVault** | 1.1.0 | Watches the clipboard, marks passwords, API keys and tokens, and clears the clipboard after a delay you set. Keeps a short "recently cleared" list so you can put an item back. |
| **SourceTrace** | 1.1.0 | Shows the URL a file was downloaded from, using the quarantine record macOS writes. Also a command line tool, `sourcetrace`. |
| **Leftover Sweep** | 1.1.0 | Finds files an app leaves behind after you delete it: Application Support, Caches, Preferences, Containers, Saved State, Launch Agents and more. Moves them to the Trash. |
| **Recent Hub** | 2.1.0 | Menu bar list of files you opened. Logs real open events and adds Spotlight's last-used files as a fallback. |

## Build

SwiftPM and `xcodebuild` do not work on this machine, so the build is a script that
calls `swiftc` and assembles the `.app` bundles by hand:

```bash
cd apps-brain
./build.sh
```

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

- **ClipVault** sees only text and file URLs on the clipboard. The detector covers
  common patterns (provider tokens, JWTs, `key = value` pairs, private key headers,
  long hex strings). It is a safety net, not a guarantee.
- **SourceTrace** can only report what macOS recorded. Files created on this Mac, or
  files whose quarantine attribute was removed, show "not found".
- **Leftover Sweep** matches by app name and bundle ID, so a short app name can match
  more than one folder. It moves items to the Trash, never deletes them outright, and
  it will not touch `/Library` or `/System` (those need `sudo`); it lists them instead.
- **Recent Hub** cannot see opens inside other apps: macOS gives no API for that. Opens
  routed through Recent Hub are logged with exact times; other files come from
  Spotlight's last-used date, and are labelled "last used".
