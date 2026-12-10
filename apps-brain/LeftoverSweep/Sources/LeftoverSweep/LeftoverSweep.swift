import AppKit
import Foundation

struct LeftoverItem: Identifiable, Equatable {
    let id = UUID()
    let path: URL
    let name: String
    let kind: Kind
    let size: Int64
    let isDirectory: Bool
    /// True for /Library and /System locations: the app cannot move these to the Trash.
    let needsAdmin: Bool

    enum Kind: String, Equatable, CaseIterable {
        case applicationSupport = "Application Support"
        case cache = "Cache"
        case preference = "Preference"
        case log = "Log"
        case container = "Container"
        case groupContainer = "Group Container"
        case savedState = "Saved State"
        case receipt = "Receipt"
        case launchAgent = "Launch Agent"
        case launchDaemon = "Launch Daemon"

        var iconName: String {
            switch self {
            case .applicationSupport: return "folder"
            case .cache: return "memorychip"
            case .preference: return "gearshape"
            case .log: return "doc.text"
            case .container: return "square.split.2x1"
            case .groupContainer: return "square.on.square"
            case .savedState: return "clock.arrow.circlepath"
            case .receipt: return "ticket"
            case .launchAgent: return "bolt.horizontal"
            case .launchDaemon: return "bolt.horizontal.circle"
            }
        }
    }

    var shortPath: String {
        let path = self.path.path
        let home = FileManager.default.homeDirectoryForCurrentUser.path
        let shown = path.hasPrefix(home) ? "~" + path.dropFirst(home.count) : path
        return shown.count > 72 ? "…" + String(shown.suffix(70)) : String(shown)
    }

    var isSystemPath: Bool {
        let path = self.path.path
        return path.hasPrefix("/System/") || path.hasPrefix("/Library/")
    }
}

struct LeftoverScan {
    let queryAppName: String
    let queryBundleID: String?

    private var home: URL { FileManager.default.homeDirectoryForCurrentUser }
    private var bundleID: String? { queryBundleID ?? Self.bundleID(forAppNamed: queryAppName) }

    func scan() -> [LeftoverItem] {
        let id = bundleID
        var results: [LeftoverItem] = []

        results += scanApplicationSupport(bundleID: id)
        results += scanCaches(bundleID: id)
        results += scanPreferences(bundleID: id)
        results += scanLogs()
        results += scanContainers(bundleID: id)
        results += scanGroupContainers(bundleID: id)
        results += scanSavedState(bundleID: id)
        results += scanReceipts()
        results += scanLaunchItems(bundleID: id)

        // Remove duplicates (the same path can match by name and by bundle ID).
        var seen = Set<String>()
        let unique = results.filter { item in
            let key = item.path.path
            if seen.contains(key) { return false }
            seen.insert(key)
            return true
        }

        return unique.sorted { lhs, rhs in
            if lhs.kind != rhs.kind { return lhs.kind.rawValue < rhs.kind.rawValue }
            return lhs.path.path < rhs.path.path
        }
    }

    // MARK: - Locations

    private func scanApplicationSupport(bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let dirs = [
            home.appendingPathComponent("Library/Application Support"),
            URL(fileURLWithPath: "/Library/Application Support")
        ]
        for dir in dirs {
            items += matchChildren(of: dir, kind: .applicationSupport)
            if let id = bundleID {
                items += exact(dir.appendingPathComponent(id), kind: .applicationSupport)
            }
        }
        return items
    }

    private func scanCaches(bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let dirs = [
            home.appendingPathComponent("Library/Caches"),
            URL(fileURLWithPath: "/Library/Caches")
        ]
        for dir in dirs {
            items += matchChildren(of: dir, kind: .cache)
        }
        if let id = bundleID {
            items += exact(home.appendingPathComponent("Library/Caches/\(id)"), kind: .cache)
        }
        return items
    }

