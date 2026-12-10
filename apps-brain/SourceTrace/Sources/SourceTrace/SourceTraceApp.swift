import AppKit
import SwiftUI

final class SourceTraceApp: NSObject, NSApplicationDelegate {
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupWindow()
        setupMenu()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

    func application(_ sender: NSApplication, openFile filename: String) -> Bool {
        let url = URL(fileURLWithPath: filename)
        OriginStore.shared.trace(url)
        return true
    }

    func applicationShouldOpenUntitledFile(_ sender: NSApplication) -> Bool {
        return false
    }

    private func setupWindow() {
        let contentView = ContentView()
            .environmentObject(OriginStore.shared)
        let hosting = NSHostingView(rootView: contentView)
        let frame = NSRect(x: 0, y: 0, width: 560, height: 440)
        window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window?.title = "SourceTrace"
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
            title: "About SourceTrace",
            action: NSSelectorFromString("orderFrontStandardAboutPanel:"),
            keyEquivalent: ""
        ))
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(
            title: "Quit SourceTrace",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        ))

        let fileItem = NSMenuItem(title: "File", action: nil, keyEquivalent: "")
        mainMenu.addItem(fileItem)
        let fileMenu = NSMenu()
        fileItem.submenu = fileMenu
        fileMenu.addItem(NSMenuItem(
            title: "Open File…",
            action: #selector(SourceTraceApp.openFile),
            keyEquivalent: "o"
        ))
        fileMenu.addItem(NSMenuItem.separator())
        fileMenu.addItem(NSMenuItem(
            title: "Clear",
            action: #selector(OriginStore.shared.clear),
            keyEquivalent: "k"
        ))

        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: "")
        mainMenu.addItem(editItem)
        let editMenu = NSMenu()
        editItem.submenu = editMenu
        editMenu.addItem(NSMenuItem(
            title: "Copy URL",
            action: #selector(SourceTraceApp.copyURL),
            keyEquivalent: "c"
        ))
        editMenu.addItem(NSMenuItem(
            title: "Open URL in Browser",
            action: #selector(SourceTraceApp.openURL),
            keyEquivalent: "o"
        ))
    }

    @objc func openFile() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.message = "Select a file to trace its origin"
        panel.begin { response in
            if response == .OK, let url = panel.url {
                OriginStore.shared.trace(url)
            }
        }
    }

    @objc func copyURL() {
        guard let url = OriginStore.shared.currentOrigin?.originURL else { return }
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(url.absoluteString, forType: .string)
    }

    @objc func openURL() {
        guard let url = OriginStore.shared.currentOrigin?.originURL else { return }
        NSWorkspace.shared.open(url)
    }
}

final class OriginStore: ObservableObject {
    static let shared = OriginStore()

    @Published var currentOrigin: FileOrigin?
    @Published var history: [FileOrigin] = []
    @Published var isLoading: Bool = false
    @Published var error: String?

    private init() {}

    func trace(_ url: URL) {
        isLoading = true
        error = nil

        DispatchQueue.global(qos: .userInitiated).async {
            let origin = OriginFinder.findOrigin(for: url)
            DispatchQueue.main.async {
                self.currentOrigin = origin
                self.history.insert(origin, at: 0)
                if self.history.count > 20 {
                    self.history.removeLast()
                }
                self.isLoading = false
            }
        }
    }

    @objc func clear() {
        currentOrigin = nil
        error = nil
    }
}
