import AppKit
import SwiftUI
import UniformTypeIdentifiers

final class LeftoverSweepApp: NSObject, NSApplicationDelegate {
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupWindow()
        setupMenu()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

    private func setupWindow() {
        let contentView = ContentView()
            .environmentObject(ScanStore.shared)
        let hosting = NSHostingView(rootView: contentView)
        let frame = NSRect(x: 0, y: 0, width: 660, height: 540)
        let window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "Leftover Sweep"
        window.contentView = hosting
        window.center()
        window.isReleasedWhenClosed = false
        window.makeKeyAndOrderFront(nil)
        self.window = window
    }

    private func setupMenu() {
        let mainMenu = NSMenu()
        NSApp.mainMenu = mainMenu

        let appItem = NSMenuItem()
        mainMenu.addItem(appItem)
        let appMenu = NSMenu()
        appItem.submenu = appMenu
        appMenu.addItem(NSMenuItem(
            title: "About Leftover Sweep",
            action: NSSelectorFromString("orderFrontStandardAboutPanel:"),
            keyEquivalent: ""
        ))
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(
            title: "Quit Leftover Sweep",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        ))

        let scanItem = NSMenuItem(title: "Scan", action: nil, keyEquivalent: "")
        mainMenu.addItem(scanItem)
        let scanMenu = NSMenu()
        scanItem.submenu = scanMenu

