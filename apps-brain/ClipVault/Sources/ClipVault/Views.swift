import SwiftUI
import AppKit

struct ContentView: View {
    @EnvironmentObject var controller: ClipboardController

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
        HStack {
            Text("ClipVault")
                .font(.system(.title2, design: .rounded))
                .fontWeight(.semibold)
            Spacer()
            if controller.isSensitive {
                SensitiveBadge()
            }
            Button("Settings") { NSApp.sendAction(#selector(ClipVaultApp.showSettings), to: nil, from: nil) }
                .buttonStyle(.link)
                .help("Settings")
            Button("Clear") { controller.clearClipboard() }
                .buttonStyle(.link)
                .help("Clear clipboard")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    private var listSection: some View {
        VStack(spacing: 0) {
            if controller.recentItems.isEmpty {
                emptyState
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
                ForEach(controller.recentItems) { item in
                    ClipRow(item: item)
                    Divider()
                }
            }
            .padding(12)
        }
        .background(.background)
    }

    private var clearedSection: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Recently cleared")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Spacer()
                Text("\(controller.clearedItems.count)")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Button("Restore last") { controller.restoreLastCleared() }
                    .buttonStyle(.link)
                    .font(.caption)
            }
            Divider()
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(controller.clearedItems) { item in
                        ClearedPill(item: item)
                    }
                }
            }
        }
        .background(.tertiary.opacity(0.1))
    }

    private var emptyState: some View {
        VStack(spacing: 10) {
            Image(systemName: "doc.on.doc")
                .font(.system(size: 40))
                .foregroundStyle(.quaternary)
            Text("Clipboard is empty")
                .foregroundStyle(.tertiary)
            if !controller.clearedItems.isEmpty {
                Text("\(controller.clearedItems.count) item\(controller.clearedItems.count == 1 ? "" : "s") cleared recently")
                    .font(.caption)
                    .foregroundStyle(.secondary)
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
        HStack {
            Text("Recent")
                .font(.caption)
                .foregroundStyle(.tertiary)
            Spacer()
            Text("\(controller.recentItems.count) item\(controller.recentItems.count == 1 ? "" : "s")")
                .font(.caption)
                .foregroundStyle(.tertiary)
            if controller.autoClearEnabled {
                Text("Auto-clear on")
                    .font(.caption)
                    .foregroundStyle(.green)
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
            HStack {
                Text(item.displayText)
                    .font(.system(.body, design: .monospaced))
                    .textSelection(.enabled)
                    .lineLimit(2)
                    .truncationMode(.tail)
                Spacer()
                SensitiveBadge(shown: item.isSensitive, small: true)
            }
            HStack {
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
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(item.isSensitive ? .red.opacity(0.15) : .secondary.opacity(0.1), in: Capsule())
    }
}

struct SensitiveBadge: View {
    var shown: Bool = true
    var small: Bool = false

    var body: some View {
        HStack(spacing: 3) {
            Image(systemName: "exclamationmark.triangle.fill")
                .font(.system(size: small ? 9 : 11))
            Text("sensitive")
                .font(.system(size: small ? 9 : 10, weight: .medium))
        }
        .foregroundStyle(.white)
        .padding(.horizontal, small ? 6 : 8)
        .padding(.vertical, small ? 3 : 4)
        .background(.red, in: Capsule())
    }
}

struct SettingsView: View {
    @EnvironmentObject var controller: ClipboardController

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Auto-clear clipboard")
                .font(.headline)
            Divider()
            Toggle("Auto-clear enabled", isOn: Binding(
                get: { controller.autoClearEnabled },
                set: { controller.autoClearEnabled = $0 }
            ))
            if controller.autoClearEnabled {
                HStack {
                    Text("Clear after")
                    Spacer()
                    TextField(
                        "sec",
                        value: Binding(
                            get: { controller.clearAfterSeconds },
                            set: { controller.clearAfterSeconds = $0 }
                        ),
                        format: .number
                    )
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 60)
                    Text("seconds")
                        .foregroundStyle(.tertiary)
                }
                .padding(.top, 4)
            }
            Spacer()
            HStack {
                Button("Cancel") { NSApp.stopModal() }
                    .keyboardShortcut(.escape)
                Spacer()
                Button("Done") {
                    UserDefaults.standard.set(controller.autoClearEnabled, forKey: "autoClearEnabled")
                    UserDefaults.standard.set(controller.clearAfterSeconds, forKey: "clearAfterSeconds")
                    NSApp.stopModal()
                }
                .keyboardShortcut(.return, modifiers: [])
            }
            .padding(.top, 8)
        }
        .padding(20)
        .frame(width: 340)
    }
}
