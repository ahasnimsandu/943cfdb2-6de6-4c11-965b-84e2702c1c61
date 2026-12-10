import AppKit
import Foundation

struct LeftoverItem: Identifiable, Equatable {
    let id = UUID()
    let path: URL
    let name: String
    let kind: Kind
    let size: Int64
    let isContainer: Bool

    enum Kind: String, Equatable, CaseIterable {
        case applicationSupport = "Application Support"
        case cache = "Cache"
        case preference = "Preference"
        case log = "Log"
        case container = "Container"
        case groupContainer = "Group Container"
        case cookie = "Cookie"
        case savedState = "Saved State"
        case receipt = "Receipt"
        case launchAgent = "Launch Agent"
        case launchDaemon = "Launch Daemon"
        case other = "Other"

        var iconName: String {
            switch self {
            case .applicationSupport: return "folder"
            case .cache: return "memorychip"
            case .preference: return "gear"
            case .log: return "doc.text"
            case .container: return "square.split.2x1"
            case .groupContainer: return "square.on.square"
            case .cookie: return "browser"
            case .savedState: return "clock.arrow.circlepath"
            case .receipt: return "ticket"
            case .launchAgent: return "ant.fill"
            case .launchDaemon: return "ant.circle.fill"
            case .other: return "questionmark.folder"
            }
        }
    }

    var shortPath: String {
        if path.path.count > 70 {
            return "…\(String(path.path.suffix(67)))"
        }
        return path.path
    }
}

struct LeftoverScan {
    let queryAppName: String
    let queryBundleID: String?

    func scan() -> [LeftoverItem] {
        var results: [LeftoverItem] = []

        // Determine bundle ID from app name if not provided
        let bundleID = queryBundleID ?? bundleIDForApp(named: queryAppName)

        // Scan locations
        results.append(contentsOf: scanApplicationSupport(appName: queryAppName, bundleID: bundleID))
        results.append(contentsOf: scanCaches(appName: queryAppName, bundleID: bundleID))
        results.append(contentsOf: scanPreferences(appName: queryAppName, bundleID: bundleID))
        results.append(contentsOf: scanLogs(appName: queryAppName, bundleID: bundleID))
        results.append(contentsOf: scanContainers(bundleID: bundleID))
        results.append(contentsOf: scanGroupContainers(bundleID: bundleID))
        results.append(contentsOf: scanSavedState(bundleID: bundleID))
        results.append(contentsOf: scanReceipts(appName: queryAppName))
        results.append(contentsOf: scanLaunchAgents(appName: queryAppName, bundleID: bundleID))
        results.append(contentsOf: scanLaunchDaemons(appName: queryAppName, bundleID: bundleID))

        // Sort by kind then path
        results.sort { lhs, rhs in
            if lhs.kind != rhs.kind {
                return lhs.kind.rawValue < rhs.kind.rawValue
            }
            return lhs.path.path < rhs.path.path
        }

        return results
    }

    private func scanApplicationSupport(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []

        // ~/Library/Application Support/<app>
        let homeAS = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Application Support")
        items.append(contentsOf: scanDirectory(homeAS, matching: appName, kind: .applicationSupport))

        // ~/Library/Application Support/<bundle_id>
        if let bid = bundleID {
            let bidURL = homeAS.appendingPathComponent(bid)
            if let item = makeItem(for: bidURL, kind: .applicationSupport) {
                items.append(item)
            }
        }

        // /Library/Application Support/<app>
        let systemAS = URL(fileURLWithPath: "/Library/Application Support")
        items.append(contentsOf: scanDirectory(systemAS, matching: appName, kind: .applicationSupport))
        if let bid = bundleID {
            let sysBidURL = systemAS.appendingPathComponent(bid)
            if let item = makeItem(for: sysBidURL, kind: .applicationSupport) {
                items.append(item)
            }
        }

        return items
    }

    private func scanCaches(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let caches = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Caches")
        items.append(contentsOf: scanDirectory(caches, matching: appName, kind: .cache))
        if let bid = bundleID {
            let bidURL = caches.appendingPathComponent(bid)
            if let item = makeItem(for: bidURL, kind: .cache) {
                items.append(item)
            }
        }
        return items
    }

    private func scanPreferences(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let prefs = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Preferences")
        // Match both <app>.plist and <bundle_id>.plist
        items.append(contentsOf: scanDirectory(prefs, matching: appName, kind: .preference))
        if let bid = bundleID {
            let bidPlist = prefs.appendingPathComponent(bid + ".plist")
            if let item = makeItem(for: bidPlist, kind: .preference) {
                items.append(item)
            }
            // Also check for group: prefix
            if bid.hasPrefix("group:") {
                let groupBid = String(bid.dropFirst(6))
                let groupPlist = prefs.appendingPathComponent(groupBid + ".plist")
                if let item = makeItem(for: groupPlist, kind: .preference) {
                    items.append(item)
                }
            }
        }
        // System preferences
        let sysPrefs = URL(fileURLWithPath: "/Library/Preferences")
        items.append(contentsOf: scanDirectory(sysPrefs, matching: appName, kind: .preference))
        if let bid = bundleID {
            let sysBidPlist = sysPrefs.appendingPathComponent(bid + ".plist")
            if let item = makeItem(for: sysBidPlist, kind: .preference) {
                items.append(item)
            }
        }
        return items
    }

