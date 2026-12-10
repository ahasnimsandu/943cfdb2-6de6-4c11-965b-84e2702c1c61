import Foundation
import CoreFoundation

struct FileOrigin {
    let url: URL?
    let originURL: URL?
    let date: Date?
    let source: String
}

func readQuarantineData(for fileURL: URL) -> Data? {
    let path = fileURL.path
    let needed = getxattr(path, "com.apple.quarantine", nil, 0, 0, XATTR_NOFOLLOW)
    if needed <= 0 { return nil }
    let size = Int(needed)
    var data = Data(count: size)
    data.withUnsafeMutableBytes { buf in
        let ptr = buf.baseAddress!.assumingMemoryBound(to: UInt8.self)
        _ = getxattr(path, "com.apple.quarantine", ptr, size, 0, XATTR_NOFOLLOW)
    }
    return data
}

func findOrigin(for fileURL: URL) -> FileOrigin {
    if let data = readQuarantineData(for: fileURL) {
        let raw = String(data: data, encoding: .utf8) ?? ""
        var url: URL?
        var date: Date?

        if let match = raw.range(of: "URL=([^;]+)", options: .regularExpression) {
            var s = String(raw[match])
            s = String(s.dropFirst(4))
            if let u = URL(string: s) { url = u }
        }

        if let match = raw.range(of: "Timestamp=(\\d+)", options: .regularExpression) {
            var s = String(raw[match])
            s = String(s.dropFirst(9))
            if let ts = UInt64(s), ts > 0 {
                if ts > 1_000_000_000_000 {
                    date = Date(timeIntervalSince1970: Double(ts) / 1000)
                } else {
                    date = Date(timeIntervalSince1970: Double(ts))
                }
            }
        }

        let source: String
        if url != nil { source = "quarantine" }
        else if !raw.isEmpty { source = "quarantine (no URL)" }
        else { source = "none" }

        return FileOrigin(url: url, originURL: nil, date: date, source: source)
    }

    let cfURL = fileURL as CFURL
    let key = CFStringCreateWithCString(kCFAllocatorDefault, "kCFURLDownloadOriginURLKey", 0x08000100)!
    var value: CFTypeRef?
    if CFURLCopyResourcePropertyForKey(cfURL, key, &value, nil) == true, let v = value {
        if CFGetTypeID(v) == CFURLGetTypeID() {
            let u = (v as! CFURL) as URL
            return FileOrigin(url: u, originURL: nil, date: nil, source: "download attribute")
        }
    }

    return FileOrigin(url: nil, originURL: nil, date: nil, source: "not found")
}

func eprint(_ s: String) { FileHandle.standardError.write(Data(s.utf8 + Data([10]))) }

// CLI entry point
let arg = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : nil
guard let filePath = arg else {
    eprint("Usage: sourcetrace <file>")
    eprint("Prints the origin URL of a file, if known.")
    exit(1)
}
let url = URL(fileURLWithPath: filePath)
guard FileManager.default.fileExists(atPath: url.path) else {
    eprint("File not found: \(filePath)")
    exit(1)
}

let origin = findOrigin(for: url)

if let u = origin.url {
    print(u.absoluteString)
    if let d = origin.date {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withFullDate, .withTime]
        eprint("# opened: \(formatter.string(from: d))")
    }
    eprint("# source: \(origin.source)")
} else {
    if origin.source == "quarantine (no URL)" {
        eprint("# file is quarantined but has no URL")
    } else {
        eprint("# origin not found")
    }
    exit(1)
}
