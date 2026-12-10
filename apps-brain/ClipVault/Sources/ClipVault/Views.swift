import SwiftUI
import AppKit

final class ClipViewState: ObservableObject {
    static let shared = ClipViewState()
    @Published var search: String = ""
    private init() {}
}

struct ContentView: View {
    @EnvironmentObject var controller: ClipboardController
    @ObservedObject private var state = ClipViewState.shared

    private var visibleItems: [ClipItem] {
        let query = state.search.trimmingCharacters(in: .whitespaces).lowercased()
        guard !query.isEmpty else { return controller.recentItems }
        return controller.recentItems.filter {
            $0.text.lowercased().contains(query)
                || $0.fileURLs.contains { $0.lastPathComponent.lowercased().contains(query) }
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            headerBar
            Divider()
            listSection
            Divider()
            footerBar
        }
        .frame(minWidth: 420, minHeight: 360)
        .background(.background)
        .animation(.spring(response: 0.34, dampingFraction: 0.86), value: controller.recentItems.map(\.id))
        .animation(.easeInOut(duration: 0.2), value: controller.isSensitive)
    }

    // MARK: - Header

    private var headerBar: some View {
        HStack(spacing: 8) {
            ShieldMark(active: controller.isSensitive)
            VStack(alignment: .leading, spacing: 0) {
                Text("ClipVault")
                    .font(.system(.title3, design: .rounded))
                    .fontWeight(.semibold)
                Text(controller.isSensitive ? "secret on the clipboard" : "watching the clipboard")
                    .font(.system(size: 10))
                    .foregroundStyle(controller.isSensitive ? Color.red : Color.secondary)
                    .contentTransition(.opacity)
            }

            Spacer(minLength: 6)

            if controller.secondsLeft > 0 {
                CountdownBadge(seconds: controller.secondsLeft, total: controller.clearAfterSeconds)
                    .transition(.scale.combined(with: .opacity))
            }

            SearchField(text: $state.search)

            Button {
                NSApp.sendAction(#selector(ClipVaultApp.showSettings), to: nil, from: nil)
            } label: {
                Image(systemName: "gearshape")
                    .font(.system(size: 12))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)
            .help("Settings")
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 9)
        .background(.bar)
    }

    // MARK: - List

    private var listSection: some View {
        VStack(spacing: 0) {
            if controller.recentItems.isEmpty {
                emptyState
            } else if visibleItems.isEmpty {
                noResults
            } else {
                listView
            }
            if !controller.clearedItems.isEmpty {
                Divider()
                clearedSection
            }
        }
        .frame(maxHeight: .infinity)
    }

    private var listView: some View {
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(visibleItems) { item in
                    ClipRow(item: item)
                        .contentShape(Rectangle())
                        .onTapGesture { controller.copyToClipboard(item) }
                        .help("Click to put this back on the clipboard")
                        .transition(.asymmetric(
                            insertion: .move(edge: .top).combined(with: .opacity),
                            removal: .opacity
                        ))
                    Divider().opacity(0.5)
                }
            }
            .padding(10)
        }
        .background(.background)
    }

    private var noResults: some View {
        VStack(spacing: 8) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 28))
                .foregroundStyle(.quaternary)
            Text("No match for “\(state.search)”")
                .font(.caption)
                .foregroundStyle(.secondary)
            Button("Clear search") { state.search = "" }
                .buttonStyle(.link)
                .font(.caption)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "doc.on.clipboard")
                .font(.system(size: 38, weight: .light))
                .foregroundStyle(.quaternary)
            Text("Clipboard is empty")
                .foregroundStyle(.secondary)
            if !controller.clearedItems.isEmpty {
                Text("\(controller.clearedItems.count) item\(controller.clearedItems.count == 1 ? "" : "s") cleared recently")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Button("Restore last") { controller.restoreLastCleared() }
                    .buttonStyle(.link)
                    .font(.caption)
            } else {
                Text("Copy something to see it here.")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var clearedSection: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 6) {
                Image(systemName: "arrow.uturn.backward.circle")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text("Recently cleared")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text("\(controller.clearedItems.count)")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Spacer()
                Button("Restore last") { controller.restoreLastCleared() }
                    .buttonStyle(.link)
                    .font(.caption)
                    .help("Put the newest cleared item back on the clipboard (⌘R)")
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 6)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(controller.clearedItems) { item in
                        ClearedPill(item: item)
                    }
                }
                .padding(.horizontal, 12)
                .padding(.bottom, 8)
            }
        }
        .background(.quaternary.opacity(0.35))
        .transition(.move(edge: .bottom).combined(with: .opacity))
    }

    // MARK: - Footer

    private var footerBar: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(controller.autoClearEnabled ? Color.green : Color.orange)
                .frame(width: 6, height: 6)
            Text("\(controller.recentItems.count) item\(controller.recentItems.count == 1 ? "" : "s")")
                .font(.caption2)
                .foregroundStyle(.tertiary)
            Spacer()
            if !controller.recentItems.isEmpty {
                Button("Clear history") { controller.clearHistory() }
                    .buttonStyle(.link)
                    .font(.caption2)
                    .help("Remove every saved clipboard item")
            }
            Text(controller.autoClearEnabled
                 ? "clears secrets after \(controller.clearAfterSeconds)s"
                 : "auto-clear off")
                .font(.caption2)
                .foregroundStyle(controller.autoClearEnabled ? Color.secondary : Color.orange)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 6)
        .background(.bar)
    }
}

