import Foundation

var failures = 0
func check(_ name: String, _ condition: Bool) {
    print(condition ? "  ok   \(name)" : "  FAIL \(name)")
    if !condition { failures += 1 }
}

// Quarantine parsing
let raw = "0081;6F000000;Safari;ABC-123;URL=https://example.com/file.zip;"
let fields = OriginFinder.parseQuarantine(raw)
check("parses URL field", fields["URL"] == "https://example.com/file.zip")
check("parses agent", fields["AgentName"] == nil || fields["AgentName"] == "Safari")
check("ignores empty pieces", !fields.keys.contains(""))

// Rewriting a file with a quarantine attribute gives the URL back
let path = "/tmp/sourcetrace-test-\(UUID().uuidString).zip"
try? "data".write(toFile: path, atomically: true, encoding: .utf8)
setxattr(path, "com.apple.quarantine", raw, raw.utf8.count, 0, XATTR_NOFOLLOW)
let origin = OriginFinder.findOrigin(for: URL(fileURLWithPath: path))
check("quarantine source", origin.source == .quarantine)
check("origin url found", origin.originURL?.absoluteString == "https://example.com/file.zip")
check("quarantine flag", origin.quarantinedWithoutURL == false)
check("sha256 is 64 hex chars", (origin.sha256?.count ?? 0) == 64)
check("size is 4 bytes", origin.fileSize == 4)
check("details mentions the URL", origin.detailsText.contains("https://example.com/file.zip"))
try? FileManager.default.removeItem(atPath: path)

// File with no quarantine record
let clean = "/tmp/sourcetrace-clean-\(UUID().uuidString).txt"
try? "x".write(toFile: clean, atomically: true, encoding: .utf8)
let cleanOrigin = OriginFinder.findOrigin(for: URL(fileURLWithPath: clean))
check("clean file has no origin", cleanOrigin.originURL == nil)
check("clean file is not found", cleanOrigin.source == .notFound)
try? FileManager.default.removeItem(atPath: clean)

// Trust text
let trust = FileTrust(signingID: "com.example.app", teamID: "ABCDE12345", isSigned: true, verdict: .accepted, detail: nil)
check("signature text", trust.signatureText == "com.example.app · team ABCDE12345")
check("verdict text", trust.verdictText == "accepted")
let unsigned = FileTrust(signingID: nil, teamID: nil, isSigned: false, verdict: .rejected, detail: "source: no signature")
check("unsigned text", unsigned.signatureText == "not signed")
check("rejected text", unsigned.verdictText.hasPrefix("rejected"))

print(failures == 0 ? "sourcetrace: all good" : "sourcetrace: \(failures) failed")
exit(failures == 0 ? 0 : 1)
