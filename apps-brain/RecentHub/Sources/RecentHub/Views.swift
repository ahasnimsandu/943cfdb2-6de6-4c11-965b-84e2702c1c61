import SwiftUI
import AppKit
import UniformTypeIdentifiers

final class HubViewState: ObservableObject {
    static let shared = HubViewState()
    @Published var search: String = ""
    private init() {}
}

struct ContentView: View {
    @EnvironmentObject var store: RecentFileStore
    @ObservedObject private var state = HubViewState.shared

    private var visibleFiles: [RecentFile] {
        store.filtered(by: state.search)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            headerBar
            Divider()
            if store.isLoading && store.files.isEmpty {
                loadingView
            } else if store.files.isEmpty {
                emptyView
            } else if visibleFiles.isEmpty {
                noResults
            } else {
                listView
            }
            Divider()
            footerBar
        }
        .frame(width: 340, height: 440)
        .onDrop(of: [UTType.fileURL], isTargeted: nil) { providers in
            for provider in providers {
                provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { item, _ in
                    var url: URL?
                    if let data = item as? Data {
                        url = URL(dataRepresentation: data, relativeTo: nil)
                    } else if let nsurl = item as? URL {
                        url = nsurl
                    } else if let string = item as? String {
                        url = URL(string: string)
                    }
                    guard let dropped = url, dropped.isFileURL else { return }
                    DispatchQueue.main.async { store.noteOpened(dropped) }
                }
            }
            return true
        }
    }

    private var headerBar: some View {
        HStack(spacing: 6) {
            Image(systemName: "clock.arrow.circlepath")
                .foregroundStyle(.blue)
            Text("Recent Files")
                .font(.headline)
            Spacer()
            Button("Open…") { openPanel() }
                .buttonStyle(.link)
                .font(.caption)
            Button("Refresh") { store.refresh() }
                .buttonStyle(.link)
                .font(.caption)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(.quaternary)
    }

    private var loadingView: some View {
        VStack(spacing: 8) {
            ProgressView().scaleEffect(0.8)
            Text("Loading…")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyView: some View {
        VStack(spacing: 10) {
            Image(systemName: "doc.badge.clock")
                .font(.system(size: 32))
                .foregroundStyle(.quaternary)
            Text("No recent files")
                .foregroundStyle(.secondary)
            Text("Open a file with Recent Hub,\nor drop one here.")
                .font(.caption)
                .multilineTextAlignment(.center)
                .foregroundStyle(.tertiary)
            Button("Open a file…") { openPanel() }
                .buttonStyle(.bordered)
                .controlSize(.small)
                .padding(.top, 4)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var listView: some View {
        VStack(spacing: 0) {
            HStack(spacing: 4) {
                Image(systemName: "magnifyingglass")
                    .font(.system(size: 10))
                    .foregroundStyle(.tertiary)
                TextField("Search files", text: $state.search)
                    .textFieldStyle(.plain)
                    .font(.system(size: 11))
                if !state.search.isEmpty {
                    Button { state.search = "" } label: {
                        Image(systemName: "xmark.circle.fill")
                            .font(.system(size: 10))
                            .foregroundStyle(.tertiary)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(.quaternary, in: Capsule())
            .padding(.horizontal, 10)
            .padding(.top, 8)
            .padding(.bottom, 4)

            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(visibleFiles) { file in
                        RecentFileRow(file: file)
                            .transition(.asymmetric(
                                insertion: .move(edge: .top).combined(with: .opacity),
                                removal: .opacity
                            ))
                        Divider().opacity(0.5)
                    }
                }
                .padding(8)
                .animation(.spring(response: 0.34, dampingFraction: 0.86), value: visibleFiles.map(\.id))
            }
        }
        .background(.background)
    }

    private var noResults: some View {
        VStack(spacing: 8) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 26))
                .foregroundStyle(.quaternary)
            Text("No match for \u{201C}\(state.search)\u{201D}")
                .font(.caption)
                .foregroundStyle(.secondary)
            Button("Clear search") { state.search = "" }
                .buttonStyle(.link)
                .font(.caption)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var footerBar: some View {
        HStack(spacing: 6) {
            Circle().fill(.blue).frame(width: 5, height: 5)
            Text("opened")
                .font(.system(size: 9))
                .foregroundStyle(.tertiary)
            Circle().fill(.teal).frame(width: 5, height: 5)
            Text("system")
                .font(.system(size: 9))
                .foregroundStyle(.tertiary)
            Circle().fill(.secondary).frame(width: 5, height: 5)
            Text("last used")
                .font(.system(size: 9))
                .foregroundStyle(.tertiary)
            Spacer()
            Text(store.note)
                .font(.system(size: 9))
                .foregroundStyle(.tertiary)
            if !store.files.isEmpty {
                Button("Reset") { store.clearHistory() }
                    .buttonStyle(.link)
                    .font(.system(size: 9))
                    .help("Forget logged opens")
            }
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(.quaternary)
    }

    private func openPanel() {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = true
        panel.canChooseDirectories = false
        panel.canChooseFiles = true
        panel.message = "Files you open here are added to your recent list."
        guard panel.runModal() == .OK else { return }
        for url in panel.urls {
            store.noteOpened(url)
            NSWorkspace.shared.open(url)
        }
        NSApp.sendAction(#selector(RecentHubApp.closePopover), to: nil, from: nil)
    }
}

struct RecentFileRow: View {
    let file: RecentFile
    @EnvironmentObject var store: RecentFileStore

    private var dotColor: Color {
        switch file.source {
        case .opened: return .blue
        case .systemList: return .teal
        case .lastUsed: return .secondary
        }
    }

    var body: some View {
        HStack(spacing: 7) {
            if store.isPinned(file.url) {
                Image(systemName: "pin.fill")
                    .font(.system(size: 8))
                    .foregroundStyle(.orange)
                    .frame(width: 8)
            }
            if let icon = file.icon {
                Image(nsImage: icon)
                    .resizable()
                    .scaledToFit()
                    .frame(width: 18, height: 18)
            } else {
                Image(systemName: "doc")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .frame(width: 18, height: 18)
            }
            VStack(alignment: .leading, spacing: 1) {
                Text(file.name)
                    .font(.system(.caption, design: .rounded))
                    .lineLimit(1)
                    .truncationMode(.middle)
                HStack(spacing: 3) {
                    Circle()
                        .fill(dotColor)
                        .frame(width: 4, height: 4)
                    if let date = file.date {
                        Text(ShortDateFormatter.format(date))
                            .font(.system(size: 9))
                            .foregroundStyle(.tertiary)
                    }
                    Text(file.source.shortLabel)
                        .font(.system(size: 9))
                        .foregroundStyle(.quaternary)
                        .lineLimit(1)
                }
            }
            Spacer(minLength: 0)
            Button {
                store.togglePin(file.url)
            } label: {
                Image(systemName: store.isPinned(file.url) ? "pin.slash" : "pin")
                    .font(.system(size: 9))
                    .foregroundStyle(store.isPinned(file.url) ? Color.orange : Color.secondary)
            }
            .buttonStyle(.plain)
            .help(store.isPinned(file.url) ? "Unpin" : "Pin to the top")
            Button {
                QuickLook.shared.show(file.url)
            } label: {
                Image(systemName: "eye")
                    .font(.system(size: 10))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)
            .help("Quick Look")
            Button {
                store.reveal(file.url)
            } label: {
                Image(systemName: "folder")
                    .font(.system(size: 10))
                    .foregroundStyle(.secondary)
            }
            .buttonStyle(.plain)
            .help("Show in Finder")
            Button {
                store.forget(file.url)
            } label: {
                Image(systemName: "xmark.circle")
                    .font(.system(size: 10))
                    .foregroundStyle(.tertiary)
            }
            .buttonStyle(.plain)
            .help("Forget this file")
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
        .onTapGesture {
            store.noteOpened(file.url)
            NSWorkspace.shared.open(file.url)
            NSApp.sendAction(#selector(RecentHubApp.closePopover), to: nil, from: nil)
        }
        .help(file.url.path)
    }
}

private struct ShortDateFormatter {
    static func format(_ date: Date) -> String {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .abbreviated
        return formatter.localizedString(for: date, relativeTo: Date())
    }
}
