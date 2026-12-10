import AppKit
import Foundation
import Combine

enum RecentSource {
    /// The user opened this file and Recent Hub saw the open event.
    case opened
    /// The macOS shared recent-document list, the same store the Finder uses.
    case systemList
    /// Spotlight's last-used date, for opens nothing else recorded.
    case lastUsed

    var shortLabel: String {
        switch self {
        case .opened: return "opened"
        case .systemList: return "system list"
        case .lastUsed: return "last used"
        }
    }

    var order: Int {
        switch self {
        case .opened: return 0
        case .systemList: return 1
        case .lastUsed: return 2
        }
    }
}

/// Reads the macOS recent-documents store: `com.apple.LSSharedFileList.*.sfl3/4`.
/// The files keep bookmark blobs; each blob starts with "book" and a 32-bit
/// little-endian length at offset 4.
enum SharedFileListReader {
    static func recentFiles(limit: Int = 80) -> [(path: String, date: Date?)] {
        let appSupport = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let base = appSupport.appendingPathComponent("com.apple.sharedfilelist", isDirectory: true)
        let perApp = base.appendingPathComponent("com.apple.LSSharedFileList.ApplicationRecentDocuments", isDirectory: true)

        var files: [URL] = []
        for name in ["com.apple.LSSharedFileList.RecentDocuments.sfl4",
                     "com.apple.LSSharedFileList.RecentDocuments.sfl3"] {
            let url = base.appendingPathComponent(name)
            if FileManager.default.fileExists(atPath: url.path) { files.append(url) }
        }
        if let children = try? FileManager.default.contentsOfDirectory(
            at: perApp, includingPropertiesForKeys: [.contentModificationDateKey], options: [.skipsHiddenFiles]
        ) {
            files += children.filter { $0.lastPathComponent.hasSuffix(".sfl3") || $0.lastPathComponent.hasSuffix(".sfl4") }
        }

        var seen = Set<String>()
        var out: [(String, Date?)] = []

        for file in files {
            guard let data = try? Data(contentsOf: file), !data.isEmpty else { continue }
            let modified = try? file.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate
            for url in bookmarks(in: data) {
                guard out.count < limit else { break }
                let path = url.path
                guard !seen.contains(path) else { continue }
                guard FileManager.default.fileExists(atPath: path) else { continue }
                seen.insert(path)
                out.append((path, modified ?? nil))
            }
        }
        return out
    }

    /// Find and resolve every bookmark blob inside a shared file list.
    static func bookmarks(in data: Data) -> [URL] {
        var results: [URL] = []
        let bytes = [UInt8](data)
        guard bytes.count > 16 else { return results }

        var index = 0
        while index + 8 <= bytes.count {
            if bytes[index] == 0x62, bytes[index + 1] == 0x6f, bytes[index + 2] == 0x6f, bytes[index + 3] == 0x6b {
                let length = Int(bytes[index + 4])
                    | (Int(bytes[index + 5]) << 8)
                    | (Int(bytes[index + 6]) << 16)
                    | (Int(bytes[index + 7]) << 24)
                if length > 32, length <= 65536, index + length <= bytes.count {
                    let slice = data.subdata(in: index..<(index + length))
                    var stale = false
                    if let url = try? URL(resolvingBookmarkData: slice, options: [], relativeTo: nil, bookmarkDataIsStale: &stale),
                       url.isFileURL {
                        results.append(url)
                    }
                }
            }
            index += 1
        }
        return results
    }
}

struct RecentFile: Identifiable, Equatable {
    let url: URL
    let name: String
    let icon: NSImage?
    let date: Date?
    let source: RecentSource

    var id: String { url.path }

    static func == (lhs: RecentFile, rhs: RecentFile) -> Bool {
        lhs.id == rhs.id && lhs.date == rhs.date && lhs.source == rhs.source
    }
}

extension Notification.Name {
    static let openLogChanged = Notification.Name("RecentHub.openLogChanged")
}

/// A durable log of file opens that Recent Hub itself sees: Finder "Open With",
/// a drop on the Dock icon, the Open panel, drops on the popover, and clicks.
final class OpenLog {
    static let shared = OpenLog()

    private(set) var opens: [String: Date] = [:]
    private let fileURL: URL