struct ShieldMark: View {
    let active: Bool

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 20.0, paused: !active)) { timeline in
            let phase = timeline.date.timeIntervalSinceReferenceDate
            let pulse = active ? 0.5 + 0.5 * abs(sin(phase * 2.2)) : 0
            ZStack {
                Circle()
                    .fill(active ? Color.red.opacity(0.16) : Color.secondary.opacity(0.12))
                    .frame(width: 30, height: 30)
                    .scaleEffect(1 + 0.18 * pulse)
                Image(systemName: active ? "exclamationmark.shield.fill" : "checkmark.shield.fill")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(active ? Color.red : Color.secondary)
            }
        }
        .frame(width: 32, height: 32)
    }
}

struct CountdownBadge: View {
    let seconds: Int
    let total: Int

    private var progress: Double {
        guard total > 0 else { return 0 }
        return max(0, min(1, Double(seconds) / Double(total)))
    }

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: "timer")
                .font(.system(size: 9))
            Text("\(seconds)s")
                .font(.system(size: 10, weight: .semibold, design: .monospaced))
                .contentTransition(.numericText())
        }
        .foregroundStyle(.white)
        .padding(.horizontal, 7)
        .padding(.vertical, 3)
        .background(Color.red.opacity(0.25 + 0.55 * progress), in: Capsule())
        .overlay(
            Capsule()
                .strokeBorder(Color.red.opacity(0.35), lineWidth: 0.5)
        )
        .help("The clipboard clears when the timer reaches zero")
    }
}

struct ClipRow: View {
    let item: ClipItem

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .top) {
                Text(item.displayText)
                    .font(.system(.body, design: .monospaced))
                    .textSelection(.enabled)
                    .lineLimit(2)
                    .truncationMode(.tail)
                Spacer(minLength: 8)
                if item.isSensitive {
                    SensitiveBadge(small: true)
                        .help(SecretDetector.matches(item.text).joined(separator: ", "))
                }
            }
            HStack(spacing: 6) {
                Text(item.timestamp, style: .relative)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                Spacer()
                if !item.fileURLs.isEmpty {
                    Image(systemName: "doc")
                        .font(.caption2)
                        .foregroundStyle(.tertiary)
                    Text("\(item.fileURLs.count) file\(item.fileURLs.count == 1 ? "" : "s")")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 7)
        .background(.background)
        .contentShape(Rectangle())
    }
}

struct ClearedPill: View {
    let item: ClipItem

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: item.isSensitive ? "exclamationmark.triangle.fill" : "doc.fill")
                .font(.system(size: 9))
                .foregroundStyle(.white)
            Text(item.displayText)
                .font(.system(size: 10, design: .monospaced))
                .lineLimit(1)
                .truncationMode(.tail)
                .frame(maxWidth: 150, alignment: .leading)
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(item.isSensitive ? Color.red.opacity(0.75) : Color.secondary.opacity(0.25), in: Capsule())
        .help(item.text)
    }
}

struct SensitiveBadge: View {
    var small: Bool = false

    var body: some View {
        HStack(spacing: 3) {
            Image(systemName: "exclamationmark.triangle.fill")
                .font(.system(size: small ? 9 : 11))
            Text("secret")
                .font(.system(size: small ? 9 : 10, weight: .medium))
        }
        .foregroundStyle(.white)
        .padding(.horizontal, small ? 6 : 8)
        .padding(.vertical, small ? 3 : 4)
        .background(Color.red, in: Capsule())
    }
}

struct SearchField: View {
    @Binding var text: String

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 10))
                .foregroundStyle(.tertiary)
            TextField("Search", text: $text)
                .textFieldStyle(.plain)
                .font(.system(size: 11))
                .frame(width: 96)
            if !text.isEmpty {
                Button {
                    withAnimation(.easeOut(duration: 0.15)) { text = "" }
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 10))
                        .foregroundStyle(.tertiary)
                }
                .buttonStyle(.plain)
                .transition(.opacity)
            }
        }
        .padding(.horizontal, 7)
        .padding(.vertical, 3)
        .background(.quaternary, in: Capsule())
        .animation(.easeOut(duration: 0.15), value: text.isEmpty)
    }
}

struct SettingsView: View {
    @EnvironmentObject var controller: ClipboardController

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Secret protection")
                .font(.headline)
            Text("ClipVault looks for passwords, API keys and tokens. When it finds one, it can clear the clipboard after a delay.")
                .font(.caption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)

            Divider()

            Toggle("Clear the clipboard automatically", isOn: Binding(
                get: { controller.autoClearEnabled },
                set: { controller.autoClearEnabled = $0 }
            ))

            HStack {
                Text("Clear after")
                Spacer()
                TextField("seconds", value: Binding(
                    get: { controller.clearAfterSeconds },
                    set: { controller.clearAfterSeconds = $0 }
                ), format: .number)
                .textFieldStyle(.roundedBorder)
                .frame(width: 60)
                .disabled(!controller.autoClearEnabled)
                Text("seconds")
                    .foregroundStyle(.secondary)
            }

            Toggle("Notify me when a secret is caught", isOn: Binding(
                get: { controller.notifyOnSecret },
                set: { value in
                    controller.notifyOnSecret = value
                    if value { controller.enableNotifications() }
                }
            ))
            Text("Off by default. Turning it on asks macOS for permission once.")
                .font(.caption2)
                .foregroundStyle(.tertiary)

            Divider()

            HStack {
                Text("History stays in memory only. It is gone when ClipVault quits.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                Spacer()
                Button("Clear history") { controller.clearHistory() }
                    .buttonStyle(.link)
                    .font(.caption)
            }

            Spacer()

            HStack {
                Text("ClipVault keeps running after you close this window.")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                Spacer()
                Button("Done") { NSApp.sendAction(#selector(ClipVaultApp.closeSettings), to: nil, from: nil) }
                    .keyboardShortcut(.defaultAction)
            }
        }
        .padding(18)
        .frame(width: 380, height: 300)
    }
}
