// ============================================================
// auth.js — Logika halaman login
// Semua request login dikirim ke Apache APISIX (API_BASE)
// yang akan meneruskannya ke backend Flask setelah melewati
// plugin rate-limiting.
// ============================================================

// Jika sudah login, langsung redirect ke dashboard
if (localStorage.getItem("token")) {
  window.location.href = "dashboard.html";
}

const loginForm = document.getElementById("loginForm");
const errorBox = document.getElementById("errorBox");
const loginBtn = document.getElementById("loginBtn");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.style.display = "block";
}

function hideError() {
  errorBox.style.display = "none";
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  loginBtn.disabled = true;
  loginBtn.textContent = "Memproses...";

  try {
    const res = await fetch(`${API_BASE}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (res.status === 429) {
      showError("Terlalu banyak percobaan login. Rate limit APISIX aktif — coba lagi beberapa saat.");
      return;
    }

    if (!res.ok) {
      showError(data.error || "Login gagal. Periksa username/password.");
      return;
    }

    // Simpan token & info user di localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.user);
    localStorage.setItem("role", data.role);

    window.location.href = "dashboard.html";

  } catch (err) {
    showError("Tidak dapat terhubung ke server. Pastikan semua container Docker sudah berjalan (lihat http://localhost:9080).");
    console.error(err);
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Masuk";
  }
});
