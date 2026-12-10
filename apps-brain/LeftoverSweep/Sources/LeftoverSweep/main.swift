import AppKit

let app = NSApplication.shared
let delegate = LeftoverSweepApp()
app.delegate = delegate
_ = NSApplicationMain(CommandLine.argc, CommandLine.unsafeArgv)
