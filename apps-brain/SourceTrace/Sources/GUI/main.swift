import AppKit

let app = NSApplication.shared
let delegate = SourceTraceApp()
app.delegate = delegate
_ = NSApplicationMain(CommandLine.argc, CommandLine.unsafeArgv)
