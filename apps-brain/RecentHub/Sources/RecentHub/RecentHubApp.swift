import AppKit
import SwiftUI

final class RecentHubApp: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem!
    private var popover: NSPopover?
    private var eventMonitor: Any?

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupStatusItem()
        setupPopover()
        setupEventMonitor()
        RecentFileStore.shared.refresh()
    }

    func applicationWillTerminate(_ notification: Notification) {
        if let monitor = eventMonitor {
            NSEvent.removeMonitor(monitor)
        }
    }

    private func setupStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            if let img = NSImage(systemSymbolName: "clock.arrow.circlepath", accessibilityDescription: "Recent Hub") {
                button.image = img
                button.image?.isTemplate = true
            }
            button.title = ""
            button.toolTip = "Recent Hub"
            button.action = #selector(togglePopover)
            button.target = self
        }
    }

    private func setupPopover() {
        let contentView = ContentView()
            .environmentObject(RecentFileStore.shared)
        let hosting = NSHostingView(rootView: contentView)
        hosting.frame = NSRect(x: 0, y: 0, width: 320, height: 400)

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

    @objc private func togglePopover() {
        if let button = statusItem.button {
            if popover?.isShown == true {
                closePopover()
            } else {
                popover?.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
                RecentFileStore.shared.refresh()
            }
        }
    }

    @objc func closePopover() {
        popover?.performClose(nil)
    }
}
