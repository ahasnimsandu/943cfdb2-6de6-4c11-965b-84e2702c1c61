import AppKit
import Combine
import UserNotifications

final class ClipboardController: ObservableObject {
    static let shared = ClipboardController()

    @Published var recentItems: [ClipItem] = []
    @Published var lastItem: ClipItem?
    @Published var isSensitive: Bool = false
    @Published var autoClearEnabled: Bool = true {
        didSet { UserDefaults.standard.set(autoClearEnabled, forKey: "autoClearEnabled") }
    }
    @Published var clearAfterSeconds: Int = 30 {
        didSet {
            if clearAfterSeconds < 1 { clearAfterSeconds = 1 }
            if clearAfterSeconds > 3600 { clearAfterSeconds = 3600 }
            UserDefaults.standard.set(clearAfterSeconds, forKey: "clearAfterSeconds")
        }
    }
    @Published var notifyOnSecret: Bool = false {
        didSet { UserDefaults.standard.set(notifyOnSecret, forKey: "notifyOnSecret") }
    }
    @Published var clearedItems: [ClipItem] = []
    @Published var secondsLeft: Int = 0

    private var cancellables = Set<AnyCancellable>()
    private var clearTimer: Timer?
    private var countdownTimer: Timer?
    private var canNotify = false

    private init() {
        UserDefaults.standard.register(defaults: [
            "autoClearEnabled": true,
            "clearAfterSeconds": 30,
            "notifyOnSecret": false
        ])
    }

    func start() {
        applyPreferences()
        pollClipboard()
        startPolling()
    }

    /// Only called when the user turns notifications on in Settings, so nobody is
    /// asked unless they ask for it.
    func enableNotifications() {
        guard notifyOnSecret else { return }
        let center = UNUserNotificationCenter.current()
        center.getNotificationSettings { settings in
            switch settings.authorizationStatus {
            case .authorized, .provisional:
                DispatchQueue.main.async { self.canNotify = true }
            case .notDetermined:
                center.requestAuthorization(options: [.alert]) { granted, _ in
                    DispatchQueue.main.async { self.canNotify = granted }
                }
            default:
                DispatchQueue.main.async { self.canNotify = false }
            }
        }
    }

    func stop() {
        clearTimer?.invalidate()
        countdownTimer?.invalidate()
        cancellables.removeAll()
    }

    private func applyPreferences() {
        autoClearEnabled = UserDefaults.standard.bool(forKey: "autoClearEnabled")
        notifyOnSecret = UserDefaults.standard.bool(forKey: "notifyOnSecret")
        let seconds = UserDefaults.standard.integer(forKey: "clearAfterSeconds")
        clearAfterSeconds = seconds > 0 ? seconds : 30
    }

    private func startPolling() {
        Timer.publish(every: 1.0, on: .main, in: .common)
            .autoconnect()
            .sink { [weak self] _ in self?.pollClipboard() }
            .store(in: &cancellables)
    }

    func pollClipboard() {
        guard let item = readClipboardContent() else { return }
        guard item.text != lastItem?.text else { return }

        lastItem = item
        isSensitive = item.isSensitive

        recentItems.insert(item, at: 0)
        if recentItems.count > 100 { recentItems.removeLast() }

        if autoClearEnabled && item.isSensitive {
            scheduleClear(after: TimeInterval(clearAfterSeconds))
            notifySecret()
        }
    }

    func scheduleClear(after seconds: TimeInterval) {
        clearTimer?.invalidate()
        countdownTimer?.invalidate()

        let timer = Timer(timeInterval: seconds, repeats: false) { [weak self] _ in
            self?.clearClipboard()
        }
        RunLoop.main.add(timer, forMode: .common)
        clearTimer = timer

        secondsLeft = Int(seconds)
        let ticker = Timer(timeInterval: 1.0, repeats: true) { [weak self] _ in
            guard let self else { return }
            if self.secondsLeft > 0 { self.secondsLeft -= 1 }
            if self.secondsLeft == 0 { self.countdownTimer?.invalidate() }
        }
        RunLoop.main.add(ticker, forMode: .common)
        countdownTimer = ticker
    }