        let scanFor = NSMenuItem(title: "Scan for App…", action: #selector(LeftoverSweepApp.scanForApp), keyEquivalent: "s")
        scanFor.target = self
        scanMenu.addItem(scanFor)

        let uninstall = NSMenuItem(title: "Uninstall App…", action: #selector(LeftoverSweepApp.uninstallApp), keyEquivalent: "U")
        uninstall.target = self
        scanMenu.addItem(uninstall)

        let orphans = NSMenuItem(title: "Find Orphans…", action: #selector(LeftoverSweepApp.scanOrphans), keyEquivalent: "O")
        orphans.target = self
        scanMenu.addItem(orphans)
        scanMenu.addItem(NSMenuItem.separator())

        let selectAll = NSMenuItem(title: "Select All", action: #selector(LeftoverSweepApp.selectAll), keyEquivalent: "a")
        selectAll.target = self
        scanMenu.addItem(selectAll)

        let deselectAll = NSMenuItem(title: "Deselect All", action: #selector(LeftoverSweepApp.deselectAll), keyEquivalent: "d")
        deselectAll.target = self
        scanMenu.addItem(deselectAll)
        scanMenu.addItem(NSMenuItem.separator())

        let moveToTrash = NSMenuItem(title: "Move Selected to Trash", action: #selector(LeftoverSweepApp.deleteSelected), keyEquivalent: "\u{8}")
        moveToTrash.target = self
        scanMenu.addItem(moveToTrash)

        let fileItem = NSMenuItem(title: "File", action: nil, keyEquivalent: "")
        mainMenu.addItem(fileItem)
        let fileMenu = NSMenu()
        fileItem.submenu = fileMenu

        let reveal = NSMenuItem(title: "Reveal in Finder", action: #selector(LeftoverSweepApp.revealSelection), keyEquivalent: "r")
        reveal.target = self
        fileMenu.addItem(reveal)

        let copyPath = NSMenuItem(title: "Copy Paths", action: #selector(LeftoverSweepApp.copyPaths), keyEquivalent: "c")
        copyPath.target = self
        fileMenu.addItem(copyPath)

        let export = NSMenuItem(title: "Export Report…", action: #selector(LeftoverSweepApp.exportReport), keyEquivalent: "e")
        export.target = self
        fileMenu.addItem(export)
    }

    @objc func scanForApp() {
        let alert = NSAlert()
        alert.messageText = "Scan for App Leftovers"
        alert.informativeText = "Type the name of an app you removed, or its bundle ID."
        alert.alertStyle = .informational
        alert.addButton(withTitle: "Scan")
        alert.addButton(withTitle: "Cancel")

        let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 300, height: 24))
        field.placeholderString = "e.g. Xcode, com.apple.dt.Xcode"
        field.bezelStyle = .roundedBezel
        field.isEditable = true
        field.font = .systemFont(ofSize: 13)
        alert.accessoryView = field
        alert.window.initialFirstResponder = field

        guard alert.runModal() == .alertFirstButtonReturn else { return }
        let text = field.stringValue.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        ScanStore.shared.scan(appName: text)
    }

    @objc func uninstallApp() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.allowedContentTypes = [.application]
        panel.directoryURL = URL(fileURLWithPath: "/Applications")
        panel.message = "Pick an app. Leftover Sweep finds the app and its files, then moves them to the Trash."
        panel.prompt = "Find Everything"
        guard panel.runModal() == .OK, let url = panel.url else { return }
        ScanStore.shared.scanForUninstall(url)
    }

    @objc func scanOrphans() { ScanStore.shared.scanOrphans() }

    @objc func exportReport() { ScanStore.shared.exportReport() }

    @objc func selectAll() { ScanStore.shared.selectAll() }
    @objc func deselectAll() { ScanStore.shared.deselectAll() }
    @objc func deleteSelected() { ScanStore.shared.deleteSelected() }

    @objc func revealSelection() {
        let urls = ScanStore.shared.selectedItems.map { $0.path }
        guard !urls.isEmpty else { return }
        NSWorkspace.shared.activateFileViewerSelecting(urls)
    }

    @objc func copyPaths() {
        let paths = ScanStore.shared.selectedItems.map { $0.path.path }
        guard !paths.isEmpty else { return }
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(paths.joined(separator: "\n"), forType: .string)
    }
}

final class ScanStore: ObservableObject {
    static let shared = ScanStore()

    @Published var results: [LeftoverItem] = []
    @Published var selectedIDs: Set<UUID> = []
    @Published var isScanning: Bool = false
    @Published var query: String = ""
    @Published var bundleID: String?
    @Published var totalSize: Int64 = 0
    @Published var message: String?

    var selectedItems: [LeftoverItem] {
        results.filter { selectedIDs.contains($0.id) }
    }

    var selectedSize: Int64 {
        selectedItems.reduce(0) { $0 + $1.size }
    }

    private init() {}

    func scan(appName: String) {
        query = appName
        isScanning = true
        message = nil
        selectedIDs.removeAll()
        results = []
        bundleID = nil

        DispatchQueue.global(qos: .userInitiated).async {
            let foundID = LeftoverScan.bundleID(forAppNamed: appName)
            let scan = LeftoverScan(queryAppName: appName, queryBundleID: foundID)
            let items = scan.scan()
            let total = items.reduce(Int64(0)) { $0 + $1.size }

            DispatchQueue.main.async {
                self.bundleID = foundID
                self.results = items
                self.totalSize = total
                self.isScanning = false
                if items.isEmpty {
                    self.message = "No leftovers found for \"\(appName)\"."
                } else {
                    self.message = nil
                }
            }
        }
    }

    /// Look for leftovers whose app is no longer installed.
    func scanOrphans() {
        query = "orphans"
        isScanning = true
        message = nil
        bundleID = nil
        selectedIDs.removeAll()
        results = []

        DispatchQueue.global(qos: .userInitiated).async {
            let items = LeftoverScan.OrphanScan.find()
            let total = items.reduce(Int64(0)) { $0 + $1.size }
            DispatchQueue.main.async {
                self.results = items
                self.totalSize = total
                self.isScanning = false
                if items.isEmpty {
                    self.message = "No orphaned leftovers found. Every leftover folder belongs to an installed app."
                } else {
                    self.message = "\(items.count) leftover\(items.count == 1 ? "" : "s") from apps that are gone."
                }
            }
        }
    }

    /// Uninstall view: the app bundle plus every leftover it owns.
    func scanForUninstall(_ appURL: URL) {
        query = appURL.deletingPathExtension().lastPathComponent
        isScanning = true
        message = nil
        selectedIDs.removeAll()
        results = []
        bundleID = Bundle(url: appURL)?.bundleIdentifier

        DispatchQueue.global(qos: .userInitiated).async {
            let items = LeftoverScan.scanApp(at: appURL)
            let total = items.reduce(Int64(0)) { $0 + $1.size }
            DispatchQueue.main.async {
                self.results = items
                self.totalSize = total
                self.isScanning = false
                self.message = "\(items.count) item\(items.count == 1 ? "" : "s") for \(self.query). Select what you want to remove."
            }
        }
    }

    /// Write a CSV of the current list, or of the selected rows when some are selected.
    func exportReport() {
        let rows = selectedItems.isEmpty ? results : selectedItems
        guard !rows.isEmpty else { return }

        let panel = NSSavePanel()
        panel.nameFieldStringValue = "leftover-report.csv"
        panel.canCreateDirectories = true
        panel.message = "Save the leftover report"
        guard panel.runModal() == .OK, let url = panel.url else { return }

        var csv = "path,kind,size_bytes,admin_only\n"
        for item in rows {
            let path = item.path.path.replacingOccurrences(of: "\"", with: "\"\"")
            csv += "\"\(path)\",\(item.kind.rawValue),\(item.size),\(item.needsAdmin)\n"
        }
        do {
            try csv.write(to: url, atomically: true, encoding: .utf8)
            message = "Saved \(rows.count) row\(rows.count == 1 ? "" : "s") to \(url.lastPathComponent)."
        } catch {
            message = "Could not save the report: \(error.localizedDescription)"
        }
    }

    func selectAll() {
        selectedIDs = Set(results.map { $0.id })
    }

    func deselectAll() {
        selectedIDs.removeAll()
    }

    /// True when this user can move the item to the Trash without an admin prompt:
    /// the item is not a system path, and its folder is writable.
    static func canTrash(_ item: LeftoverItem) -> Bool {
        guard !item.needsAdmin else { return false }
        return FileManager.default.isWritableFile(atPath: item.path.deletingLastPathComponent().path)
    }

    func deleteSelected() {
        let targets = selectedItems
        guard !targets.isEmpty else { return }

        let trashable = targets.filter { Self.canTrash($0) }
        let trashableIDs = Set(trashable.map { $0.id })
        let blocked = targets.filter { !trashableIDs.contains($0.id) }

        guard !trashable.isEmpty else {
            message = "Nothing here can move to the Trash without admin rights. They are in /Library or /System."
            return
        }

        let alert = NSAlert()
        alert.messageText = "Move \(trashable.count) item\(trashable.count == 1 ? "" : "s") to the Trash?"
        alert.informativeText = "This frees \(Self.format(trashable.reduce(Int64(0)) { $0 + $1.size })). "
            + "You can put the items back from the Trash."
            + (blocked.isEmpty ? "" : "\n\n\(blocked.count) item\(blocked.count == 1 ? "" : "s") need admin rights, so they will be skipped.")
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Move to Trash")
        alert.addButton(withTitle: "Cancel")
        guard alert.runModal() == .alertFirstButtonReturn else { return }

        isScanning = true
        DispatchQueue.global(qos: .userInitiated).async {
            var moved: [UUID] = []
            var failures: [String] = []

            for item in trashable {
                do {
                    try FileManager.default.trashItem(at: item.path, resultingItemURL: nil)
                    moved.append(item.id)
                } catch {
                    failures.append(item.name)
                }
            }

            DispatchQueue.main.async {
                self.results.removeAll { moved.contains($0.id) }
                self.selectedIDs.subtract(moved)
                self.totalSize = self.results.reduce(Int64(0)) { $0 + $1.size }
                self.isScanning = false

                if failures.isEmpty {
                    self.message = "Moved \(moved.count) item\(moved.count == 1 ? "" : "s") to the Trash."
                } else {
                    let alert = NSAlert()
                    alert.messageText = "\(failures.count) item\(failures.count == 1 ? "" : "s") could not be moved"
                    alert.informativeText = failures.prefix(8).joined(separator: "\n")
                        + (failures.count > 8 ? "\n…" : "")
                    alert.alertStyle = .warning
                    alert.runModal()
                }
            }
        }
    }

    static func format(_ bytes: Int64) -> String {
        let formatter = ByteCountFormatter()
        formatter.countStyle = .file
        formatter.allowsNonnumericFormatting = false
        return formatter.string(fromByteCount: bytes)
    }
}
