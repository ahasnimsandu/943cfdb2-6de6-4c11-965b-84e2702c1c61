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
            $0.text.lowercased().contains(query) || $0.fileURLs.contains { $0.lastPathComponent.lowercased().contains(query) }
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
        .frame(minWidth: 480, minHeight: 360)
        .background(.background)
    }

    private var headerBar: some View {
        HStack(spacing: 8) {
            Text("ClipVault")
                .font(.system(.title2, design: .rounded))
                .fontWeight(.semibold)
            Spacer()
            SearchField(text: $state.search)
            if controller.isSensitive {
                SensitiveBadge()
            }
            Button("Settings") { NSApp.sendAction(#selector(ClipVaultApp.showSettings), to: nil, from: nil) }
                .buttonStyle(.link)
                .help("Settings (⌘,)")
            Button("Clear") { controller.clearClipboard() }
                .buttonStyle(.link)
                .help("Clear the clipboard now")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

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
                    Divider()
                }
            }
            .padding(12)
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

    private var clearedSection: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 8) {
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
        .background(.quaternary.opacity(0.4))
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "doc.on.clipboard")
                .font(.system(size: 40))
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

    private var footerBar: some View {
        HStack(spacing: 8) {
            Text("\(controller.recentItems.count) item\(controller.recentItems.count == 1 ? "" : "s")")
                .font(.caption)
                .foregroundStyle(.tertiary)
            Spacer()
            if !controller.recentItems.isEmpty {
                Button("Clear history") { controller.clearHistory() }
                    .buttonStyle(.link)
                    .font(.caption)
                    .help("Remove every saved clipboard item")
            }
            if controller.autoClearEnabled {
                Image(systemName: "clock.badge.checkmark")
                    .font(.caption2)
                    .foregroundStyle(.green)
                Text("clears secrets after \(controller.clearAfterSeconds)s")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            } else {
                Text("auto-clear off")
                    .font(.caption)
                    .foregroundStyle(.orange)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(.quaternary)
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
        .padding(8)
        .background(.background)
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
                .frame(width: 110)
            if !text.isEmpty {
                Button {
                    text = ""
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .font(.system(size: 10))
                        .foregroundStyle(.tertiary)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 6)
        .padding(.vertical, 3)
        .background(.quaternary, in: Capsule())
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

struct SettingsView: View {
    @EnvironmentObject var controller: ClipboardController

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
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
                TextField(
                    "seconds",
                    value: Binding(
                        get: { controller.clearAfterSeconds },
                        set: { controller.clearAfterSeconds = $0 }
                    ),
                    format: .number
                )
                .textFieldStyle(.roundedBorder)
                .frame(width: 64)
                .disabled(!controller.autoClearEnabled)
                Text("seconds")
                    .foregroundStyle(.secondary)
            }
            Text("Settings save as you change them.")
                .font(.caption2)
                .foregroundStyle(.tertiary)
            Spacer()
            HStack {
                Spacer()
                Button("Done") { NSApp.sendAction(#selector(ClipVaultApp.closeSettings), to: nil, from: nil) }
                    .keyboardShortcut(.defaultAction)
            }
        }
        .padding(20)
        .frame(width: 360, height: 260)
    }
}