    private init() {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let dir = base.appendingPathComponent("RecentHub", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        fileURL = dir.appendingPathComponent("opens.plist")
        load()
    }

    private func load() {
        guard let data = try? Data(contentsOf: fileURL),
              let plist = try? PropertyListSerialization.propertyList(from: data, options: [], format: nil) else { return }
        if let dict = plist as? [String: Date] {
            opens = dict
        } else if let dict = plist as? [String: Any] {
            opens = dict.compactMapValues { $0 as? Date }
        }
    }

    func record(_ url: URL) {
        let path = url.standardizedFileURL.path
        guard FileManager.default.fileExists(atPath: path) else { return }
        opens[path] = Date()
        prune()
        save()
        NotificationCenter.default.post(name: .openLogChanged, object: nil)
    }

    func removeAll() {
        opens.removeAll()
        save()
        NotificationCenter.default.post(name: .openLogChanged, object: nil)
    }

    func remove(_ url: URL) {
        opens.removeValue(forKey: url.standardizedFileURL.path)
        save()
        NotificationCenter.default.post(name: .openLogChanged, object: nil)
    }

    private func prune() {
        let cutoff = Date().addingTimeInterval(-60 * 60 * 24 * 90)
        opens = opens.filter { $0.value > cutoff }
        if opens.count > 300 {
            let kept = opens.sorted { $0.value > $1.value }.prefix(300)
            opens = Dictionary(uniqueKeysWithValues: kept.map { ($0.key, $0.value) })
        }
    }

    private func save() {
        guard let data = try? PropertyListSerialization.data(fromPropertyList: opens, format: .binary, options: 0) else { return }
        try? data.write(to: fileURL, options: .atomic)
    }
}

final class RecentFileStore: ObservableObject {
    static let shared = RecentFileStore()

    @Published var files: [RecentFile] = []
    @Published var isLoading: Bool = false
    @Published var note: String = ""
    @Published var pinned: [String] = UserDefaults.standard.stringArray(forKey: "pinnedPaths") ?? []

    private var observer: NSObjectProtocol?
    private var isLoadingList = false

    private init() {}

    func start() {
        observer = NotificationCenter.default.addObserver(
            forName: .openLogChanged, object: nil, queue: .main
        ) { [weak self] _ in
            self?.refresh()
        }
        refresh()
    }

    func noteOpened(_ url: URL) {
        OpenLog.shared.record(url)
    }

    func clearHistory() {
        OpenLog.shared.removeAll()
    }

    func forget(_ url: URL) {
        OpenLog.shared.remove(url)
    }

    func reveal(_ url: URL) {
        NSWorkspace.shared.activateFileViewerSelecting([url])
    }

    /// Files that match the search text, pinned items first. An empty search shows everything.
    func filtered(by query: String) -> [RecentFile] {
        let search = query.trimmingCharacters(in: .whitespaces).lowercased()
        let matched = search.isEmpty ? files : files.filter {
            $0.name.lowercased().contains(search) || $0.url.path.lowercased().contains(search)
        }
        let pinnedFiles = pinned.compactMap { path -> RecentFile? in
            if let existing = matched.first(where: { $0.url.path == path }) { return existing }
            guard FileManager.default.fileExists(atPath: path) else { return nil }
            return RecentFile(
                url: URL(fileURLWithPath: path),
                name: URL(fileURLWithPath: path).lastPathComponent,
                icon: NSWorkspace.shared.icon(forFile: path),
                date: nil,
                source: .opened
            )
        }
        let pinnedPaths = Set(pinnedFiles.map { $0.url.path })
        return pinnedFiles + matched.filter { !pinnedPaths.contains($0.url.path) }
    }

    func refresh() {
        guard !isLoadingList else { return }
        isLoadingList = true
        isLoading = true

        let opened = OpenLog.shared.opens
        let system = SharedFileListReader.recentFiles(limit: 80)
        Self.fetchLastUsed { used in
            self.files = Self.merge(opened: opened, system: system, lastUsed: used)
            self.note = Self.summary(opened: opened.count, extra: system.count + used.count)
            self.isLoading = false
            self.isLoadingList = false
        }
    }

    func isPinned(_ url: URL) -> Bool {
        pinned.contains(url.path)
    }

