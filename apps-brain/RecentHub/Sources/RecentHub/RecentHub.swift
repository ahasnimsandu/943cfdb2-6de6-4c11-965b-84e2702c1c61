import AppKit
import Foundation
import Combine

enum RecentSource {
    /// The user opened this file and Recent Hub saw the open event.
    case opened
    /// System record: Spotlight's last-used date for apps Recent Hub cannot watch.
    case lastUsed
}

struct RecentFile: Identifiable, Equatable {
    let url: URL
    let name: String
    let icon: NSImage?
    let date: Date?
    let source: RecentSource

    var id: String { url.path }

    var shortName: String {
        name.count > 60 ? String(name.prefix(57)) + "…" : name
    }

    static func == (lhs: RecentFile, rhs: RecentFile) -> Bool {
        lhs.id == rhs.id && lhs.date == rhs.date && lhs.source == rhs.source
    }
}

extension Notification.Name {
    static let openLogChanged = Notification.Name("RecentHub.openLogChanged")
}

/// A durable log of file opens that Recent Hub itself sees: Finder "Open With",
/// drag onto the Dock icon, the Open panel, drops on the popover, and clicks.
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

    func load() {
        guard let data = try? Data(contentsOf: fileURL),
              let plist = try? PropertyListSerialization.propertyList(from: data, options: [], format: nil),
              let dict = plist as? [String: Date] else { return }
        opens = dict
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

    private var observer: NSObjectProtocol?

    private init() {}

    func start() {
        observer = NotificationCenter.default.addObserver(
            forName: .openLogChanged, object: nil, queue: .main
        ) { [weak self] _ in
            self?.refresh()
        }
        refresh()
    }

    /// Record a real open event, then rebuild the list.
    func noteOpened(_ url: URL) {
        OpenLog.shared.record(url)
        if observer == nil { refresh() }
    }

    func clearHistory() {
        OpenLog.shared.removeAll()
    }

    func refresh() {
        isLoading = true
        DispatchQueue.global(qos: .userInitiated).async {
            let opened = OpenLog.shared.opens
            let used = Self.fetchLastUsed(limit: 60)
            DispatchQueue.main.async {
                self.files = Self.merge(opened: opened, lastUsed: used)
                self.note = Self.summary(opened: opened.count, lastUsed: used.count)
                self.isLoading = false
            }
        }
    }

    private static func merge(opened: [String: Date], lastUsed: [(path: String, date: Date?)]) -> [RecentFile] {
        var seen = Set<String>()
        var result: [RecentFile] = []

        for (path, date) in opened.sorted(by: { $0.value > $1.value }).prefix(40) {
            guard FileManager.default.fileExists(atPath: path) else { continue }
            seen.insert(path)
            result.append(makeFile(path: path, date: date, source: .opened))
        }

        for entry in lastUsed {
            guard !seen.contains(entry.path) else { continue }
            guard FileManager.default.fileExists(atPath: entry.path) else { continue }
            seen.insert(entry.path)
            result.append(makeFile(path: entry.path, date: entry.date, source: .lastUsed))
            if result.count >= 60 { break }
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

    private static func summary(opened: Int, lastUsed: Int) -> String {
        if opened == 0 && lastUsed == 0 { return "" }
        if opened == 0 { return "No opens logged yet" }
        return "\(opened) open\(opened == 1 ? "" : "s") logged"
    }

    /// Spotlight's last-used date. This is the field the Finder's Recents view
    /// reads, and it is set on open, not on save.
    private static func fetchLastUsed(limit: Int) -> [(path: String, date: Date?)] {
        let monthAgo = Date().addingTimeInterval(-86400 * 30)
        let predicate = NSPredicate(format: "kMDItemLastUsedDate >= %@", monthAgo as NSDate)

        let query = NSMetadataQuery()
        query.searchScopes = [NSMetadataQueryUserHomeScope]
        query.predicate = predicate
        query.sortDescriptors = [NSSortDescriptor(key: NSMetadataItemLastUsedDateKey, ascending: false)]

        query.start()
        Thread.sleep(forTimeInterval: 0.6)

        var results: [(String, Date?)] = []
        if let items = query.results as? [NSMetadataItem] {
            for item in items {
                guard let url = item.value(forAttribute: NSMetadataItemURLKey) as? URL else { continue }
                guard url.isFileURL else { continue }
                if url.path.contains("/Library/") { continue }
                let date = item.value(forAttribute: NSMetadataItemLastUsedDateKey) as? Date
                results.append((url.path, date))
                if results.count >= limit { break }
            }
        }
        query.stop()
        return results
    }
}