    private func scanPreferences(bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let dirs = [
            home.appendingPathComponent("Library/Preferences"),
            URL(fileURLWithPath: "/Library/Preferences")
        ]
        for dir in dirs {
            items += matchChildren(of: dir, kind: .preference)
            if let id = bundleID {
                items += exact(dir.appendingPathComponent(id + ".plist"), kind: .preference)
                for suffix in [".plist", ".plist.lockfile"] {
                    items += exact(dir.appendingPathComponent(id + suffix), kind: .preference)
                }
            }
        }
        // Group preferences live under the group prefix.
        if let id = bundleID, !id.hasPrefix("group:") {
            let groupDir = home.appendingPathComponent("Library/Preferences")
            if let children = try? FileManager.default.contentsOfDirectory(atPath: groupDir.path) {
                for child in children where child.contains(id) {
                    items += exact(groupDir.appendingPathComponent(child), kind: .preference)
                }
            }
        }
        return items
    }

    private func scanLogs() -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        items += matchChildren(of: home.appendingPathComponent("Library/Logs"), kind: .log)
        items += matchChildren(of: URL(fileURLWithPath: "/Library/Logs"), kind: .log)
        return items
    }

    private func scanContainers(bundleID: String?) -> [LeftoverItem] {
        guard let id = bundleID else { return [] }
        return exact(home.appendingPathComponent("Library/Containers/\(id)"), kind: .container)
    }

    private func scanGroupContainers(bundleID: String?) -> [LeftoverItem] {
        guard let id = bundleID else { return [] }
        let dir = home.appendingPathComponent("Library/Group Containers")
        var items = exact(dir.appendingPathComponent(id), kind: .groupContainer)
        let bare = id.hasPrefix("group.") ? String(id.dropFirst(6)) : id
        items += exact(dir.appendingPathComponent(bare), kind: .groupContainer)
        // Group containers are named <teamID>.<group>, so match the tail too.
        if let children = try? FileManager.default.contentsOfDirectory(atPath: dir.path) {
            for child in children where child.hasSuffix("." + bare) {
                items += exact(dir.appendingPathComponent(child), kind: .groupContainer)
            }
        }
        return items
    }

    private func scanSavedState(bundleID: String?) -> [LeftoverItem] {
        guard let id = bundleID else { return [] }
        return exact(
            home.appendingPathComponent("Library/Saved Application State/\(id).savedState"),
            kind: .savedState
        )
    }

    private func scanReceipts() -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        items += matchChildren(of: URL(fileURLWithPath: "/Library/Receipts"), kind: .receipt)
        items += matchChildren(of: URL(fileURLWithPath: "/private/var/db/receipts"), kind: .receipt, extensionFilter: nil)
        return items
    }

    private func scanLaunchItems(bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let agents = [
            home.appendingPathComponent("Library/LaunchAgents"),
            URL(fileURLWithPath: "/Library/LaunchAgents")
        ]
        for dir in agents {
            items += matchChildren(of: dir, kind: .launchAgent)
        }
        items += matchChildren(of: URL(fileURLWithPath: "/Library/LaunchDaemons"), kind: .launchDaemon)
        return items
    }

    // MARK: - Matching

    /// Children of `base` whose name contains the app name or bundle ID.
    private func matchChildren(of base: URL, kind: LeftoverItem.Kind, extensionFilter: String? = nil) -> [LeftoverItem] {
        guard let children = try? FileManager.default.contentsOfDirectory(atPath: base.path) else { return [] }
        let name = queryAppName.lowercased()
        let id = (queryBundleID ?? "").lowercased()
        var items: [LeftoverItem] = []

        for child in children {
            let lower = child.lowercased()
            var hit = false
            if name.count >= 3 && lower.contains(name) { hit = true }
            if !id.isEmpty && lower.contains(id) { hit = true }
            // Launch items are named by bundle ID: com.example.app.plist / .agent.plist
            if !hit, let bid = bundleID?.lowercased(), lower.contains(bid) { hit = true }
            if hit {
                items += exact(base.appendingPathComponent(child), kind: kind)
            }
        }
        return items
    }

    private func exact(_ url: URL, kind: LeftoverItem.Kind) -> [LeftoverItem] {
        guard let item = makeItem(for: url, kind: kind) else { return [] }
        return [item]
    }

    private func makeItem(for url: URL, kind: LeftoverItem.Kind) -> LeftoverItem? {
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) else { return nil }
        let path = url.path
        // Keep the app's own folders out of the list.
        if path.contains("/com.haspremakumara.") { return nil }
        let system = path.hasPrefix("/System/") || path.hasPrefix("/Library/")
        return LeftoverItem(
            path: url,
            name: url.lastPathComponent,
            kind: kind,
            size: Self.size(of: url, isDirectory: isDirectory.boolValue),
            isDirectory: isDirectory.boolValue,
            needsAdmin: system
        )
    }

    /// Total size of a file or of a full directory tree.
    static func size(of url: URL, isDirectory: Bool) -> Int64 {
        let keys: [URLResourceKey] = [.totalFileAllocatedSizeKey, .fileAllocatedSizeKey, .fileSizeKey, .isRegularFileKey]
        guard isDirectory else {
            let values = try? url.resourceValues(forKeys: Set(keys))
            return Int64(values?.totalFileAllocatedSize ?? values?.fileAllocatedSize ?? values?.fileSize ?? 0)
        }
        var total: Int64 = 0
        guard let enumerator = FileManager.default.enumerator(
            at: url,
            includingPropertiesForKeys: keys,
            options: [.skipsHiddenFiles, .skipsPackageDescendants]
        ) else { return 0 }
        for case let child as URL in enumerator {
            let values = try? child.resourceValues(forKeys: Set(keys))
            total += Int64(values?.totalFileAllocatedSize ?? values?.fileAllocatedSize ?? values?.fileSize ?? 0)
        }
        return total
    }

    // MARK: - Orphans

    /// Leftover folders whose bundle ID belongs to no installed app.
    struct OrphanScan {
        static func find(limit: Int = 400) -> [LeftoverItem] {
            let home = FileManager.default.homeDirectoryForCurrentUser
            let library = home.appendingPathComponent("Library")

            let targets: [(URL, LeftoverItem.Kind, String)] = [
                (library.appendingPathComponent("Application Support"), .applicationSupport, ""),
                (library.appendingPathComponent("Caches"), .cache, ""),
                (library.appendingPathComponent("Preferences"), .preference, ".plist"),
                (library.appendingPathComponent("Containers"), .container, ""),
                (library.appendingPathComponent("Group Containers"), .groupContainer, ""),
                (library.appendingPathComponent("Saved Application State"), .savedState, ".savedState")
            ]

            var items: [LeftoverItem] = []

            for (dir, kind, suffix) in targets {
                guard let children = try? FileManager.default.contentsOfDirectory(atPath: dir.path) else { continue }
                for child in children {
                    guard items.count < limit else { break }
                    var name = child
                    if !suffix.isEmpty {
                        guard name.hasSuffix(suffix) else { continue }
                        name = String(name.dropLast(suffix.count))
                    }
                    let id = normalizedID(name)
                    guard isBundleID(id) else { continue }
                    guard !id.hasPrefix("com.apple.") else { continue }
                    guard !id.hasPrefix("com.haspremakumara.") else { continue }
                    guard !isInstalled(id, family: kind == .groupContainer) else { continue }

                    let url = dir.appendingPathComponent(child)
                    var isDirectory: ObjCBool = false
                    guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) else { continue }
                    items.append(LeftoverItem(
                        path: url,
                        name: child,
                        kind: kind,
                        size: LeftoverScan.size(of: url, isDirectory: isDirectory.boolValue),
                        isDirectory: isDirectory.boolValue,
                        needsAdmin: false
                    ))
                }
            }

            return items.sorted { $0.size > $1.size }
        }

        /// Drop a leading team ID, as in `6N38VWS5BX.ru.keepcoder.Telegram`.
        static func normalizedID(_ name: String) -> String {
            let parts = name.split(separator: ".")
            guard parts.count > 2 else { return name }
            let first = parts[0]
            if first.count == 10, first.allSatisfy({ $0.isUppercase || $0.isNumber }) {
                return parts.dropFirst().joined(separator: ".")
            }
            return name
        }

        private static let topLevelLabels: Set<String> = [
            "com", "org", "net", "io", "edu", "gov", "co", "me", "app", "dev", "ai", "tv", "uk", "de", "ru", "jp", "cn"
        ]

        private static let fileSuffixes = [
            ".apk", ".dmg", ".zip", ".pkg", ".txt", ".log", ".json", ".db", ".sqlite",
            ".pdf", ".png", ".jpg", ".mp4", ".plist", ".lockfile", ".xml", ".html", ".dylib"
        ]

        static func isBundleID(_ name: String) -> Bool {
            guard name.contains("."), !name.contains(" "), name.count >= 6 else { return false }
            guard !name.hasPrefix("group.") else { return false }
            let lower = name.lowercased()
            if fileSuffixes.contains(where: { lower.hasSuffix($0) }) { return false }
            let parts = name.split(separator: ".")
            guard parts.count >= 2, parts.allSatisfy({ !$0.isEmpty }) else { return false }
            // Either a full reverse-DNS name, or a known top level label + one part.
            return parts.count >= 3 || topLevelLabels.contains(parts[0].lowercased())
        }

        private static var cachedInstalledIDs: Set<String>?

        /// Bundle IDs of every app in the usual folders, plus anything LaunchServices knows.
        static func installedBundleIDs() -> Set<String> {
            if let cached = cachedInstalledIDs { return cached }
            var ids = Set<String>()
            let home = FileManager.default.homeDirectoryForCurrentUser
            let roots = [
                URL(fileURLWithPath: "/Applications"),
                URL(fileURLWithPath: "/Applications/Utilities"),
                URL(fileURLWithPath: "/System/Applications"),
                URL(fileURLWithPath: "/System/Applications/Utilities"),
                home.appendingPathComponent("Applications")
            ]
            for root in roots {
                guard let enumerator = FileManager.default.enumerator(
                    at: root, includingPropertiesForKeys: nil,
                    options: [.skipsHiddenFiles, .skipsPackageDescendants]
                ) else { continue }
                for case let child as URL in enumerator {
                    guard child.pathExtension == "app" else { continue }
                    if let bundle = Bundle(url: child), let id = bundle.bundleIdentifier {
                        ids.insert(id.lowercased())
                    }
                }
            }
            cachedInstalledIDs = ids
            return ids
        }

        static func isInstalled(_ bundleID: String, family: Bool = false) -> Bool {
            let id = bundleID.lowercased()
            if NSWorkspace.shared.urlForApplication(withBundleIdentifier: bundleID) != nil { return true }
            if NSWorkspace.shared.urlForApplication(withBundleIdentifier: id.replacingOccurrences(of: "_", with: "-")) != nil { return true }
            let installed = installedBundleIDs()
            if installed.contains(id) { return true }
            // Helper apps and extensions share the owner's prefix, e.g. com.x.y.OpenInApp.
            for candidate in installed {
                if id.hasPrefix(candidate + ".") { return true }
                if candidate.hasPrefix(id + ".") { return true }
            }
            // Group containers are named after a vendor, not an app: com.adobe.GrowthSDK.
            if family {
                let vendor = id.split(separator: ".").prefix(2).joined(separator: ".")
                if installed.contains(where: { $0.hasPrefix(vendor + ".") }) { return true }
            }
            return false
        }
    }

    // MARK: - App lookup

    /// Find the bundle ID of an installed app. Exact name first, then prefix, then contains.
    static func bundleID(forAppNamed name: String) -> String? {
        let target = name.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !target.isEmpty else { return nil }

        var appURLs: [URL] = []
        for dir in ["/Applications", "/Applications/Utilities", "/System/Applications"] {
            let base = URL(fileURLWithPath: dir)
            if let children = try? FileManager.default.contentsOfDirectory(
                at: base, includingPropertiesForKeys: nil, options: [.skipsHiddenFiles]
            ) {
                appURLs += children.filter { $0.pathExtension == "app" }
            }
        }

        var best: (rank: Int, id: String)?
        for url in appURLs {
            let appName = url.deletingPathExtension().lastPathComponent.lowercased()
            let rank: Int
            if appName == target { rank = 0 }
            else if appName.hasPrefix(target) { rank = 1 }
            else if appName.contains(target) { rank = 2 }
            else { continue }
            guard let bundle = Bundle(url: url), let id = bundle.bundleIdentifier else { continue }
            if best == nil || rank < best!.rank {
                best = (rank, id)
            }
        }
        return best?.id
    }
}
