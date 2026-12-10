import AppKit
import SwiftUI

final class ClipVaultApp: NSObject, NSApplicationDelegate {
    private var window: NSWindow?
    private var controller: ClipboardController { .shared }

    func applicationWillFinishLaunching(_ notification: Notification) {
        let pb = NSPasteboard.general
        _ = pb.string(forType: .string)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        controller.start()
        setupWindow()
        setupMenu()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

    func applicationWillTerminate(_ notification: Notification) {
        controller.stop()
    }

    private func setupWindow() {
        let contentView = ContentView()
            .environmentObject(controller)
        let hosting = NSHostingView(rootView: contentView)
        let frame = NSRect(x: 0, y: 0, width: 520, height: 420)
        window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window?.title = "ClipVault"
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
            title: "About ClipVault",
            action: NSSelectorFromString("orderFrontStandardAboutPanel:"),
            keyEquivalent: ""
        ))
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(
            title: "Settings…",
            action: #selector(ClipVaultApp.showSettings),
            keyEquivalent: ","
        ))
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(
            title: "Quit ClipVault",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        ))

        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: "")
        mainMenu.addItem(editItem)
        let editMenu = NSMenu()
        editItem.submenu = editMenu
        editMenu.addItem(NSMenuItem(
            title: "Clear Clipboard",
            action: #selector(ClipVaultApp.clearClipboard),
            keyEquivalent: ""
        ))
        editMenu.addItem(NSMenuItem.separator())
        editMenu.addItem(NSMenuItem(
            title: "Copy",
            action: nil,
            keyEquivalent: "c"
        ))
        editMenu.addItem(NSMenuItem(
            title: "Paste",
            action: nil,
            keyEquivalent: "v"
        ))

        let windowItem = NSMenuItem(title: "Window", action: nil, keyEquivalent: "")
        mainMenu.addItem(windowItem)
        let windowMenu = NSMenu()
        windowItem.submenu = windowMenu
        windowMenu.addItem(NSMenuItem(
            title: "Minimize",
            action: #selector(NSWindow.performMiniaturize(_:)),
            keyEquivalent: "m"
        ))
        windowMenu.addItem(NSMenuItem(
            title: "Close",
            action: #selector(NSWindow.performClose(_:)),
            keyEquivalent: "w"
        ))
    }

    @objc func showSettings() {
        let settings = SettingsView()
            .environmentObject(controller)
        let hosting = NSHostingView(rootView: settings)
        let sheet = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 340, height: 240),
            styleMask: [.titled, .closable],
            backing: .buffered,
            defer: false
        )
        sheet.title = "Settings"
        sheet.contentView = hosting
        sheet.beginSheet { }
    }

    @objc private func clearClipboard() {
        controller.clearClipboard()
    }
}