    func togglePin(_ url: URL) {
        let path = url.path
        if let index = pinned.firstIndex(of: path) {
            pinned.remove(at: index)
        } else {
            pinned.insert(path, at: 0)
            if pinned.count > 20 { pinned.removeLast() }
        }
        UserDefaults.standard.set(pinned, forKey: "pinnedPaths")
    }

    private static func merge(
        opened: [String: Date],
        system: [(path: String, date: Date?)],
        lastUsed: [(path: String, date: Date?)]
    ) -> [RecentFile] {
        var seen = Set<String>()
        var result: [RecentFile] = []

        for (path, date) in opened.sorted(by: { $0.value > $1.value }).prefix(40) {
            guard FileManager.default.fileExists(atPath: path) else { continue }
            seen.insert(path)
            result.append(makeFile(path: path, date: date, source: .opened))
        }

        for entry in system {
            guard result.count < 70 else { break }
            guard !seen.contains(entry.path) else { continue }
            guard FileManager.default.fileExists(atPath: entry.path) else { continue }
            seen.insert(entry.path)
            result.append(makeFile(path: entry.path, date: entry.date, source: .systemList))
        }

        for entry in lastUsed {
            guard result.count < 90 else { break }
            guard !seen.contains(entry.path) else { continue }
            guard FileManager.default.fileExists(atPath: entry.path) else { continue }
            seen.insert(entry.path)
            result.append(makeFile(path: entry.path, date: entry.date, source: .lastUsed))
        }

        return result
    }

    private static func makeFile(path: String, date: Date?, source: RecentSource) -> RecentFile {
        let url = URL(fileURLWithPath: path)
        return RecentFile(
            url: url,
            name: url.lastPathComponent,
            icon: NSWorkspace.shared.icon(forFile: path),
            date: date,
            source: source
        )
    }

    private static func summary(opened: Int, extra: Int) -> String {
        if opened == 0 && extra == 0 { return "nothing yet" }
        if opened == 0 { return "\(extra) last used" }
        return "\(opened) open\(opened == 1 ? "" : "s") logged"
    }

    /// Spotlight's last-used date. NSMetadataQuery needs a run loop, so this runs
    /// on the main queue and reports back when gathering finishes (or after a timeout).
    private static func fetchLastUsed(completion: @escaping ([(path: String, date: Date?)]) -> Void) {
        guard Thread.isMainThread else {
            DispatchQueue.main.async { fetchLastUsed(completion: completion) }
            return
        }

        let monthAgo = Date().addingTimeInterval(-86400 * 30) as NSDate
        let query = NSMetadataQuery()
        query.searchScopes = [NSMetadataQueryUserHomeScope]
        query.predicate = NSPredicate(format: "kMDItemLastUsedDate >= %@", monthAgo)
        query.sortDescriptors = [NSSortDescriptor(key: NSMetadataItemLastUsedDateKey, ascending: false)]

        var finished = false
        var observer: NSObjectProtocol?

        func finish() {
            guard !finished else { return }
            finished = true
            query.disableUpdates()
            query.stop()
            if let observer {
                NotificationCenter.default.removeObserver(observer)
            }

            var results: [(String, Date?)] = []
            let items = (query.results as? [NSMetadataItem]) ?? []
            for item in items {
                guard results.count < 60 else { break }
                // NSMetadataItemURLKey is empty on macOS 26+, so read the path.
                var path = item.value(forAttribute: NSMetadataItemPathKey) as? String
                if path == nil, let url = item.value(forAttribute: NSMetadataItemURLKey) as? URL {
                    path = url.path
                }
                guard let filePath = path, !filePath.isEmpty else { continue }
                if filePath.contains("/Library/") || filePath.contains("/.Trash/") { continue }
                // Files only: Spotlight also returns folders and app bundles.
                var isDirectory: ObjCBool = false
                guard FileManager.default.fileExists(atPath: filePath, isDirectory: &isDirectory),
                      !isDirectory.boolValue else { continue }
                let date = item.value(forAttribute: NSMetadataItemLastUsedDateKey) as? Date
                results.append((filePath, date))
            }
            completion(results)
        }

        observer = NotificationCenter.default.addObserver(
            forName: .NSMetadataQueryDidFinishGathering, object: query, queue: .main
        ) { _ in finish() }

        query.start()
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) { finish() }
    }
}
