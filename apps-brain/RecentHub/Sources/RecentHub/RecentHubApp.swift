import AppKit
import SwiftUI
import CoreGraphics
import Quartz

/// Quick Look for one file at a time, used by the eye button on each row.
final class QuickLook: NSObject, QLPreviewPanelDataSource, QLPreviewPanelDelegate {
    static let shared = QuickLook()
    private var currentURL: URL?

    func show(_ url: URL) {
        currentURL = url
        guard let panel = QLPreviewPanel.shared() else { return }
        panel.dataSource = self
        panel.delegate = self
        panel.makeKeyAndOrderFront(nil)
    }

    func numberOfPreviewItems(in panel: QLPreviewPanel!) -> Int {
        currentURL == nil ? 0 : 1
    }

    func previewPanel(_ panel: QLPreviewPanel!, previewItemAt index: Int) -> QLPreviewItem! {
        currentURL as NSURL?
    }
}

final class RecentHubApp: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem!
    private var popover: NSPopover?
    private var eventMonitor: Any?
    private var menu: NSMenu?
    private var visibilityTimer: Timer?
    private var spaceObserver: NSObjectProtocol?

    private let hideInFullScreenKey = "hideInFullScreen"

    var hideInFullScreen: Bool {
        get {
            if UserDefaults.standard.object(forKey: hideInFullScreenKey) == nil { return true }
            return UserDefaults.standard.bool(forKey: hideInFullScreenKey)
        }
        set {
            UserDefaults.standard.set(newValue, forKey: hideInFullScreenKey)
            updateVisibility()
        }
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        UserDefaults.standard.register(defaults: [hideInFullScreenKey: true])
        setupStatusItem()
        setupPopover()
        setupEventMonitor()
        startWatchingSpaces()
        RecentFileStore.shared.start()
    }

    func applicationWillTerminate(_ notification: Notification) {
        if let monitor = eventMonitor {
            NSEvent.removeMonitor(monitor)
        }
        visibilityTimer?.invalidate()
        if let spaceObserver {
            NSWorkspace.shared.notificationCenter.removeObserver(spaceObserver)
        }
    }

    /// Finder "Open With", a drop on the Dock icon, or `open -a Recent Hub file`.
    func application(_ application: NSApplication, open urls: [URL]) {
        for url in urls {
            RecentFileStore.shared.noteOpened(url)
        }
    }

    // MARK: - Status item

    private func setupStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        guard let button = statusItem.button else { return }

        if let img = NSImage(systemSymbolName: "clock.arrow.circlepath", accessibilityDescription: "Recent Hub") {
            button.image = img
            button.image?.isTemplate = true
        }
        button.title = ""
        button.toolTip = "Recent Hub — left click for files, right click for options"
        button.target = self
        button.action = #selector(statusItemClicked)
        button.sendAction(on: [.leftMouseUp, .rightMouseUp])
    }

    @objc private func statusItemClicked() {
        let event = NSApp.currentEvent
        let isRight = event?.type == .rightMouseUp
        let isOption = event?.modifierFlags.contains(.option) ?? false
        if isRight || isOption {
            showMenu()
        } else {
            togglePopover()
        }
    }

    private func showMenu() {
        guard let button = statusItem.button else { return }
        if popover?.isShown == true { closePopover() }

        let menu = makeMenu()
        self.menu = menu
        menu.popUp(
            positioning: nil,
            at: NSPoint(x: 0, y: button.bounds.height + 4),
            in: button
        )
    }

    private func makeMenu() -> NSMenu {
        let menu = NSMenu()

        let open = NSMenuItem(title: "Show Recent Files", action: #selector(showPopoverFromMenu), keyEquivalent: "")
        open.target = self
        menu.addItem(open)

        let openFile = NSMenuItem(title: "Open File…", action: #selector(openFilePanel), keyEquivalent: "o")
        openFile.target = self
        menu.addItem(openFile)

        let refresh = NSMenuItem(title: "Refresh", action: #selector(refreshList), keyEquivalent: "r")
        refresh.target = self
        menu.addItem(refresh)

        menu.addItem(NSMenuItem.separator())

        let hide = NSMenuItem(title: "Hide Icon in Full Screen", action: #selector(toggleHideInFullScreen), keyEquivalent: "")
        hide.target = self
        hide.state = hideInFullScreen ? .on : .off
        menu.addItem(hide)

        menu.addItem(NSMenuItem.separator())

        let quit = NSMenuItem(title: "Quit Recent Hub", action: #selector(quitApp), keyEquivalent: "q")
        quit.target = self
        menu.addItem(quit)

        return menu
    }

    @objc private func showPopoverFromMenu() {
        guard let button = statusItem.button else { return }
        popover?.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
        RecentFileStore.shared.refresh()
    }

    @objc private func openFilePanel() {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = true
        panel.canChooseDirectories = false
        panel.message = "Files you open here are added to your recent list."
        guard panel.runModal() == .OK else { return }
        for url in panel.urls {
            RecentFileStore.shared.noteOpened(url)
            NSWorkspace.shared.open(url)
        }
    }

    @objc private func refreshList() {
        RecentFileStore.shared.refresh()
    }

    @objc private func toggleHideInFullScreen() {
        hideInFullScreen.toggle()
    }

    @objc private func quitApp() {
        NSApp.terminate(nil)
    }

    // MARK: - Hide in full screen

    private func startWatchingSpaces() {
        spaceObserver = NSWorkspace.shared.notificationCenter.addObserver(
            forName: NSWorkspace.activeSpaceDidChangeNotification, object: nil, queue: .main
        ) { [weak self] _ in
            self?.updateVisibility()
        }

        NSWorkspace.shared.notificationCenter.addObserver(
            forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main
        ) { [weak self] _ in
            self?.updateVisibility()
        }

        let timer = Timer(timeInterval: 1.5, repeats: true) { [weak self] _ in
            self?.updateVisibility()
        }
        RunLoop.main.add(timer, forMode: .common)
        visibilityTimer = timer

        updateVisibility()
    }

    /// True when the menu bar is not on screen: a window covers the whole display
    /// (full screen video), or the menu bar window itself is gone.
    static func menuBarIsHidden() -> Bool {
        guard let screen = NSScreen.main ?? NSScreen.screens.first else { return false }
        let frame = screen.frame
        let options: CGWindowListOption = [.optionOnScreenOnly, .excludeDesktopElements]
        let windows = (CGWindowListCopyWindowInfo(options, kCGNullWindowID) as? [[String: Any]]) ?? []

        guard windows.count >= 3 else {
            // No window list (permission or session limits): fall back to the usable
            // part of the screen, which grows when the menu bar hides.
            return frame.height - screen.visibleFrame.height < 1
        }

        return isHidden(windowList: windows, screenFrame: frame, visibleFrame: screen.visibleFrame)
    }

    /// Split out so the rule can be tested with a fixed window list.
    static func isHidden(windowList: [[String: Any]], screenFrame: CGRect, visibleFrame: CGRect) -> Bool {
        var sawMenuBar = false

        for info in windowList {
            guard let layer = info[kCGWindowLayer as String] as? Int else { continue }
            guard let bounds = info[kCGWindowBounds as String] as? [String: Any],
                  let rect = CGRect(dictionaryRepresentation: bounds as CFDictionary) else { continue }

            // The menu bar sits at the top edge on layer 24 (status window level).
            if layer == 24, rect.height > 10, rect.width >= screenFrame.width - 2,
               rect.origin.y >= -2, rect.origin.y < 2 {
                sawMenuBar = true
            }

            // A normal window covering the whole display hides the menu bar.
            if layer == 0, rect.origin.y <= 1,
               rect.width >= screenFrame.width - 1, rect.height >= screenFrame.height - 1 {
                return true
            }
        }

        // Secondary signal: the usable area grew to the whole screen, and no menu
        // bar window is on screen. Requires both, so a missing list cannot hide it.
        let usableIsWholeScreen = screenFrame.height - visibleFrame.height < 1
        return usableIsWholeScreen && !sawMenuBar
    }

    func updateVisibility() {
        guard let item = statusItem else { return }
        let shouldHide = hideInFullScreen && Self.menuBarIsHidden()
        if item.isVisible == shouldHide {
            item.isVisible = !shouldHide
        }
        if shouldHide, popover?.isShown == true {
            closePopover()
        }
    }

    // MARK: - Popover

    private func setupPopover() {
        let contentView = ContentView()
            .environmentObject(RecentFileStore.shared)
        let hosting = NSHostingView(rootView: contentView)
        hosting.frame = NSRect(x: 0, y: 0, width: 340, height: 440)

        popover = NSPopover()
        popover?.contentViewController = NSViewController()
        popover?.contentViewController?.view = hosting
        popover?.behavior = .transient
        popover?.animates = true
    }

    private func setupEventMonitor() {
        eventMonitor = NSEvent.addGlobalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { [weak self] _ in
            self?.closePopover()
        }
    }

    @objc func togglePopover() {
        guard let button = statusItem.button else { return }
        if popover?.isShown == true {
            closePopover()
        } else {
            popover?.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
            RecentFileStore.shared.refresh()
        }
    }

    @objc func closePopover() {
        popover?.performClose(nil)
    }
}