    private func scanLogs(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let logs = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Logs")
        items.append(contentsOf: scanDirectory(logs, matching: appName, kind: .log))
        return items
    }

    private func scanContainers(bundleID: String?) -> [LeftoverItem] {
        guard let bid = bundleID else { return [] }
        var items: [LeftoverItem] = []
        let containers = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Containers")
        let bidURL = containers.appendingPathComponent(bid)
        if let item = makeItem(for: bidURL, kind: .container) {
            items.append(item)
        }
        return items
    }

    private func scanGroupContainers(bundleID: String?) -> [LeftoverItem] {
        guard let bid = bundleID else { return [] }
        var items: [LeftoverItem] = []
        let gc = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Group Containers")
        let bidURL = gc.appendingPathComponent(bid)
        if let item = makeItem(for: bidURL, kind: .groupContainer) {
            items.append(item)
        }
        // Also check group: prefix
        if bid.hasPrefix("group:") {
            let groupBid = String(bid.dropFirst(6))
            let groupURL = gc.appendingPathComponent(groupBid)
            if let item = makeItem(for: groupURL, kind: .groupContainer) {
                items.append(item)
            }
        }
        return items
    }

    private func scanSavedState(bundleID: String?) -> [LeftoverItem] {
        guard let bid = bundleID else { return [] }
        var items: [LeftoverItem] = []
        let ss = FileManager.default.homeDirectoryForCurrentUser
            .appendingPathComponent("Library/Saved Application State")
        let stateURL = ss.appendingPathComponent(bid + ".savedState")
        if let item = makeItem(for: stateURL, kind: .savedState) {
            items.append(item)
        }
        return items
    }

    private func scanReceipts(appName: String) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        // /Library/Receipts/<app>.omcoxa
        let receipts = URL(fileURLWithPath: "/Library/Receipts")
        items.append(contentsOf: scanDirectory(receipts, matching: appName, kind: .receipt))
        // Also check for .bom files
        return items
    }

    private func scanLaunchAgents(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let agentsDirs = [
            FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/LaunchAgents"),
            URL(fileURLWithPath: "/Library/LaunchAgents"),
            URL(fileURLWithPath: "/System/Library/LaunchAgents")
        ]
        for dir in agentsDirs {
            let matching = queryBundleID ?? appName
            items.append(contentsOf: scanDirectory(dir, matching: matching, kind: .launchAgent))
        }
        return items
    }

    private func scanLaunchDaemons(appName: String, bundleID: String?) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let matching = queryBundleID ?? appName
        items.append(contentsOf: scanDirectory(URL(fileURLWithPath: "/Library/LaunchDaemons"), matching: matching, kind: .launchDaemon))
        return items
    }

    private func scanDirectory(_ base: URL, matching name: String, kind: LeftoverItem.Kind) -> [LeftoverItem] {
        var items: [LeftoverItem] = []
        let target = base.appendingPathComponent(name)
        if let item = makeItem(for: target, kind: kind) {
            items.append(item)
        }
        return items
    }

    private func makeItem(for url: URL, kind: LeftoverItem.Kind) -> LeftoverItem? {
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) else {
            return nil
        }
        let size = directorySize(of: url)
        let isContainer = isDirectory.boolValue
        return LeftoverItem(
            path: url,
            name: url.lastPathComponent,
            kind: kind,
            size: size,
            isContainer: isContainer
        )
    }

    private func directorySize(of url: URL) -> Int64 {
        var size: Int64 = 0
        if let enumerator = FileManager.default.enumerator(at: url, includingPropertiesForKeys: [.fileSizeKey], options: [.skipsHiddenFiles, .skipsSubdirectoryDescendants]) {
            for case let fileURL as URL in enumerator {
                if let fileSize = try? fileURL.resourceValues(forKeys: [.fileSizeKey]).fileSize {
                    size += Int64(fileSize)
                }
            }
        }
        return size
    }

    private func bundleIDForApp(named name: String) -> String? {
        // Check if an app with this name exists in /Applications
        let appsDir = URL(fileURLWithPath: "/Applications")
        let matcher = name.lowercased()
        if let enumerator = FileManager.default.enumerator(at: appsDir, includingPropertiesForKeys: [.isApplicationKey], options: [.skipsHiddenFiles]) {
            for case let appURL as URL in enumerator {
                let bundle = CFBundleCreate(nil, appURL as CFURL)
                if let bundleID = CFBundleGetIdentifier(bundle) {
                    let appName = appURL.deletingPathExtension().lastPathComponent
                    if appName.lowercased() == matcher || appName.lowercased().contains(matcher) {
                        return bundleID as String
                    }
                }
            }
        }
        return nil
    }
}
