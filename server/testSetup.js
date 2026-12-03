// Runs before every test file. Gives the tests their own cookie-signing
// secret (never a real one), so sessions can be signed as on the server.
process.env.SESSION_SECRET = 'test-only-session-secret-0123456789abcdef'
