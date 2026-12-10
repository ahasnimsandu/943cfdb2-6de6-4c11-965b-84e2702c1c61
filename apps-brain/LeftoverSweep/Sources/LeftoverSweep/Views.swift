import SwiftUI
import AppKit

struct ContentView: View {
    @EnvironmentObject var store: ScanStore

    var body: some View {
        VStack(spacing: 0) {
            headerBar
            Divider()
            scanSection
            Divider()
            footerBar
        }
        .frame(minWidth: 580, minHeight: 460)
        .background(.background)
    }

    private var headerBar: some View {
        HStack {
            Image(systemName: "trash.fill")
                .font(.system(size: 20))
                .foregroundStyle(.orange)
            Text("Leftover Sweep")
                .font(.system(.title2, design: .rounded))
                .fontWeight(.semibold)
            Spacer()
            Button("Scan…") { NSApp.sendAction(#selector(LeftoverSweepApp.scanForApp), to: nil, from: nil) }
                .buttonStyle(.link)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    private var scanSection: some View {
        VStack(spacing: 0) {
            if store.isScanning {
                scanningView
            } else if store.error != nil && store.results.isEmpty {
                emptyView
            } else if store.results.isEmpty {
                emptyView
            } else {
                resultsView
            }
        }
        .frame(maxHeight: .infinity)
    }

    private var scanningView: some View {
        VStack(spacing: 12) {
            ProgressView()
                .scaleEffect(1.2)
            Text("Scanning for \"\(store.query)\"…")
                .foregroundStyle(.secondary)
            Text("Checking Application Support, Caches, Preferences, Containers, and more.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyView: some View {
        VStack(spacing: 12) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 40))
                .foregroundStyle(.quaternary)
            Text("No scan yet")
                .foregroundStyle(.secondary)
            Text("Enter an app name above to scan for leftover files after uninstallation.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 20)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var resultsView: some View {
        VStack(alignment: .leading, spacing: 0) {
            resultHeader
            Divider()
            listView
        }
    }

    private var resultHeader: some View {
        HStack {
            Text("\(store.results.count) leftover\(store.results.count == 1 ? "" : "s") found")
                .font(.headline)
            Spacer()
            Text(formatSize(store.totalSize))
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    private var listView: some View {
        List {
            ForEach(store.results) { item in
                LeftoverRow(item: item, isSelected: store.selectedIDs.contains(item.id))
                    .contentShape(Rectangle())
                    .onTapGesture {
                        if store.selectedIDs.contains(item.id) {
                            store.selectedIDs.remove(item.id)
                        } else {
                            store.selectedIDs.insert(item.id)
                        }
                    }
                    .listRowInsets(EdgeInsets(top: 4, leading: 12, bottom: 4, trailing: 12))
                    .listRowBackground(store.selectedIDs.contains(item.id) ? Color.orange.opacity(0.1) : .clear)
            }
        }
        .listStyle(.plain)
        .frame(maxHeight: .infinity)
    }

    private func formatSize(_ bytes: Int64) -> String {
        let formatter = ByteCountFormatter()
        formatter.countStyle = .file
        return formatter.string(fromByteCount: bytes)
    }

    private var footerBar: some View {
        HStack {
            Text("ready")
                .font(.caption)
                .foregroundStyle(.tertiary)
            Spacer()
            if !store.results.isEmpty {
                Button("Delete Selected") { NSApp.sendAction(#selector(ScanStore.shared.deleteSelected), to: nil, from: nil) }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.small)
                    .disabled(store.selectedIDs.isEmpty)
                    .keyboardShortcut(.delete, modifiers: [])
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(.quaternary)
    }
}

struct LeftoverRow: View {
    let item: LeftoverItem
    let isSelected: Bool

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: item.kind.iconName)
                .font(.caption)
                .foregroundStyle(.secondary)
                .frame(width: 18)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.name)
                    .font(.system(.body, design: .monospaced))
                    .lineLimit(1)
                Text(item.shortPath)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
                    .truncationMode(.tail)
            }
            Spacer()
            if item.isContainer {
                Text("folder")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            } else {
                Text(formatSize(item.size))
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 4)
    }

    private func formatSize(_ bytes: Int64) -> String {
        let formatter = ByteCountFormatter()
        formatter.countStyle = .file
        return formatter.string(fromByteCount: bytes)
    }
}
