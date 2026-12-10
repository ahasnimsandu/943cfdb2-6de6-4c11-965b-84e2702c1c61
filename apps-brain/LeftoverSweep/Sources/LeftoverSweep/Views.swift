import SwiftUI
import AppKit

struct ContentView: View {
    @EnvironmentObject var store: ScanStore

    var body: some View {
        VStack(spacing: 0) {
            headerBar
            Divider()
            mainSection
            Divider()
            footerBar
        }
        .frame(minWidth: 600, minHeight: 460)
        .background(.background)
    }

    private var headerBar: some View {
        HStack(spacing: 8) {
            Image(systemName: "trash")
                .font(.system(size: 18))
                .foregroundStyle(.orange)
            Text("Leftover Sweep")
                .font(.system(.title2, design: .rounded))
                .fontWeight(.semibold)
            Spacer()
            if let bundleID = store.bundleID {
                Text(bundleID)
                    .font(.system(size: 10, design: .monospaced))
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
            }
            Button("Find orphans") { NSApp.sendAction(#selector(LeftoverSweepApp.scanOrphans), to: nil, from: nil) }
                .buttonStyle(.link)
                .help("Find leftover folders from apps that are no longer installed")
            Button("Uninstall…") { NSApp.sendAction(#selector(LeftoverSweepApp.uninstallApp), to: nil, from: nil) }
                .buttonStyle(.link)
                .help("Pick an app and remove it with its files")
            Button("Scan…") { NSApp.sendAction(#selector(LeftoverSweepApp.scanForApp), to: nil, from: nil) }
                .buttonStyle(.link)
                .keyboardShortcut("s")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    @ViewBuilder
    private var mainSection: some View {
        if store.isScanning {
            scanningView
        } else if store.results.isEmpty {
            emptyView
        } else {
            resultsView
        }
    }

    private var scanningView: some View {
        VStack(spacing: 12) {
            ProgressView().scaleEffect(1.1)
            Text(store.query.isEmpty ? "Scanning…" : "Scanning for “\(store.query)”…")
                .foregroundStyle(.secondary)
            Text("Checking Application Support, Caches, Preferences, Containers, Saved State, Launch Agents and more.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 420)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyView: some View {
        VStack(spacing: 12) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 38))
                .foregroundStyle(.quaternary)
            Text(store.message ?? "No scan yet")
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 440)
            Text("Press ⌘S and type the name of an app you deleted, or let the app look for orphans.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 440)
            HStack(spacing: 10) {
                Button("Uninstall an app…") { NSApp.sendAction(#selector(LeftoverSweepApp.uninstallApp), to: nil, from: nil) }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.small)
                Button("Scan for leftovers") { NSApp.sendAction(#selector(LeftoverSweepApp.scanForApp), to: nil, from: nil) }
                    .buttonStyle(.bordered)
                    .controlSize(.small)
                Button("Find orphans") { NSApp.sendAction(#selector(LeftoverSweepApp.scanOrphans), to: nil, from: nil) }
                    .buttonStyle(.bordered)
                    .controlSize(.small)
            }
            .padding(.top, 2)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(20)
    }

    private var resultsView: some View {
        VStack(alignment: .leading, spacing: 0) {
            resultHeader
            Divider()
            List {
                ForEach(store.results) { item in
                    LeftoverRow(item: item, isSelected: store.selectedIDs.contains(item.id))
                        .contentShape(Rectangle())
                        .onTapGesture { withAnimation(.easeOut(duration: 0.12)) { toggle(item) } }
                        .listRowInsets(EdgeInsets(top: 3, leading: 12, bottom: 3, trailing: 12))
                        .listRowBackground(store.selectedIDs.contains(item.id) ? Color.orange.opacity(0.12) : Color.clear)
                        .transition(.opacity)
                }
            }
            .listStyle(.plain)
            .frame(maxHeight: .infinity)
            .animation(.easeInOut(duration: 0.2), value: store.results.map(\.id))
        }
    }

    private var resultHeader: some View {
        HStack(spacing: 8) {
            Text("\(store.results.count) leftover\(store.results.count == 1 ? "" : "s")")
                .font(.headline)
            Text("·")
                .foregroundStyle(.tertiary)
            Text(ScanStore.format(store.totalSize))
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Spacer()
            if !store.selectedIDs.isEmpty {
                Text("\(store.selectedIDs.count) selected · \(ScanStore.format(store.selectedSize))")
                    .font(.caption)
                    .foregroundStyle(.orange)
                    .padding(.trailing, 4)
            }
            Button("Export…") { NSApp.sendAction(#selector(LeftoverSweepApp.exportReport), to: nil, from: nil) }
                .buttonStyle(.link)
                .font(.caption)
                .help("Save this list as a CSV file")
            Button("Select all") { store.selectAll() }
                .buttonStyle(.link)
                .font(.caption)
            Button("None") { store.deselectAll() }
                .buttonStyle(.link)
                .font(.caption)
                .disabled(store.selectedIDs.isEmpty)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(.quaternary.opacity(0.5))
    }

    private var footerBar: some View {
        HStack(spacing: 8) {
            if let message = store.message {
                Text(message)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
                    .contentTransition(.opacity)
            } else {
                Text("Items go to the Trash, so you can undo.")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
            }
            Spacer()
            Button("Move to Trash") { store.deleteSelected() }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
                .disabled(store.selectedIDs.isEmpty)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(.quaternary)
    }

    private func toggle(_ item: LeftoverItem) {
        if store.selectedIDs.contains(item.id) {
            store.selectedIDs.remove(item.id)
        } else {
            store.selectedIDs.insert(item.id)
        }
    }
}

struct LeftoverRow: View {
    let item: LeftoverItem
    let isSelected: Bool

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: isSelected ? "checkmark.circle.fill" : item.kind.iconName)
                .font(.caption)
                .foregroundStyle(isSelected ? .orange : .secondary)
                .frame(width: 18)
            VStack(alignment: .leading, spacing: 2) {
                Text(item.name)
                    .font(.system(.body, design: .monospaced))
                    .lineLimit(1)
                    .truncationMode(.middle)
                Text(item.shortPath)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
                    .truncationMode(.tail)
            }
            Spacer(minLength: 8)
            if item.needsAdmin {
                Text("admin only")
                    .font(.caption2)
                    .foregroundStyle(.orange)
                    .help("Lives in /Library or /System. Leftover Sweep cannot move it.")
            }
            Text(ScanStore.format(item.size))
                .font(.caption)
                .foregroundStyle(.secondary)
                .monospacedDigit()
        }
        .padding(.vertical, 4)
        .help(item.path.path)
    }
}
