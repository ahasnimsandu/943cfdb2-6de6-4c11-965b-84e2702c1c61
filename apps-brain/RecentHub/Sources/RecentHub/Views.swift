import SwiftUI
import AppKit

struct ContentView: View {
    @EnvironmentObject var store: RecentFileStore

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            headerBar
            Divider()
            if store.isLoading {
                loadingView
            } else if store.files.isEmpty {
                emptyView
            } else {
                listView
            }
        }
        .frame(width: 300, height: 400)
    }

    private var headerBar: some View {
        HStack {
            Image(systemName: "clock.arrow.circlepath")
                .foregroundStyle(.blue)
            Text("Recent Files")
                .font(.headline)
            Spacer()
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
            ProgressView()
                .scaleEffect(0.8)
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
            Text("Open files to see them here.")
                .font(.caption)
                .foregroundStyle(.tertiary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var listView: some View {
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(store.files) { file in
                    RecentFileRow(file: file)
                    Divider()
                }
            }
            .padding(8)
        }
        .background(.background)
    }
}

struct RecentFileRow: View {
    let file: RecentFile

    var body: some View {
        HStack(spacing: 6) {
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
                    .truncationMode(.tail)
                if let date = file.date {
                    Text(ShortDateFormatter.format(date))
                        .font(.system(size: 9))
                        .foregroundStyle(.tertiary)
                }
            }
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
        .onTapGesture {
            NSWorkspace.shared.open(file.url)
            NSApp.sendAction(#selector(RecentHubApp.closePopover), to: nil, from: nil)
        }
    }
}

private struct ShortDateFormatter {
    static func format(_ date: Date) -> String {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .abbreviated
        return formatter.localizedString(for: date, relativeTo: Date())
    }
}
