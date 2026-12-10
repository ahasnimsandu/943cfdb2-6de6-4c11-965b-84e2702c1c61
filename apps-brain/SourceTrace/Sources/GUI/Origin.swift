import Foundation
import CoreFoundation
import CryptoKit
import Security

/// Where a file came from.
struct FileOrigin: Identifiable, Equatable {
    enum Source: Equatable {
        case quarantine
        case downloadAttribute
        case notFound

        var title: String {
            switch self {
            case .quarantine: return "Quarantine attribute"
            case .downloadAttribute: return "Download attribute"
            case .notFound: return "Not found"
            }
        }

        var iconName: String {
            switch self {
            case .quarantine: return "shield.lefthalf.filled"
            case .downloadAttribute: return "arrow.down.circle"
            case .notFound: return "questionmark.circle"
            }
        }
    }

    let id = UUID()
    let fileURL: URL
    let originURL: URL?
    let originDate: Date?
    let source: Source
    /// True when the file carries a quarantine attribute but no URL in it.
    let quarantinedWithoutURL: Bool
    let fileSize: Int64
    let sha256: String?
    let trust: FileTrust

    var fileName: String { fileURL.lastPathComponent }

    var sizeText: String {
        ByteCountFormatter.string(fromByteCount: fileSize, countStyle: .file)
    }

    /// Plain text summary for the clipboard.
    var detailsText: String {
        var lines = ["File: \(fileURL.path)"]
        if let originURL { lines.append("Origin: \(originURL.absoluteString)") }
        lines.append("Source: \(sourceTitle)")
        if let originDate { lines.append("Downloaded: \(originDate.formatted(date: .abbreviated, time: .shortened))") }
        lines.append("Size: \(sizeText)")
        if let sha256 { lines.append("SHA-256: \(sha256)") }
        lines.append("Signature: \(trust.signatureText)")
        lines.append("Gatekeeper: \(trust.verdictText)")
        return lines.joined(separator: "\n")
    }

    var sourceTitle: String {
        quarantinedWithoutURL ? "Quarantine (no URL)" : source.title
    }
}

/// What macOS thinks of the file: who signed it, and whether Gatekeeper accepts it.
struct FileTrust: Equatable {
    enum Verdict: Equatable {
        case accepted, rejected, unchecked, unknown
    }

    let signingID: String?
    let teamID: String?
    let isSigned: Bool
    let verdict: Verdict
    let detail: String?

    var signatureText: String {
        if !isSigned { return "not signed" }
        var parts: [String] = []
        if let signingID { parts.append(signingID) }
        if let teamID { parts.append("team \(teamID)") }
        return parts.isEmpty ? "signed" : parts.joined(separator: " · ")
    }

    var verdictText: String {
        switch verdict {
        case .accepted: return "accepted"
        case .rejected: return "rejected" + (detail.map { " (\($0))" } ?? "")
        case .unchecked: return "not checked (folder or system file)"
        case .unknown: return "unknown"
        }
    }
}

enum TrustChecker {
    static func check(_ url: URL) -> FileTrust {
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) else {
            return FileTrust(signingID: nil, teamID: nil, isSigned: false, verdict: .unknown, detail: nil)
        }
        if isDirectory.boolValue {
            return FileTrust(signingID: nil, teamID: nil, isSigned: false, verdict: .unchecked, detail: nil)
        }

        let codesign = run("/usr/bin/codesign", ["-dv", "--verbose=2", url.path])
        let signingID = firstMatch(codesign, prefix: "Identifier=")
        let teamID = firstMatch(codesign, prefix: "TeamIdentifier=")
        let signed = codesign.contains("Signature=") && !codesign.contains("code object is not signed")

        let spctl = run("/usr/sbin/spctl", ["-a", "-vv", "-t", "open", "--", url.path])
        let verdict: FileTrust.Verdict
        let detail: String?
        if spctl.contains("accepted") {
            verdict = .accepted
            detail = nil
        } else if spctl.contains("rejected") {
            verdict = .rejected
            detail = firstMatch(spctl, prefix: "source=").map { "source: \($0)" } ?? "rejected"
        } else {
            verdict = .unknown
            detail = nil
        }

        return FileTrust(
            signingID: signingID.map { $0.isEmpty ? "ad-hoc" : $0 },
            teamID: (teamID?.isEmpty ?? true) ? nil : teamID,
            isSigned: signed || signingID != nil,
            verdict: verdict,
            detail: detail
        )
    }

    private static func run(_ tool: String, _ arguments: [String]) -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: tool)
        process.arguments = arguments
        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = pipe
        do {
            try process.run()
            process.waitUntilExit()
        } catch {
            return ""
        }
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8) ?? ""
    }

    private static func firstMatch(_ text: String, prefix: String) -> String? {
        for line in text.split(separator: "\n") where line.hasPrefix(prefix) {
            return String(line.dropFirst(prefix.count)).trimmingCharacters(in: .whitespaces)
        }
        return nil
    }
}

