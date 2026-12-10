import AppKit
import Foundation
import CoreFoundation

struct FileOrigin: Identifiable, Equatable {
    let id = UUID()
    let fileURL: URL
    let fileName: String
    let size: Int64
    let modifiedDate: Date?
    let originURL: URL?
    let originDate: Date?
    let source: OriginSource
    let rawQuarantineData: String?

    enum OriginSource: String, Equatable, CaseIterable {
        case quarantine = "Quarantine attribute"
        case downloadAttribute = "Download attribute"
        case browserHistory = "Browser history"
        case unknown = "Unknown"

        var iconName: String {
            switch self {
            case .quarantine: return "shield.fill"
            case .downloadAttribute: return "arrow.down.circle"
            case .browserHistory: return "clock.fill"
            case .unknown: return "questionmark.circle"
            }
        }
    }

    var displayOrigin: String {
        if let url = originURL {
            return url.absoluteString
        }
        return "Not found"
    }

    var shortFileName: String {
        if fileName.count > 60 {
            return String(fileName.prefix(57)) + "…"
        }
        return fileName
    }
}

enum OriginFinder {

    static func findOrigin(for fileURL: URL) -> FileOrigin {
        let attributes = try? FileManager.default.attributesOfItem(atPath: fileURL.path)
        let size = (attributes?[.size] as? Int64) ?? 0
        let modified = attributes?[.modificationDate] as? Date

        // 1. Check quarantine xattr (most reliable)
        if let quarantineInfo = readQuarantineInfo(for: fileURL) {
            return FileOrigin(
                fileURL: fileURL,
                fileName: fileURL.lastPathComponent,
                size: size,
                modifiedDate: modified,
                originURL: quarantineInfo.url,
                originDate: quarantineInfo.date,
                source: .quarantine,
                rawQuarantineData: quarantineInfo.raw
            )
        }

        // 2. Check download origin attribute
        if let originURL = readDownloadOriginAttribute(for: fileURL) {
            return FileOrigin(
                fileURL: fileURL,
                fileName: fileURL.lastPathComponent,
                size: size,
                modifiedDate: modified,
                originURL: originURL,
                originDate: nil,
                source: .downloadAttribute,
                rawQuarantineData: nil
            )
        }

        // 3. Search browser history
        if let browserInfo = searchBrowserHistory(for: fileURL) {
            return FileOrigin(
                fileURL: fileURL,
                fileName: fileURL.lastPathComponent,
                size: size,
                modifiedDate: modified,
                originURL: browserInfo.url,
                originDate: browserInfo.date,
                source: .browserHistory,
                rawQuarantineData: nil
            )
        }

        return FileOrigin(
            fileURL: fileURL,
            fileName: fileURL.lastPathComponent,
            size: size,
            modifiedDate: modified,
            originURL: nil,
            originDate: nil,
            source: .unknown,
            rawQuarantineData: nil
        )
    }

    private static func readQuarantineInfo(for fileURL: URL) -> (url: URL?, date: Date?, raw: String?)? {
        guard let data = readQuarantineData(for: fileURL) else { return nil }

        let raw = String(data: data, encoding: .utf8) ?? ""
        var url: URL?
        var date: Date?

        // Parse URL= key
        let urlPattern = try? NSRegularExpression(pattern: "URL=([^;]+)", options: [])
        if let match = urlPattern?.firstMatch(in: raw, range: NSRange(raw.startIndex..., in: raw)) {
            if let urlRange = Range(match.range(at: 1), in: raw) {
                let urlString = String(raw[urlRange]).trimmingCharacters(in: .whitespaces)
                if let parsedURL = URL(string: urlString) {
                    url = parsedURL
                }
            }
        }

        // Parse Timestamp= key (Unix timestamp in milliseconds sometimes, or seconds)
        let tsPattern = try? NSRegularExpression(pattern: "Timestamp=(\\d+)", options: [])
        if let match = tsPattern?.firstMatch(in: raw, range: NSRange(raw.startIndex..., in: raw)) {
            if let tsRange = Range(match.range(at: 1), in: raw) {
                let tsString = String(raw[tsRange])
                if let timestamp = UInt64(tsString), timestamp > 0 {
                    // Heuristic: if timestamp > 1e12, it's milliseconds
                    if timestamp > 1_000_000_000_000 {
                        date = Date(timeIntervalSince1970: Double(timestamp) / 1000)
                    } else {
                        date = Date(timeIntervalSince1970: Double(timestamp))
                    }
                }
            }
        }

        // Parse DownloadDate= key (ISO format)
        if date == nil {
            let datePattern = try? NSRegularExpression(
                pattern: "DownloadDate=(\\d{4}-\\d{2}-\\d{2}[T ]\\d{2}:\\d{2}:\\d{2})",
                options: []
            )
            if let match = datePattern?.firstMatch(in: raw, range: NSRange(raw.startIndex..., in: raw)) {
                if let dtRange = Range(match.range(at: 1), in: raw) {
                    let dateString = String(raw[dtRange])
                    let formatter = ISO8601DateFormatter()
                    date = formatter.date(from: dateString)
                }
            }
        }

        return (url, date, raw.isEmpty ? nil : raw)
    }

