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

    func application(_ sender: NSApplication, openFiles filenames: [String]) {
        for path in filenames {
            OriginStore.shared.trace(URL(fileURLWithPath: path))
        }
        sender.reply(toOpenOrPrint: .success)
    }

    func applicationShouldOpenUntitledFile(_ sender: NSApplication) -> Bool {
        return false
    }

    private func setupWindow() {
        let contentView = ContentView()
            .environmentObject(OriginStore.shared)
        let hosting = NSHostingView(rootView: contentView)
        let frame = NSRect(x: 0, y: 0, width: 620, height: 470)
        let window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "SourceTrace"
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

        let openItem = NSMenuItem(title: "Open File…", action: #selector(SourceTraceApp.openFile), keyEquivalent: "o")
        openItem.target = self
        fileMenu.addItem(openItem)

        let clearItem = NSMenuItem(title: "Clear", action: #selector(SourceTraceApp.clear), keyEquivalent: "k")
        clearItem.target = self
        fileMenu.addItem(clearItem)

        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: "")
        mainMenu.addItem(editItem)
        let editMenu = NSMenu()
        editItem.submenu = editMenu

        let copyItem = NSMenuItem(title: "Copy Origin URL", action: #selector(SourceTraceApp.copyURL), keyEquivalent: "c")
        copyItem.target = self
        editMenu.addItem(copyItem)

        let browseItem = NSMenuItem(title: "Open Origin in Browser", action: #selector(SourceTraceApp.openURL), keyEquivalent: "b")
        browseItem.target = self
        editMenu.addItem(browseItem)

        let revealItem = NSMenuItem(title: "Reveal File in Finder", action: #selector(SourceTraceApp.revealFile), keyEquivalent: "r")
        revealItem.target = self
        editMenu.addItem(revealItem)

        let detailsItem = NSMenuItem(title: "Copy All Details", action: #selector(SourceTraceApp.copyDetails), keyEquivalent: "C")
        detailsItem.target = self
        editMenu.addItem(detailsItem)

        editMenu.addItem(NSMenuItem.separator())
        editMenu.addItem(NSMenuItem(title: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c"))
        editMenu.addItem(NSMenuItem(title: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a"))
    }

    @objc func openFile() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.message = "Select a file to trace its origin"
        panel.prompt = "Trace"
        if panel.runModal() == .OK, let url = panel.url {
            OriginStore.shared.trace(url)
        }
    }

    @objc func clear() {
        OriginStore.shared.clear()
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

    @objc func revealFile() {
        guard let url = OriginStore.shared.currentOrigin?.fileURL else { return }
        NSWorkspace.shared.activateFileViewerSelecting([url])
    }

    @objc func copyDetails() {
        guard let origin = OriginStore.shared.currentOrigin else { return }
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(origin.detailsText, forType: .string)
    }
}

final class OriginStore: ObservableObject {
    static let shared = OriginStore()

    @Published var currentOrigin: FileOrigin?
    @Published var history: [FileOrigin] = []
    @Published var isLoading: Bool = false

    private init() {}

    func trace(_ url: URL) {
        isLoading = true
        DispatchQueue.global(qos: .userInitiated).async {
            let origin = OriginFinder.findOrigin(for: url)
            DispatchQueue.main.async {
                self.currentOrigin = origin
                self.history.removeAll { $0.fileURL.path == origin.fileURL.path }
                self.history.insert(origin, at: 0)
                if self.history.count > 15 { self.history.removeLast() }
                self.isLoading = false
            }
        }
    }

    @objc func clear() {
        currentOrigin = nil
    }
}
