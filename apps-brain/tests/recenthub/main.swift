import Foundation

var failures = 0
func check(_ name: String, _ condition: Bool) {
    print(condition ? "  ok   \(name)" : "  FAIL \(name)")
    if !condition { failures += 1 }
}

// Build a real bookmark, wrap it like a shared file list, and read it back.
let target = URL(fileURLWithPath: "/tmp/recenthub-test-\(UUID().uuidString).txt")
try? "hello".write(to: target, atomically: true, encoding: .utf8)

guard let bookmark = try? target.bookmarkData(options: [], includingResourceValuesForKeys: nil, relativeTo: nil) else {
    print("  FAIL could not make a bookmark")
    exit(1)
}

var fake = Data([0xde, 0xad, 0xbe, 0xef])
fake.append(bookmark)
fake.append(Data(repeating: 0x00, count: 8))

let found = SharedFileListReader.bookmarks(in: fake)
check("bookmark found", found.count == 1)
check("bookmark resolves to the file", found.first?.lastPathComponent == target.lastPathComponent)

// Random bytes must not crash or produce URLs.
let noise = Data((0..<400).map { _ in UInt8.random(in: 0...255) })
check("noise gives nothing", SharedFileListReader.bookmarks(in: noise).isEmpty)
check("empty data gives nothing", SharedFileListReader.bookmarks(in: Data()).isEmpty)

// Real store on this machine must not crash.
let real = SharedFileListReader.recentFiles(limit: 20)
print("  info shared recent list on this Mac: \(real.count) file(s)")
check("reader runs on the real store", real.count >= 0)

try? FileManager.default.removeItem(at: target)

print(failures == 0 ? "recenthub: all good" : "recenthub: \(failures) failed")
exit(failures == 0 ? 0 : 1)
