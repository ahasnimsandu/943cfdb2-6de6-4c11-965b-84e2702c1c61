import Foundation

var failures = 0
func check(_ name: String, _ condition: Bool) {
    print(condition ? "  ok   \(name)" : "  FAIL \(name)")
    if !condition { failures += 1 }
}

typealias Orphans = LeftoverScan.OrphanScan

// Bundle ID shape
check("bundle id accepted", Orphans.isBundleID("com.vendor.app"))
check("two part id accepted", Orphans.isBundleID("com.vendor"))
check("file name rejected", !Orphans.isBundleID("Mac.apk"))
check("plain name rejected", !Orphans.isBundleID("Slack"))
check("group prefix rejected", !Orphans.isBundleID("group.com.vendor.app"))

// Team ID stripping
check("team id stripped", Orphans.normalizedID("6N38VWS5BX.ru.keepcoder.Telegram") == "ru.keepcoder.Telegram")
check("plain id kept", Orphans.normalizedID("com.vendor.app") == "com.vendor.app")

// Installed lookup against a system app
check("Safari is installed", Orphans.isInstalled("com.apple.Safari"))
check("made up app is not installed", !Orphans.isInstalled("com.nobody.neverinstalled"))
check("helper of installed app counts", Orphans.isInstalled("com.apple.Safari.Something"))

// Size counting on a small folder
let dir = URL(fileURLWithPath: "/tmp/leftover-test-\(UUID().uuidString)")
try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
try? "1234567890".write(to: dir.appendingPathComponent("a.txt"), atomically: true, encoding: .utf8)
try? FileManager.default.createDirectory(at: dir.appendingPathComponent("sub"), withIntermediateDirectories: true)
try? "12345".write(to: dir.appendingPathComponent("sub/b.txt"), atomically: true, encoding: .utf8)
let size = LeftoverScan.size(of: dir, isDirectory: true)
check("size counts nested files", size >= 15)
try? FileManager.default.removeItem(at: dir)

print(failures == 0 ? "leftover: all good" : "leftover: \(failures) failed")
exit(failures == 0 ? 0 : 1)
