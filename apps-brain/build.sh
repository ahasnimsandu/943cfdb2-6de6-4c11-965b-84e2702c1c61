#!/bin/bash
# Build all four apps, the SourceTrace CLI, run the logic tests, and pack releases.
# SwiftPM and xcodebuild do not work on this machine, so this script calls swiftc
# directly and assembles the .app bundles by hand.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk"
ARCHS=("arm64" "x86_64")
MIN_OS="13.0"

common_flags() {
  local arch="$1"
  echo "-sdk $SDK -I $SDK/usr/include -F $SDK/System/Library/Frameworks -L $SDK/usr/lib/swift -target ${arch}-apple-macosx${MIN_OS} -O"
}

build_app() {
  local name="$1"; shift
  local dir="$ROOT/$name"
  local srcdir="$dir/Sources/$name"
  [ -d "$dir/Sources/GUI" ] && srcdir="$dir/Sources/GUI"

  local sources=()
  for file in "$@"; do sources+=("$srcdir/$file"); done

  echo "==> Building $name"
  mkdir -p "$dir/build"

  local slices=()
  for arch in "${ARCHS[@]}"; do
    local out="$dir/build/$name-$arch"
    # shellcheck disable=SC2046
    swiftc $(common_flags "$arch") "${sources[@]}" -o "$out"
    slices+=("$out")
  done
  lipo -create "${slices[@]}" -output "$dir/build/$name"

  local bundle="$dir/$name.app"
  mkdir -p "$bundle/Contents/MacOS" "$bundle/Contents/Resources"
  cp "$dir/build/$name" "$bundle/Contents/MacOS/$name"
  cp "$dir/Info.plist" "$bundle/Contents/Info.plist"
  printf 'APPL????' > "$bundle/Contents/PkgInfo"
  # Ad-hoc signature so the bundle is valid. A real Developer ID can be set below.
  codesign --force --deep --sign - "$bundle" >/dev/null 2>&1 || true
  echo "    $bundle"
}

build_cli() {
  echo "==> Building sourcetrace CLI"
  mkdir -p "$ROOT/bin"
  local slices=()
  for arch in "${ARCHS[@]}"; do
    local out="$ROOT/bin/sourcetrace-$arch"
    # shellcheck disable=SC2046
    swiftc $(common_flags "$arch") \
      "$ROOT/SourceTrace/Sources/GUI/Origin.swift" \
      "$ROOT/SourceTrace/Sources/CLI/SourceTraceCLI.swift" \
      -o "$out"
    slices+=("$out")
  done
  lipo -create "${slices[@]}" -output "$ROOT/bin/sourcetrace"
  rm -f "$ROOT/bin/sourcetrace-arm64" "$ROOT/bin/sourcetrace-x86_64"
  echo "    $ROOT/bin/sourcetrace"
}

run_tests() {
  echo "==> Running tests"
  local failed=0
  for module in clipvault sourcetrace leftover recenthub; do
    local src="$ROOT/tests/$module/main.swift"
    [ -f "$src" ] || continue
    local extra=()
    case "$module" in
      clipvault) extra=("$ROOT/ClipVault/Sources/ClipVault/ClipVault.swift") ;;
      sourcetrace) extra=("$ROOT/SourceTrace/Sources/GUI/Origin.swift") ;;
      leftover) extra=("$ROOT/LeftoverSweep/Sources/LeftoverSweep/LeftoverSweep.swift") ;;
      recenthub) extra=("$ROOT/RecentHub/Sources/RecentHub/RecentHub.swift") ;;
    esac
    local bin="/tmp/appsbrain-test-$module"
    # shellcheck disable=SC2046
    if ! swiftc $(common_flags arm64) "${extra[@]}" "$src" -o "$bin"; then
      echo "    $module: BUILD FAIL"
      failed=1
      continue
    fi
    if "$bin"; then
      echo "    $module: pass"
    else
      echo "    $module: FAIL"
      failed=1
    fi
    rm -f "$bin"
  done
  if [ "$failed" -ne 0 ]; then
    echo "Tests failed."
    exit 1
  fi
}

package() {
  echo "==> Packaging"
  rm -rf "$ROOT/dist"
  mkdir -p "$ROOT/dist"
  for app in ClipVault SourceTrace LeftoverSweep RecentHub; do
    local version
    version=$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$ROOT/$app/Info.plist")
    ditto -c -k --sequesterRsrc --keepParent "$ROOT/$app/$app.app" "$ROOT/dist/$app-$version.zip"
  done
  ditto -c -k --keepParent "$ROOT/bin/sourcetrace" "$ROOT/dist/sourcetrace-cli.zip"
  ls -1 "$ROOT/dist"
}

build_app ClipVault ClipVault.swift ClipVaultApp.swift Views.swift main.swift
build_app SourceTrace Origin.swift SourceTraceApp.swift Views.swift main.swift
build_app LeftoverSweep LeftoverSweep.swift LeftoverSweepApp.swift Views.swift main.swift
build_app RecentHub RecentHub.swift RecentHubApp.swift Views.swift main.swift
build_cli
run_tests

if [ "${1:-}" = "--package" ]; then
  package
fi

echo "==> Done"
