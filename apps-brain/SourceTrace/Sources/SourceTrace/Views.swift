import SwiftUI
import AppKit

struct ContentView: View {
    @EnvironmentObject var store: OriginStore

    var body: some View {
        VStack(spacing: 0) {
            headerBar
            Divider()
            bodySection
            Divider()
            footerBar
        }
        .frame(minWidth: 520, minHeight: 380)
        .background(.background)
    }

    private var headerBar: some View {
        HStack {
            Image(systemName: "arrow.up.right.circle")
                .font(.system(size: 20))
                .foregroundStyle(.blue)
            Text("SourceTrace")
                .font(.system(.title2, design: .rounded))
                .fontWeight(.semibold)
            Spacer()
            Button("Open File…") { NSApp.sendAction(#selector(SourceTraceApp.openFile), to: nil, from: nil) }
                .buttonStyle(.link)
            Button("Clear") { store.clear() }
                .buttonStyle(.link)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    private var bodySection: some View {
        VStack(spacing: 0) {
            if store.isLoading {
                loadingView
            } else if store.error != nil {
                errorView
            } else if store.currentOrigin != nil {
                resultView
            } else {
                emptyView
            }
        }
        .frame(maxHeight: .infinity)
    }

    private var loadingView: some View {
        VStack(spacing: 12) {
            ProgressView()
                .scaleEffect(1.2)
            Text("Tracing origin…")
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var errorView: some View {
        VStack(spacing: 12) {
            Image(systemName: "exclamationmark.triangle")
                .font(.system(size: 36))
                .foregroundStyle(.orange)
            Text(store.error!)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
            Button("Try Again") { store.clear() }
                .buttonStyle(.link)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding()
    }

    private var resultView: some View {
        VStack(alignment: .leading, spacing: 16) {
            resultHeader
            Divider()
            originRow
            if let url = store.currentOrigin?.originURL {
                Divider()
                actionsRow(url: url)
            }
            if !store.history.isEmpty {
                Divider()
                historySection
            }
        }
        .padding(16)
    }

    private var resultHeader: some View {
        HStack {
            Text(store.currentOrigin?.fileName ?? "file")
                .font(.system(.headline, design: .monospaced))
                .lineLimit(1)
            Spacer()
            Image(systemName: sourceIconName(store.currentOrigin?.source ?? ""))
                .foregroundStyle(.secondary)
            Text(sourceDisplayName(store.currentOrigin?.source ?? ""))
                .font(.caption)
                .foregroundStyle(.secondary)
        }
    }

    private var originRow: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Origin URL")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Spacer()
                if store.currentOrigin?.originURL != nil {
                    Button("Copy") { NSApp.sendAction(#selector(SourceTraceApp.copyURL), to: nil, from: nil) }
                        .buttonStyle(.link)
                }
                Button("Open") { NSApp.sendAction(#selector(SourceTraceApp.openURL), to: nil, from: nil) }
                    .buttonStyle(.link)
            }
            if let url = store.currentOrigin?.originURL {
                Text(url.absoluteString)
                    .font(.system(.body, design: .monospaced))
                    .textSelection(.enabled)
                    .lineLimit(3)
                    .truncationMode(.tail)
                    .padding(.trailing, 4)
                    .background(.quaternary)
                    .cornerRadius(4)
            } else {
                Text("Original source not found")
                    .font(.body)
                    .foregroundStyle(.tertiary)
                    .italic()
            }
            if let date = store.currentOrigin?.originDate {
                HStack {
                    Text("Downloaded")
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                    Text(date, style: .relative)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    @ViewBuilder
    private func actionsRow(url: URL) -> some View {
        HStack(spacing: 8) {
            Button("Copy URL") { NSApp.sendAction(#selector(SourceTraceApp.copyURL), to: nil, from: nil) }
                .buttonStyle(.borderedProminent)
                .controlSize(.small)
            Button("Open in Browser") { NSApp.sendAction(#selector(SourceTraceApp.openURL), to: nil, from: nil) }
                .buttonStyle(.bordered)
                .controlSize(.small)
        }
    }

    private var historySection: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Recent traces")
                .font(.caption)
                .foregroundStyle(.tertiary)
            ForEach(store.history) { origin in
                HistoryRow(origin: origin)
            }
        }
    }

    private var emptyView: some View {
        VStack(spacing: 12) {
            Image(systemName: "doc.badge.questionmark")
                .font(.system(size: 40))
                .foregroundStyle(.quaternary)
            Text("Drop a file or click Open")
                .foregroundStyle(.secondary)
            Text("SourceTrace finds where a file came from — the original download URL, browser history, and quarantine data.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 20)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var footerBar: some View {
        HStack {
            Text("ready")
                .font(.caption)
                .foregroundStyle(.tertiary)
            Spacer()
            if store.currentOrigin != nil {
                Text("found via \(sourceDisplayName(store.currentOrigin?.source ?? ""))")
                    .font(.caption)
                    .foregroundStyle(store.currentOrigin?.originURL != nil ? .green : .orange)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .background(.quaternary)
    }
}

struct HistoryRow: View {
    let origin: FileOrigin

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: sourceIconName(origin.source))
                .font(.caption)
                .foregroundStyle(origin.originURL != nil ? .green : .orange)
                .frame(width: 16)
            VStack(alignment: .leading, spacing: 2) {
                Text(origin.fileName ?? "file")
                    .font(.caption)
                    .fontWeight(.medium)
                    .lineLimit(1)
                Text(origin.originURL?.absoluteString ?? "unknown")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
                    .truncationMode(.tail)
            }
            Spacer()
            if let d = origin.originDate {
                Text(ShortRelativeDateFormatter.format(d))
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
            }
        }
        .padding(.vertical, 4)
    }
}

private struct ShortRelativeDateFormatter {
    static func format(_ date: Date) -> String {
        let interval = Date().timeIntervalSince(date)
        if interval < 60 { return "now" }
        if interval < 3600 { return "\(Int(interval / 60))m ago" }
        if interval < 86400 { return "\(Int(interval / 3600))h ago" }
        if interval < 604800 { return "\(Int(interval / 86400))d ago" }
        let formatter = DateFormatter()
        formatter.dateStyle = .short
        return formatter.string(from: date)
    }
}

private func sourceIconName(_ source: String) -> String {
    switch source {
    case "quarantine": return "shield.fill"
    case "download attribute": return "arrow.down.circle"
    case "not found": return "questionmark.circle"
    default: return "questionmark.folder"
    }
}

private func sourceDisplayName(_ source: String) -> String {
    switch source {
    case "quarantine": return "Quarantine attribute"
    case "download attribute": return "Download attribute"
    case "not found": return "Not found"
    default: return source
    }
}
