import SwiftUI
import AppKit
import UniformTypeIdentifiers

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
        .frame(minWidth: 540, minHeight: 400)
        .background(.background)
        .onDrop(of: [UTType.fileURL], isTargeted: nil) { providers in
            for provider in providers {
                provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { item, _ in
                    var url: URL?
                    if let data = item as? Data {
                        url = URL(dataRepresentation: data, relativeTo: nil)
                    } else if let direct = item as? URL {
                        url = direct
                    } else if let string = item as? String {
                        url = URL(string: string)
                    }
                    guard let dropped = url, dropped.isFileURL else { return }
                    DispatchQueue.main.async { store.trace(dropped) }
                }
            }
            return true
        }
    }

    private var headerBar: some View {
        HStack(spacing: 8) {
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
                .disabled(store.currentOrigin == nil)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.quaternary)
    }

    @ViewBuilder
    private var bodySection: some View {
        if store.isLoading {
            loadingView
        } else if let origin = store.currentOrigin {
            resultView(origin)
        } else {
            emptyView
        }
    }

    private var loadingView: some View {
        VStack(spacing: 12) {
            ProgressView().scaleEffect(1.2)
            Text("Tracing origin…")
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func resultView(_ origin: FileOrigin) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            resultHeader(origin)
            Divider()
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    originBlock(origin)
                    if !store.history.isEmpty {
                        Divider()
                        historySection
                    }
                }
                .padding(16)
            }
        }
    }

    private func resultHeader(_ origin: FileOrigin) -> some View {
        HStack(spacing: 8) {
            Image(nsImage: NSWorkspace.shared.icon(forFile: origin.fileURL.path))
                .resizable()
                .scaledToFit()
                .frame(width: 20, height: 20)
            VStack(alignment: .leading, spacing: 1) {
                Text(origin.fileName)
                    .font(.system(.headline, design: .rounded))
                    .lineLimit(1)
                    .truncationMode(.middle)
                Text(origin.fileURL.deletingLastPathComponent().path)
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
                    .truncationMode(.head)
            }
            Spacer()
            Image(systemName: origin.source.iconName)
                .foregroundStyle(origin.originURL != nil ? .green : .orange)
            Text(origin.sourceTitle)
                .font(.caption)
                .foregroundStyle(.secondary)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
    }

    private func originBlock(_ origin: FileOrigin) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Origin URL")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Spacer()
                if origin.originURL != nil {
                    Button("Copy") { NSApp.sendAction(#selector(SourceTraceApp.copyURL), to: nil, from: nil) }
                        .buttonStyle(.link)
                        .font(.caption)
                    Button("Open in Browser") { NSApp.sendAction(#selector(SourceTraceApp.openURL), to: nil, from: nil) }
                        .buttonStyle(.link)
                        .font(.caption)
                }
                Button("Copy details") { NSApp.sendAction(#selector(SourceTraceApp.copyDetails), to: nil, from: nil) }
                    .buttonStyle(.link)
                    .font(.caption)
                Button("Reveal in Finder") { NSApp.sendAction(#selector(SourceTraceApp.revealFile), to: nil, from: nil) }
                    .buttonStyle(.link)
                    .font(.caption)
            }

            if let url = origin.originURL {
                Text(url.absoluteString)
                    .font(.system(.body, design: .monospaced))
                    .textSelection(.enabled)
                    .lineLimit(4)
                    .truncationMode(.middle)
                    .padding(8)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.quaternary, in: RoundedRectangle(cornerRadius: 6))
            } else {
                Text(origin.quarantinedWithoutURL
                     ? "This file was downloaded (it has a quarantine attribute), but the source URL was not saved."
                     : "No origin found. The file may have been created on this Mac, or the download record was removed.")
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }

            if let date = origin.originDate {
                HStack(spacing: 6) {
                    Text("Downloaded")
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                    Text(date.formatted(date: .abbreviated, time: .shortened))
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Text("(\(RelativeDate.text(for: date)))")
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                }
            }

            Divider()

            HStack(spacing: 6) {
                Text("Size")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                    .frame(width: 64, alignment: .leading)
                Text(origin.sizeText)
                    .font(.system(.caption, design: .monospaced))
                    .foregroundStyle(.secondary)
                    .textSelection(.enabled)
            }

            HStack(alignment: .top, spacing: 6) {
                Text("SHA-256")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                    .frame(width: 64, alignment: .leading)
                if let hash = origin.sha256 {
                    Text(hash)
                        .font(.system(size: 10, design: .monospaced))
                        .foregroundStyle(.secondary)
                        .textSelection(.enabled)
                        .lineLimit(3)
                        .truncationMode(.middle)
                } else {
                    Text("not computed (folder or file larger than 512 MB)")
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                }
            }

            HStack(alignment: .top, spacing: 6) {
                Text("Signature")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                    .frame(width: 64, alignment: .leading)
                Text(origin.trust.signatureText)
                    .font(.system(size: 10, design: .monospaced))
                    .foregroundStyle(origin.trust.isSigned ? Color.secondary : Color.orange)
                    .textSelection(.enabled)
                    .lineLimit(2)
            }

            HStack(alignment: .top, spacing: 6) {
                Text("Gatekeeper")
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                    .frame(width: 64, alignment: .leading)
                HStack(spacing: 4) {
                    Circle()
                        .fill(verdictColor(origin.trust.verdict))
                        .frame(width: 6, height: 6)
                    Text(origin.trust.verdictText)
                        .font(.system(size: 10))
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private var historySection: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("Recent traces")
                .font(.caption)
                .foregroundStyle(.tertiary)
            ForEach(store.history) { origin in
                HistoryRow(origin: origin)
                Divider()
            }
        }
    }

    private var emptyView: some View {
        VStack(spacing: 12) {
            Image(systemName: "doc.badge.questionmark")
                .font(.system(size: 40))
                .foregroundStyle(.quaternary)
            Text("Drop a file here, or press ⌘O")
                .foregroundStyle(.secondary)
            Text("SourceTrace reads the quarantine record that macOS writes when you download a file, and shows the URL it came from.")
                .font(.caption)
                .foregroundStyle(.tertiary)
                .multilineTextAlignment(.center)
                .frame(maxWidth: 420)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var footerBar: some View {
        HStack(spacing: 6) {
            Text(store.currentOrigin?.fileURL.path ?? "no file selected")
                .font(.caption2)
                .foregroundStyle(.tertiary)
                .lineLimit(1)
                .truncationMode(.head)
            Spacer()
            if let origin = store.currentOrigin {
                Text(origin.originURL != nil ? "origin found" : "origin unknown")
                    .font(.caption)
                    .foregroundStyle(origin.originURL != nil ? .green : .orange)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 7)
        .background(.quaternary)
    }
}

struct HistoryRow: View {
    let origin: FileOrigin
    @EnvironmentObject var store: OriginStore

    var body: some View {
        HStack(spacing: 8) {
            Image(nsImage: NSWorkspace.shared.icon(forFile: origin.fileURL.path))
                .resizable()
                .scaledToFit()
                .frame(width: 16, height: 16)
            VStack(alignment: .leading, spacing: 1) {
                Text(origin.fileName)
                    .font(.caption)
                    .fontWeight(.medium)
                    .lineLimit(1)
                Text(origin.originURL?.host ?? "origin unknown")
                    .font(.caption2)
                    .foregroundStyle(.tertiary)
                    .lineLimit(1)
            }
            Spacer()
            Image(systemName: origin.source.iconName)
                .font(.caption2)
                .foregroundStyle(origin.originURL != nil ? .green : .orange)
        }
        .padding(.vertical, 3)
        .contentShape(Rectangle())
        .onTapGesture {
            store.trace(origin.fileURL)
        }
    }
}

private func verdictColor(_ verdict: FileTrust.Verdict) -> Color {
    switch verdict {
    case .accepted: return .green
    case .rejected: return .red
    case .unchecked: return .secondary
    case .unknown: return .orange
    }
}

private enum RelativeDate {
    static func text(for date: Date) -> String {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .short
        return formatter.localizedString(for: date, relativeTo: Date())
    }
}
