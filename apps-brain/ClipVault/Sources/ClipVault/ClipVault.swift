import AppKit
import Combine
import SwiftUI

final class ClipboardController: ObservableObject {
    static let shared = ClipboardController()

    @Published var recentItems: [ClipItem] = []
    @Published var lastItem: ClipItem?
    @Published var isSensitive: Bool = false
    @Published var clearAfterSeconds: Int = 30
    @Published var autoClearEnabled: Bool = true
    @Published var clearedCount: Int = 0
    @Published var clearedItems: [ClipItem] = []

    private var cancellables = Set<AnyCancellable>()
    private var clearTimer: Timer?

    private init() {}

    func start() {
        applyPreferences()
        launchPolling()
    }

    func stop() { clearTimer?.invalidate() }

    func restoreLastCleared() {
        guard let item = clearedItems.first else { return }
        NSPasteboard.general.clearContents()
        if let text = item.text.data(using: .utf8) {
            NSPasteboard.general.setData(text, forType: .string)
        }
        for url in item.fileURLs {
            NSPasteboard.general.writeObjects([url as NSURL])
        }
    }

    private func applyPreferences() {
        autoClearEnabled = UserDefaults.standard.bool(forKey: "autoClearEnabled")
        if autoClearEnabled {
            clearAfterSeconds = UserDefaults.standard.integer(forKey: "clearAfterSeconds")
            if clearAfterSeconds == 0 { clearAfterSeconds = 30 }
        }
    }

    private func launchPolling() {
        NotificationCenter.default.publisher(for: NSApplication.didChangeScreenParametersNotification)
            .sink { [weak self] _ in self?.pollClipboard() }
            .store(in: &cancellables)
        NotificationCenter.default.publisher(for: NSApplication.didBecomeActiveNotification)
            .sink { [weak self] _ in self?.pollClipboard() }
            .store(in: &cancellables)
        Timer.publish(every: 1.0, on: .main, in: .common)
            .autoconnect()
            .sink { [weak self] _ in self?.pollClipboard() }
            .store(in: &cancellables)
    }

    func pollClipboard() {
        let newItem: ClipItem? = readClipboardContent()
        guard let item = newItem else { return }
        guard item != lastItem else { return }

        lastItem = item
        isSensitive = item.isSensitive
        if autoClearEnabled && isSensitive {
            scheduleClear(after: TimeInterval(clearAfterSeconds))
        }
        recentItems.insert(item, at: 0)
        if recentItems.count > 100 { recentItems.removeLast() }
    }

    func scheduleClear(after seconds: TimeInterval) {
        clearTimer?.invalidate()
        clearTimer = Timer.scheduledTimer(withTimeInterval: seconds, repeats: false) { [weak self] _ in
            self?.clearClipboard()
        }
    }

    func clearClipboard() {
        let pb = NSPasteboard.general
        if let last = lastItem {
            clearedItems.insert(last, at: 0)
            if clearedItems.count > 10 { clearedItems.removeLast() }
        }
        pb.clearContents()
        clearedCount += 1
        lastItem = nil
        isSensitive = false
        clearTimer?.invalidate()
        clearTimer = nil
    }

    private func readClipboardContent() -> ClipItem? {
        let pb = NSPasteboard.general
        guard let raw = pb.string(forType: .string) else { return nil }
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return nil }
        let isSensitive = SecretDetector.isSensitive(text)
        let fileURLs: [URL] = (pb.propertyList(forType: .fileURL) as? [URL]) ?? []
        return ClipItem(text: text, isSensitive: isSensitive, fileURLs: fileURLs, timestamp: Date())
    }
}

struct ClipItem: Identifiable, Equatable {
    let id = UUID()
    let text: String
    let isSensitive: Bool
    let fileURLs: [URL]
    let timestamp: Date

    var displayText: String {
        if text.count > 90 { return String(text.prefix(90)) + "…" }
        return text
    }

    static func == (lhs: ClipItem, rhs: ClipItem) -> Bool {
        lhs.id == rhs.id && lhs.text == rhs.text && lhs.timestamp == rhs.timestamp
    }
}

enum SecretDetector {
    static func isSensitive(_ text: String) -> Bool {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !t.isEmpty else { return false }
        let lower = t.lowercased()

        let patterns = [
            #"[\\"'`]?\\s*(?:api[_\\-]?key|apikey|secret|token|bearer)\\s*[\\"'`]?\\s*[:=]\\s*[\\"'`]?\\s*[^\\s\\"'`]{8,}"#,
            #"(eyJ[a-zA-Z0-9_\\-]*\\.eyJ[a-zA-Z0-9_\\-]*\\.[a-zA-Z0-9_\\-]+)"#,
            #"(?:key|secret|token|api)\\s*[:=]\\s*[\\"'`]?\\s*[0-9a-fA-F]{16,64}"#,
            #"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"#,
            #"(?:password|passwd|pwd)\\s*[:=]\\s*[\\"'`]?\\s*\\S{4,}"#
        ]

        for pattern in patterns {
            if let _ = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]).firstMatch(
                in: lower, range: NSRange(lower.startIndex..., in: lower)
            ) {
                return true
            }
        }

        if t.hasPrefix("sk-") || t.hasPrefix("ghp_") || t.hasPrefix("github_pat_") || t.hasPrefix("xoxp-") {
            return true
        }
        if lower.contains("bearer ") || lower.contains("authorization:") { return true }

        return false
    }
}
