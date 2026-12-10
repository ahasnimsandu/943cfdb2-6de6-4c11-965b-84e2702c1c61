import AppKit

let app = NSApplication.shared
let delegate = RecentHubApp()
app.delegate = delegate
_ = NSApplicationMain(CommandLine.argc, CommandLine.unsafeArgv)