    func copyToClipboard(_ item: ClipItem) {
        let pb = NSPasteboard.general
        pb.clearContents()
        pb.setString(item.text, forType: .string)
        if !item.fileURLs.isEmpty {
            _ = pb.writeObjects(item.fileURLs.map { $0 as NSURL })
        }
        lastItem = item
        isSensitive = item.isSensitive
        cancelTimers()
    }

    /// Empties the list. `lastItem` stays set, so the next poll does not add the
    /// clipboard back as a new item.
    func clearHistory() {
        recentItems.removeAll()
        clearedItems.removeAll()
        cancelTimers()
    }

    func clearClipboard() {
        cancelTimers()

        if let last = lastItem, !last.text.isEmpty {
            clearedItems.insert(last, at: 0)
            if clearedItems.count > 10 { clearedItems.removeLast() }
        }

        NSPasteboard.general.clearContents()
        lastItem = nil
        isSensitive = false
    }

    func restoreLastCleared() {
        guard let item = clearedItems.first else { return }
        let pb = NSPasteboard.general
        pb.clearContents()
        pb.setString(item.text, forType: .string)
        if !item.fileURLs.isEmpty {
            _ = pb.writeObjects(item.fileURLs.map { $0 as NSURL })
        }
        lastItem = item
        isSensitive = item.isSensitive
        cancelTimers()
    }

    private func cancelTimers() {
        clearTimer?.invalidate()
        clearTimer = nil
        countdownTimer?.invalidate()
        countdownTimer = nil
        secondsLeft = 0
    }

    private func notifySecret() {
        guard notifyOnSecret, canNotify else { return }
        let content = UNMutableNotificationContent()
        content.title = "Secret caught"
        content.body = "The clipboard holds a password or key. It will clear in \(clearAfterSeconds) seconds."
        let request = UNNotificationRequest(
            identifier: "clipvault.secret.\(UUID().uuidString)",
            content: content,
            trigger: nil
        )
        UNUserNotificationCenter.current().add(request, withCompletionHandler: nil)
    }

    private func readClipboardContent() -> ClipItem? {
        let pb = NSPasteboard.general
        guard let raw = pb.string(forType: .string) else { return nil }
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return nil }

        var fileURLs: [URL] = []
        if let objects = pb.readObjects(forClasses: [NSURL.self], options: [.urlReadingFileURLsOnly: true]) {
            fileURLs = objects.compactMap { ($0 as? URL)?.standardizedFileURL }
        }

        return ClipItem(
            text: text,
            isSensitive: SecretDetector.isSensitive(text),
            fileURLs: fileURLs,
            timestamp: Date()
        )
    }

}

struct ClipItem: Identifiable, Equatable {
    let id: UUID
    let text: String
    let isSensitive: Bool
    let fileURLs: [URL]
    let timestamp: Date

    init(text: String, isSensitive: Bool, fileURLs: [URL], timestamp: Date, id: UUID = UUID()) {
        self.id = id
        self.text = text
        self.isSensitive = isSensitive
        self.fileURLs = fileURLs
        self.timestamp = timestamp
    }

    var displayText: String {
        text.count > 90 ? String(text.prefix(90)) + "…" : text
    }
}

enum SecretDetector {
    private static let regexes: [NSRegularExpression] = {
        let patterns = [
            #"(?:api[_-]?key|apikey|secret|token|passw(?:or)?d|pwd|bearer)\s*["'`]?\s*[:=]\s*["'`]?\s*\S{6,}"#,
            #"\b(?:sk-[A-Za-z0-9_\-]{16,}|sk-ant-[A-Za-z0-9_\-]{16,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[abp]-[A-Za-z0-9\-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_\-]{30,})\b"#,
            #"\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\b"#,
            #"-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----"#,
            #"\b[0-9a-fA-F]{40,}\b"#
        ]
        return patterns.compactMap { try? NSRegularExpression(pattern: $0, options: [.caseInsensitive]) }
    }()

    static func isSensitive(_ text: String) -> Bool {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmed.count >= 8 else { return false }
        return !matches(trimmed).isEmpty
    }

    static func matches(_ text: String) -> [String] {
        let labels = ["key/value secret", "provider token", "JWT", "private key", "long hex string"]
        let range = NSRange(text.startIndex..., in: text)
        var hits: [String] = []
        for (index, regex) in regexes.enumerated() where regex.firstMatch(in: text, options: [], range: range) != nil {
            hits.append(labels[index])
        }
        return hits
    }
}
