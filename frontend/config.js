// ============================================================
// Konfigurasi Frontend
// API_BASE menunjuk ke Apache APISIX Gateway, BUKAN langsung ke backend.
// Ini memastikan semua request melewati lapisan keamanan APISIX
// (JWT validation, rate limiting, security headers).
// ============================================================
const API_BASE = "http://localhost:9080";
