import AppKit
import Foundation
import CoreSpotlight

struct RecentFile: Identifiable, Equatable {
    let id = UUID()
    let url: URL
    let name: String
    let icon: NSImage?
    let lastUsed: Date?
    let modified: Date?

    var shortName: String {
        if name.count > 60 {
            return String(name.prefix(57)) + "…"
        }
        return name
    }
}

final class RecentFileStore: ObservableObject {
    static let shared = RecentFileStore()

    @Published var files: [RecentFile] = []
    @Published var isLoading: Bool = false
    private var query: NSMetadataQuery?

    private init() {}

    func refresh() {
        isLoading = true
        files = []
        DispatchQueue.global(qos: .userInitiated).async {
            let items = Self.fetchRecentFiles()
            DispatchQueue.main.async {
                self.files = items
                self.isLoading = false
            }
        }
    }

    static func fetchRecentFiles() -> [RecentFile] {
        var results: [RecentFile] = []

        let weekAgo = Date().addingTimeInterval(-86400 * 7)
        let predicate = NSPredicate(format: "kMDItemLastUsedDate >= %@", weekAgo as NSDate)

        let query = NSMetadataQuery()
        query.searchScopes = [NSMetadataQueryUserHomeScope]
        query.predicate = predicate
        query.sortDescriptors = [
            NSSortDescriptor(key: NSMetadataItemLastUsedDateKey, ascending: false)
        ]

        query.start()
        Thread.sleep(forTimeInterval: 0.5)

        if let items = query.results as? [NSMetadataItem] {
            for item in items.prefix(50) {
                if let urlString = item.value(forAttribute: NSMetadataItemURLKey) as? String,
                   let url = URL(string: urlString),
                   url.isFileURL {
                    let name = url.lastPathComponent
                    let icon = NSWorkspace.shared.icon(forFile: url.path)
                    let lastUsed = item.value(forAttribute: NSMetadataItemLastUsedDateKey) as? Date
                    let modified = item.value(forAttribute: NSMetadataItemContentModificationDateKey) as? Date
                    results.append(RecentFile(url: url, name: name, icon: icon, lastUsed: lastUsed, modified: modified))
                }
            }
        }

        query.stop()
        return results
    }
}
