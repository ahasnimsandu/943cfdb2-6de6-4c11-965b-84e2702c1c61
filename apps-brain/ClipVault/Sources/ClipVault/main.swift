import AppKit

let app = NSApplication.shared
let delegate = ClipVaultApp()
app.delegate = delegate
_ = NSApplicationMain(CommandLine.argc, CommandLine.unsafeArgv)
