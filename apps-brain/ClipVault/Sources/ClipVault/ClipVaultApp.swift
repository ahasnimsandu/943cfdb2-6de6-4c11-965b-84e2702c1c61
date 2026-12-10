import AppKit
import SwiftUI
import ServiceManagement
import Combine

final class ClipVaultApp: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem!
    private var popover: NSPopover?
    private var window: NSWindow?
    private var settingsWindow: NSWindow?
    private var cancellables = Set<AnyCancellable>()
    private var controller: ClipboardController { .shared }

    func applicationDidFinishLaunching(_ notification: Notification) {
        controller.start()
        setupStatusItem()
        setupPopover()
        setupMenu()
        observeState()
        NSApp.setActivationPolicy(.accessory)
    }

    func applicationWillTerminate(_ notification: Notification) {
        controller.stop()
    }

    // MARK: - Status item

    private func setupStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        guard let button = statusItem.button else { return }
        button.image = statusImage(sensitive: false)
        button.title = ""
        button.toolTip = "ClipVault — click for the clipboard, right click for options"
        button.target = self
        button.action = #selector(statusClicked)
        button.sendAction(on: [.leftMouseUp, .rightMouseUp])
    }

    private func statusImage(sensitive: Bool) -> NSImage? {
        let name = sensitive ? "exclamationmark.shield.fill" : "checkmark.shield"
        let image = NSImage(systemSymbolName: name, accessibilityDescription: "ClipVault")
        image?.isTemplate = true
        return image
    }

    private func observeState() {
        controller.$isSensitive
            .receive(on: RunLoop.main)
            .sink { [weak self] sensitive in
                guard let self else { return }
                self.statusItem.button?.image = self.statusImage(sensitive: sensitive)
                self.statusItem.button?.toolTip = sensitive
                    ? "ClipVault — secret on the clipboard"
                    : "ClipVault — clipboard is clean"
            }
            .store(in: &cancellables)

        controller.$secondsLeft
            .receive(on: RunLoop.main)
            .sink { [weak self] left in
                guard let self, left > 0 else { return }
                self.statusItem.button?.toolTip = "ClipVault — clearing in \(left)s"
            }
            .store(in: &cancellables)
    }

    @objc private func statusClicked() {
        let isRight = NSApp.currentEvent?.type == .rightMouseUp
        let isOption = NSApp.currentEvent?.modifierFlags.contains(.option) ?? false
        if isRight || isOption {
            showMenu()
        } else {
            togglePopover()
        }
    }

    // MARK: - Popover

    private func setupPopover() {
        let hosting = NSHostingView(rootView: ContentView().environmentObject(controller))
        hosting.frame = NSRect(x: 0, y: 0, width: 460, height: 520)

        popover = NSPopover()
        popover?.contentViewController = NSViewController()
        popover?.contentViewController?.view = hosting
        popover?.behavior = .transient
        popover?.animates = true
    }

    @objc func togglePopover() {
        guard let button = statusItem.button else { return }
        if popover?.isShown == true {
            popover?.performClose(nil)
        } else {
            popover?.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
        }
    }

    // MARK: - Menu

    private func showMenu() {
        guard let button = statusItem.button else { return }
        if popover?.isShown == true { popover?.performClose(nil) }
        let menu = makeMenu()
        menu.popUp(positioning: nil, at: NSPoint(x: 0, y: button.bounds.height + 4), in: button)
    }

    private func makeMenu() -> NSMenu {
        let menu = NSMenu()

        let show = NSMenuItem(title: "Show Clipboard", action: #selector(showFromMenu), keyEquivalent: "")
        show.target = self
        menu.addItem(show)

        let windowItem = NSMenuItem(title: "Open Window", action: #selector(showWindow), keyEquivalent: "n")
        windowItem.target = self
        menu.addItem(windowItem)

        menu.addItem(NSMenuItem.separator())

        let clear = NSMenuItem(title: "Clear Clipboard", action: #selector(clearClipboard), keyEquivalent: "k")
        clear.target = self
        menu.addItem(clear)

        let restore = NSMenuItem(title: "Restore Last Cleared", action: #selector(restoreLast), keyEquivalent: "r")
        restore.target = self
        menu.addItem(restore)

        let settings = NSMenuItem(title: "Settings…", action: #selector(showSettings), keyEquivalent: ",")
        settings.target = self
        menu.addItem(settings)

        menu.addItem(NSMenuItem.separator())

        let login = NSMenuItem(title: "Launch at Login", action: #selector(toggleLoginItem), keyEquivalent: "")
        login.target = self
        login.state = LoginItem.isEnabled ? .on : .off
        menu.addItem(login)

        menu.addItem(NSMenuItem.separator())

        let quit = NSMenuItem(title: "Quit ClipVault", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        menu.addItem(quit)

        return menu
    }

    @objc private func showFromMenu() {
        togglePopover()
    }

    @objc func showWindow() {
        if window == nil {
            let hosting = NSHostingView(rootView: ContentView().environmentObject(controller))
            let frame = NSRect(x: 0, y: 0, width: 520, height: 460)
            let window = NSWindow(
                contentRect: frame,
                styleMask: [.titled, .closable, .miniaturizable, .resizable],
                backing: .buffered,
                defer: false
            )
            window.title = "ClipVault"
            window.contentView = hosting
            window.isReleasedWhenClosed = false
            window.center()
            self.window = window
        }
        NSApp.activate(ignoringOtherApps: true)
        window?.makeKeyAndOrderFront(nil)
    }

    @objc func toggleLoginItem() {
        let error = LoginItem.toggle()
        if let error {
            let alert = NSAlert()
            alert.messageText = "Could not change login item"
            alert.informativeText = error
            alert.alertStyle = .warning
            alert.runModal()
        }
    }

    @objc func showSettings() {
        if settingsWindow == nil {
            let hosting = NSHostingView(rootView: SettingsView().environmentObject(controller))
            let panel = NSWindow(
                contentRect: NSRect(x: 0, y: 0, width: 380, height: 300),
                styleMask: [.titled, .closable],
                backing: .buffered,
                defer: false
            )
            panel.title = "ClipVault Settings"
            panel.contentView = hosting
            panel.isReleasedWhenClosed = false
            settingsWindow = panel
        }
        NSApp.activate(ignoringOtherApps: true)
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

    // MARK: - App menu (for the window case)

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
        let settingsItem = NSMenuItem(title: "Settings…", action: #selector(showSettings), keyEquivalent: ",")
        settingsItem.target = self
        appMenu.addItem(settingsItem)
        let loginItem = NSMenuItem(title: "Launch at Login", action: #selector(toggleLoginItem), keyEquivalent: "")
        loginItem.target = self
        appMenu.addItem(loginItem)
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(NSMenuItem(title: "Quit ClipVault", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))

        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: "")
        mainMenu.addItem(editItem)
        let editMenu = NSMenu()
        editItem.submenu = editMenu
        let clearItem = NSMenuItem(title: "Clear Clipboard", action: #selector(clearClipboard), keyEquivalent: "k")
        clearItem.target = self
        editMenu.addItem(clearItem)
        let restoreItem = NSMenuItem(title: "Restore Last Cleared", action: #selector(restoreLast), keyEquivalent: "r")
        restoreItem.target = self
        editMenu.addItem(restoreItem)
        editMenu.addItem(NSMenuItem.separator())
        editMenu.addItem(NSMenuItem(title: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c"))
        editMenu.addItem(NSMenuItem(title: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v"))
        editMenu.addItem(NSMenuItem(title: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a"))
    }
}

enum LoginItem {
    static var isEnabled: Bool {
        if #available(macOS 13.0, *) {
            return SMAppService.mainApp.status == .enabled
        }
        return false
    }

    /// Returns an error message when the change failed.
    static func toggle() -> String? {
        guard #available(macOS 13.0, *) else { return "Login items need macOS 13 or later." }
        do {
            if SMAppService.mainApp.status == .enabled {
                try SMAppService.mainApp.unregister()
            } else {
                try SMAppService.mainApp.register()
            }
            return nil
        } catch {
            return error.localizedDescription
        }
    }
}