    private static func readQuarantineData(for fileURL: URL) -> Data? {
        let path = fileURL.path
        // First call: get required size
        let needed = getxattr(path, "com.apple.quarantine", nil, 0, 0, XATTR_NOFOLLOW)
        if needed <= 0 { return nil }
        var size = Int(needed)
        var data = Data(count: size)
        data.withUnsafeMutableBytes { buf in
            let ptr = buf.baseAddress!.assumingMemoryBound(to: UInt8.self)
            _ = getxattr(path, "com.apple.quarantine", ptr, size, 0, XATTR_NOFOLLOW)
        }
        return data
    }

    private static func readDownloadOriginAttribute(for fileURL: URL) -> URL? {
        let cfURL = fileURL as CFURL
        let key = CFStringCreateWithCString(kCFAllocatorDefault, "kCFURLDownloadOriginURLKey", 0x08000100)
        var value: CFTypeRef?
        let result = CFURLCopyResourcePropertyForKey(cfURL, key, &value, nil)
        if result == true, let urlValue = value {
            if CFGetTypeID(urlValue) == CFURLGetTypeID() {
                return (urlValue as! CFURL) as URL
            }
        }
        return nil
    }

    private static func searchBrowserHistory(for fileURL: URL) -> (url: URL?, date: Date?)? {
        let fileName = fileURL.lastPathComponent

        // Try Safari
        if let result = searchSafariDownloads(fileName: fileName) {
            return result
        }
        // Try Chrome
        if let result = searchChromeDownloads(fileName: fileName) {
            return result
        }
        // Try Firefox
        if let result = searchFirefoxDownloads(fileName: fileName) {
            return result
        }

        return nil
    }

    private static func searchSafariDownloads(fileName: String) -> (url: URL?, date: Date?)? {
        let dbPath = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Safari/History.db")
        guard FileManager.default.fileExists(atPath: dbPath.path),
              let results = querySQLite(dbPath: dbPath.path, table: "downloads",
                                         columns: ["url", "timestamp"],
                                         whereClause: "filename LIKE ?",
                                         params: ["%\(fileName)%"]) else {
            return nil
        }
        for row in results {
            if let urlString = row["url"] as? String,
               let url = URL(string: urlString) {
                var date: Date? = nil
                if let ts = row["timestamp"] as? Int64, ts > 0 {
                    date = Date(timeIntervalSince1970: Double(ts) / 1000)
                }
                return (url, date)
            }
        }
        return nil
    }

    private static func searchChromeDownloads(fileName: String) -> (url: URL?, date: Date?)? {
        let profilesDir = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support/Google/Chrome")
        guard let profiles = try? FileManager.default.contentsOfDirectory(atPath: profilesDir.path) else {
            return nil
        }
        for profile in profiles where profile.hasPrefix("Profile") || profile == "Default" {
            let dbPath = profilesDir.appendingPathComponent(profile).appendingPathComponent("History")
            if !FileManager.default.fileExists(atPath: dbPath.path) { continue }
            if let results = querySQLite(dbPath: dbPath.path, table: "downloads",
                                         columns: ["url", "start_time"],
                                         whereClause: "target LIKE ?",
                                         params: ["%\(fileName)%"]) {
                for row in results {
                    if let urlString = row["url"] as? String,
                       let url = URL(string: urlString) {
                        var date: Date? = nil
                        if let ts = row["start_time"] as? Int64, ts > 0 {
                            date = Date(timeIntervalSince1970: Double(ts) / 1000000)
                        }
                        return (url, date)
                    }
                }
            }
        }
        return nil
    }

    private static func searchFirefoxDownloads(fileName: String) -> (url: URL?, date: Date?)? {
        let profilesDir = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support/Firefox/Profiles")
        guard let profiles = try? FileManager.default.contentsOfDirectory(atPath: profilesDir.path) else {
            return nil
        }
        for profile in profiles {
            let dbPath = profilesDir.appendingPathComponent(profile).appendingPathComponent("places.sqlite")
            if !FileManager.default.fileExists(atPath: dbPath.path) { continue }
            if let results = querySQLite(dbPath: dbPath.path, table: "downloads",
                                         columns: ["source", "startDownloadDate"],
                                         whereClause: "source LIKE ?",
                                         params: ["%\(fileName)%"]) {
                for row in results {
                    if let urlString = row["source"] as? String,
                       let url = URL(string: urlString) {
                        var date: Date? = nil
                        if let ts = row["startDownloadDate"] as? Int64, ts > 0 {
                            date = Date(timeIntervalSince1970: Double(ts) / 1000)
                        }
                        return (url, date)
                    }
                }
            }
        }
        return nil
    }

    private static func querySQLite(dbPath: String, table: String, columns: [String], whereClause: String, params: [String]) -> [[String: Any]]? {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/sqlite3")
        process.arguments = ["-readonly", "-json", dbPath, "SELECT \(columns.joined(separator: ", ")) FROM \(table) WHERE \(whereClause);"]

        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = Pipe()

        do {
            try process.run()
            process.waitUntilExit()

            let data = pipe.fileHandleForReading.readDataToEndOfFile()
            guard let jsonStr = String(data: data, encoding: .utf8),
                  let jsonData = jsonStr.data(using: .utf8),
                  let results = try? JSONSerialization.jsonObject(with: jsonData) as? [[String: Any]] else {
                return nil
            }
            return results.isEmpty ? nil : results
        } catch {
            return nil
        }
    }
}