enum OriginFinder {
    static func findOrigin(for fileURL: URL) -> FileOrigin {
        if let raw = quarantineString(for: fileURL) {
            let fields = parseQuarantine(raw)
            let url = fields["URL"].flatMap { makeURL(from: $0) }
            let date = fields["Timestamp"].flatMap { timestampDate($0) }
            let info = fileInfo(for: fileURL)
            return FileOrigin(
                fileURL: fileURL,
                originURL: url,
                originDate: date,
                source: .quarantine,
                quarantinedWithoutURL: url == nil,
                fileSize: info.size,
                sha256: info.hash,
                trust: TrustChecker.check(fileURL)
            )
        }

        let info = fileInfo(for: fileURL)

        if let url = downloadOriginURL(for: fileURL) {
            return FileOrigin(
                fileURL: fileURL,
                originURL: url,
                originDate: nil,
                source: .downloadAttribute,
                quarantinedWithoutURL: false,
                fileSize: info.size,
                sha256: info.hash,
                trust: TrustChecker.check(fileURL)
            )
        }

        return FileOrigin(
            fileURL: fileURL,
            originURL: nil,
            originDate: nil,
            source: .notFound,
            quarantinedWithoutURL: false,
            fileSize: info.size,
            sha256: info.hash,
            trust: TrustChecker.check(fileURL)
        )
    }

    /// Size and SHA-256 of the file. Hashing is capped so a huge file cannot hang the app.
    static func fileInfo(for fileURL: URL) -> (size: Int64, hash: String?) {
        let values = try? fileURL.resourceValues(forKeys: [.fileSizeKey, .totalFileAllocatedSizeKey, .isRegularFileKey])
        let size = Int64(values?.fileSize ?? 0)
        guard values?.isRegularFile == true, size > 0, size <= 512 * 1024 * 1024 else {
            return (size, nil)
        }
        guard let handle = try? FileHandle(forReadingFrom: fileURL) else { return (size, nil) }
        defer { try? handle.close() }

        var hasher = SHA256()
        var read: Int64 = 0
        while read < 512 * 1024 * 1024 {
            guard let chunk = try? handle.read(upToCount: 1 << 20), !chunk.isEmpty else { break }
            hasher.update(data: chunk)
            read += Int64(chunk.count)
        }
        let digest = hasher.finalize().map { String(format: "%02x", $0) }.joined()
        return (size, digest)
    }

    static func quarantineString(for fileURL: URL) -> String? {
        guard let data = quarantineData(for: fileURL) else { return nil }
        return String(data: data, encoding: .utf8)
    }

    private static func quarantineData(for fileURL: URL) -> Data? {
        let path = fileURL.path
        let needed = getxattr(path, "com.apple.quarantine", nil, 0, 0, XATTR_NOFOLLOW)
        guard needed > 0 else { return nil }
        let size = Int(needed)
        var data = Data(count: size)
        let read: Int = data.withUnsafeMutableBytes { buffer in
            guard let base = buffer.baseAddress else { return -1 }
            return getxattr(path, "com.apple.quarantine", base, size, 0, XATTR_NOFOLLOW)
        }
        guard read > 0 else { return nil }
        if read < size { return data.prefix(read) }
        return data
    }

    /// Quarantine value: `flags;hexTime;AgentName;UUID;URL=...;`
    static func parseQuarantine(_ raw: String) -> [String: String] {
        var fields: [String: String] = [:]
        for part in raw.split(separator: ";", omittingEmptySubsequences: true) {
            let piece = String(part)
            if let eq = piece.firstIndex(of: "=") {
                let key = String(piece[piece.startIndex..<eq]).trimmingCharacters(in: .whitespaces)
                let value = String(piece[piece.index(after: eq)...])
                fields[key] = value
            }
        }
        return fields
    }

    private static func makeURL(from raw: String) -> URL? {
        let value = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty else { return nil }
        if let url = URL(string: value), url.scheme != nil { return url }
        let decoded = value.removingPercentEncoding ?? value
        if let url = URL(string: decoded), url.scheme != nil { return url }
        return nil
    }

    private static func timestampDate(_ raw: String) -> Date? {
        let value = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard let number = UInt64(value), number > 0 else { return nil }
        // Some writers use milliseconds, others seconds.
        let seconds = number > 1_000_000_000_000 ? Double(number) / 1000 : Double(number)
        let date = Date(timeIntervalSince1970: seconds)
        // Reject nonsense outside 2001...2100.
        guard date.timeIntervalSince1970 > 978307200, date.timeIntervalSince1970 < 4_102_444_800 else { return nil }
        return date
    }

    /// Fallback: the private download-origin attribute that Safari and curl set.
    private static func downloadOriginURL(for fileURL: URL) -> URL? {
        guard let key = CFStringCreateWithCString(
            kCFAllocatorDefault, "kCFURLDownloadOriginURLKey", CFStringBuiltInEncodings.UTF8.rawValue
        ) else { return nil }

        var value: CFTypeRef?
        let copied = withUnsafeMutablePointer(to: &value) { pointer -> Bool in
            CFURLCopyResourcePropertyForKey(fileURL as CFURL, key, pointer, nil)
        }
        guard copied, let result = value else { return nil }

        if CFGetTypeID(result) == CFURLGetTypeID() {
            return (result as! CFURL) as URL
        }
        if CFGetTypeID(result) == CFStringGetTypeID() {
            return URL(string: result as! String)
        }
        return nil
    }
}
