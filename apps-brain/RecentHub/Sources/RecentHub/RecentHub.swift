import AppKit
import Foundation
import CoreSpotlight

struct RecentFile: Identifiable, Equatable {
    let id = UUID()
    let url: URL
    let name: String
    let icon: NSImage?
    let date: Date?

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

        // Use Spotlight to find recently modified files in the user's home
        let home = FileManager.default.homeDirectoryForCurrentUser
        let predicate = NSPredicate(format: "kMDItemContentModificationDate >= %@ AND kMDItemFSContentChangeDate >= %@",
            Date().addingTimeInterval(-86400 * 7) as NSDate,
            Date().addingTimeInterval(-86400 * 7) as NSDate)

        let query = NSMetadataQuery()
        query.searchScopes = [NSMetadataQueryUserHomeScope]
        query.predicate = predicate
        query.sortDescriptors = [NSSortDescriptor(key: NSMetadataItemContentModificationDateKey, ascending: false)]

        query.start()
        // Give it a moment to populate
        Thread.sleep(forTimeInterval: 0.5)

        if let items = query.results as? [NSMetadataItem] {
            for item in items.prefix(50) {
                if let urlString = item.value(forAttribute: NSMetadataItemURLKey) as? String,
                   let url = URL(string: urlString),
                   url.isFileURL {
                    let name = url.lastPathComponent
                    let icon = NSWorkspace.shared.icon(forFile: url.path)
                    let modDate = item.value(forAttribute: NSMetadataItemContentModificationDateKey) as? Date
                    results.append(RecentFile(url: url, name: name, icon: icon, date: modDate))
                }
            }
        }

        query.stop()
        return results
    }
}
