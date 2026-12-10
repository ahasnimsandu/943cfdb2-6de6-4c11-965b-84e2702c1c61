#!/bin/bash
# Build all four apps and the SourceTrace command line tool.
# SwiftPM and xcodebuild do not work on this machine, so this script calls swiftc
# directly and assembles the .app bundles by hand.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk"
TARGET="arm64-apple-macosx27.2.0"

FLAGS=(
  -sdk "$SDK"
  -I "$SDK/usr/include"
  -F "$SDK/System/Library/Frameworks"
  -L "$SDK/usr/lib/swift"
  -target "$TARGET"
  -O
)

build_app() {
  local name="$1"; shift
  local dir="$ROOT/$name"
  local sources=()
  local srcdir="$dir/Sources/$name"
  [ -d "$dir/Sources/GUI" ] && srcdir="$dir/Sources/GUI"
  for file in "$@"; do sources+=("$srcdir/$file"); done

  echo "==> Building $name"
  mkdir -p "$dir/build"
  swiftc "${FLAGS[@]}" "${sources[@]}" -o "$dir/build/$name"

  local bundle="$dir/$name.app"
  mkdir -p "$bundle/Contents/MacOS" "$bundle/Contents/Resources"
  cp "$dir/build/$name" "$bundle/Contents/MacOS/$name"
  cp "$dir/Info.plist" "$bundle/Contents/Info.plist"
  printf 'APPL????' > "$bundle/Contents/PkgInfo"
  codesign --force --deep --sign - "$bundle" >/dev/null 2>&1 || true
  echo "    $bundle"
}

build_app ClipVault ClipVault.swift ClipVaultApp.swift Views.swift main.swift
build_app SourceTrace Origin.swift SourceTraceApp.swift Views.swift main.swift
build_app LeftoverSweep LeftoverSweep.swift LeftoverSweepApp.swift Views.swift main.swift
build_app RecentHub RecentHub.swift RecentHubApp.swift Views.swift main.swift

echo "==> Building sourcetrace CLI"
mkdir -p "$ROOT/bin"
swiftc "${FLAGS[@]}" \
  "$ROOT/SourceTrace/Sources/GUI/Origin.swift" \
  "$ROOT/SourceTrace/Sources/CLI/SourceTraceCLI.swift" \
  -o "$ROOT/bin/sourcetrace"
echo "    $ROOT/bin/sourcetrace"

echo "==> Done"
