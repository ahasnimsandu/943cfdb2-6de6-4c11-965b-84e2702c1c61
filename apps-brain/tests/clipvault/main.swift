import Foundation

var failures = 0
func check(_ name: String, _ condition: Bool) {
    print(condition ? "  ok   \(name)" : "  FAIL \(name)")
    if !condition { failures += 1 }
}

// Detector
check("api key pair", SecretDetector.isSensitive("api_key = sk-abcdefghijklmnop1234"))
check("token in a sentence", SecretDetector.isSensitive("here is my sk-abcdefghijklmnop1234 token"))
check("jwt", SecretDetector.isSensitive("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmnop"))
check("private key header", SecretDetector.isSensitive("-----BEGIN RSA PRIVATE KEY-----"))
check("plain text is safe", !SecretDetector.isSensitive("hello world, meet me at noon"))
check("short text is safe", !SecretDetector.isSensitive("abc"))
check("bare word password is safe", !SecretDetector.isSensitive("password manager"))

print(failures == 0 ? "clipvault: all good" : "clipvault: \(failures) failed")
exit(failures == 0 ? 0 : 1)
