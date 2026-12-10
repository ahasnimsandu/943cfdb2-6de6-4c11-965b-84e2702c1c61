import Foundation

// Command line front end. Built with Origin.swift only.
@main
struct SourceTraceCLI {
    static func main() {
        var jsonMode = false
        var paths: [String] = []

        for argument in CommandLine.arguments.dropFirst() {
            switch argument {
            case "--json": jsonMode = true
            case "--help", "-h":
                printUsage()
                exit(0)
            default:
                paths.append(argument)
            }
        }

        guard !paths.isEmpty else {
            printUsage()
            exit(1)
        }

        var failures = 0

        for path in paths {
            let url = URL(fileURLWithPath: path)
            guard FileManager.default.fileExists(atPath: url.path) else {
                writeError("sourcetrace: file not found: \(path)\n")
                failures += 1
                continue
            }

            let origin = OriginFinder.findOrigin(for: url)

            if jsonMode {
                let date = origin.originDate.map { ISO8601DateFormatter().string(from: $0) } ?? ""
                let originString = origin.originURL?.absoluteString ?? ""
                print("{\"file\":\"\(escape(url.path))\",\"origin\":\"\(escape(originString))\",\"source\":\"\(escape(origin.sourceTitle))\",\"date\":\"\(date)\"}")
                if origin.originURL == nil { failures += 1 }
                continue
            }

            if let originURL = origin.originURL {
                print(originURL.absoluteString)
                if let date = origin.originDate {
                    let formatter = ISO8601DateFormatter()
                    formatter.formatOptions = [.withFullDate, .withTime, .withColonSeparatorInTime, .withDashSeparatorInDate]
                    writeError("# downloaded: \(formatter.string(from: date))\n")
                }
                writeError("# source: \(origin.sourceTitle)\n")
            } else {
                writeError("sourcetrace: no origin for \(url.lastPathComponent) (\(origin.sourceTitle))\n")
                failures += 1
            }
        }

        exit(failures == 0 ? 0 : 1)
    }

    static func printUsage() {
        print("""
        Usage: sourcetrace [--json] <file> [<file> ...]

        Prints the URL a file was downloaded from, using the macOS quarantine
        record and the download-origin attribute.

        Options:
          --json    Print one JSON object per file.
          --help    Show this help.

        Exit status: 0 if an origin was found for every file, 1 otherwise.
        """)
    }

    static func writeError(_ text: String) {
        FileHandle.standardError.write(Data(text.utf8))
    }

    static func escape(_ string: String) -> String {
        var out = ""
        for scalar in string.unicodeScalars {
            switch scalar {
            case "\"": out += "\\\""
            case "\\": out += "\\\\"
            case "\n": out += "\\n"
            case "\t": out += "\\t"
            default: out.unicodeScalars.append(scalar)
            }
        }
        return out
    }
}
