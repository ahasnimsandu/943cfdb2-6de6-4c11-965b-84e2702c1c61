import AppKit
import SwiftUI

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
        let frame = NSRect(x: 0, y: 0, width: 620, height: 520)
        window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window?.title = "Leftover Sweep"
        window?.contentView = hosting
        window?.center()
        window?.isReleasedWhenClosed = false
        window?.makeKeyAndOrderFront(nil)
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
        scanMenu.addItem(NSMenuItem(
            title: "Scan for App…",
            action: #selector(LeftoverSweepApp.scanForApp),
            keyEquivalent: "s"
        ))
        scanMenu.addItem(NSMenuItem.separator())
        scanMenu.addItem(NSMenuItem(
            title: "Select All",
            action: #selector(ScanStore.shared.selectAll),
            keyEquivalent: "a"
        ))
        scanMenu.addItem(NSMenuItem(
            title: "Deselect All",
            action: #selector(ScanStore.shared.deselectAll),
            keyEquivalent: "d"
        ))
        scanMenu.addItem(NSMenuItem.separator())
        scanMenu.addItem(NSMenuItem(
            title: "Delete Selected",
            action: #selector(ScanStore.shared.deleteSelected),
            keyEquivalent: "delete"
        ))
    }

    @objc func scanForApp() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = false
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.message = "Enter the name of the app to scan for leftovers"
        panel.prompt = "Scan"
        // Use a text field instead — actually NSOpenPanel doesn't support text input well
        // Use an alert for text input
        let alert = NSAlert()
        alert.messageText = "Scan for App Leftovers"
        alert.informativeText = "Enter the app name or bundle ID to scan for leftover files."
        alert.alertStyle = .informational
        alert.addButton(withTitle: "Scan")
        alert.addButton(withTitle: "Cancel")
        alert.accessoryView = makeTextField()
        alert.window.initialFirstResponder = alert.accessoryView
        let response = alert.runModal()
        if response == .alertFirstButtonReturn {
            let text = (alert.accessoryView as? NSTextField)?.stringValue ?? ""
            if !text.isEmpty {
                ScanStore.shared.scan(appName: text)
            }
        }
    }

    private func makeTextField() -> NSTextField {
        let field = NSTextField(labelWithString: "")
        field.frame = NSRect(x: 0, y: 0, width: 280, height: 24)
        field.placeholderString = "e.g. Xcode, com.apple.dt.Xcode"
        field.bezelStyle = .roundedBezel
        return field
    }
}

final class ScanStore: ObservableObject {
    static let shared = ScanStore()

    @Published var results: [LeftoverItem] = []
    @Published var selectedIDs: Set<UUID> = []
    @Published var isScanning: Bool = false
    @Published var query: String = ""
    @Published var totalSize: Int64 = 0
    @Published var error: String?

    private init() {}

    func scan(appName: String) {
        query = appName
        isScanning = true
        error = nil
        selectedIDs.removeAll()

        DispatchQueue.global(qos: .userInitiated).async {
            let scan = LeftoverScan(queryAppName: appName, queryBundleID: nil)
            let items = scan.scan()
            DispatchQueue.main.async {
                self.results = items
                self.totalSize = items.reduce(0) { $0 + $1.size }
                self.isScanning = false
                if items.isEmpty {
                    self.error = "No leftovers found for \"\(appName)\"."
                }
            }
        }
    }

    @objc func selectAll() {
        selectedIDs = Set(results.map { $0.id })
    }

    @objc func deselectAll() {
        selectedIDs.removeAll()
    }

    @objc func deleteSelected() {
        let toDelete = results.filter { selectedIDs.contains($0.id) }
        let totalToDelete = toDelete.reduce(0) { $0 + $1.size }

        let alert = NSAlert()
        alert.messageText = "Delete \(toDelete.count) item\(toDelete.count == 1 ? "" : "s")?"
        alert.informativeText = "This will permanently delete \(formatSize(totalToDelete)) of leftovers.\nThis cannot be undone."
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Delete")
        alert.addButton(withTitle: "Cancel")

        if alert.runModal() == .alertFirstButtonReturn {
            isScanning = true
            DispatchQueue.global(qos: .userInitiated).async {
                var deleted = 0
                for item in toDelete {
                    try? FileManager.default.removeItem(at: item.path)
                    deleted += 1
                }
                DispatchQueue.main.async {
                    self.results.removeAll { toDelete.contains($0) }
                    self.selectedIDs.removeAll()
                    self.totalSize = self.results.reduce(0) { $0 + $1.size }
                    self.isScanning = false
                }
            }
        }
    }

    private func formatSize(_ bytes: Int64) -> String {
        let formatter = ByteCountFormatter()
        formatter.countStyle = .file
        return formatter.string(fromByteCount: bytes)
    }
}
