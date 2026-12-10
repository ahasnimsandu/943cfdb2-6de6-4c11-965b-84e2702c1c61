import AppKit
import SwiftUI

final class ClipVaultApp: NSObject, NSApplicationDelegate {
    private var window: NSWindow?
    private var settingsWindow: NSWindow?
    private var controller: ClipboardController { .shared }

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
        let frame = NSRect(x: 0, y: 0, width: 520, height: 440)
        let window = NSWindow(
            contentRect: frame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "ClipVault"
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
            title: "About ClipVault",
            action: NSSelectorFromString("orderFrontStandardAboutPanel:"),
            keyEquivalent: ""
        ))
        appMenu.addItem(NSMenuItem.separator())
        let settingsItem = NSMenuItem(
            title: "Settings…",
            action: #selector(ClipVaultApp.showSettings),
            keyEquivalent: ","
        )
        settingsItem.target = self
        appMenu.addItem(settingsItem)
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(
            title: "Quit ClipVault",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        ))
        appMenu.addItem(NSMenuItem(
            title: "Hide ClipVault",
            action: #selector(NSApplication.hide(_:)),
            keyEquivalent: "h"
        ))

        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: "")
        mainMenu.addItem(editItem)
        let editMenu = NSMenu()
        editItem.submenu = editMenu

        let clearItem = NSMenuItem(
            title: "Clear Clipboard",
            action: #selector(ClipVaultApp.clearClipboard),
            keyEquivalent: ""
        )
        clearItem.target = self
        editMenu.addItem(clearItem)

        let restoreItem = NSMenuItem(
            title: "Restore Last Cleared",
            action: #selector(ClipVaultApp.restoreLast),
            keyEquivalent: "r"
        )
        restoreItem.target = self
        editMenu.addItem(restoreItem)
        editMenu.addItem(NSMenuItem.separator())

        // Standard editing actions: nil target sends them up the responder chain.
        editMenu.addItem(NSMenuItem(title: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c"))
        editMenu.addItem(NSMenuItem(title: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v"))
        editMenu.addItem(NSMenuItem(title: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a"))

        let windowItem = NSMenuItem(title: "Window", action: nil, keyEquivalent: "")
        mainMenu.addItem(windowItem)
        let windowMenu = NSMenu()
        windowItem.submenu = windowMenu
        let minimize = NSMenuItem(title: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        minimize.target = nil
        windowMenu.addItem(minimize)
        let close = NSMenuItem(title: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        close.target = nil
        windowMenu.addItem(close)
        NSApp.windowsMenu = windowMenu
    }

    @objc func showSettings() {
        if settingsWindow == nil {
            let settings = SettingsView()
                .environmentObject(controller)
            let hosting = NSHostingView(rootView: settings)
            let sheet = NSWindow(
                contentRect: NSRect(x: 0, y: 0, width: 360, height: 260),
                styleMask: [.titled, .closable],
                backing: .buffered,
                defer: false
            )
            sheet.title = "ClipVault Settings"
            sheet.contentView = hosting
            sheet.isReleasedWhenClosed = false
            settingsWindow = sheet
        }
        settingsWindow?.center()
        settingsWindow?.makeKeyAndOrderFront(nil)
    }

    @objc func closeSettings() {
        settingsWindow?.orderOut(nil)
    }

    @objc func clearClipboard() {
        controller.clearClipboard()
    }

    @objc func restoreLast() {
        controller.restoreLastCleared()
    }
}
