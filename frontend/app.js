// ============================================================
// app.js — Logika dashboard utama
// Mendemonstrasikan: JWT auth, RBAC (role-based UI), dan
// pemanggilan API melalui Apache APISIX
// ============================================================

const token = localStorage.getItem("token");
const username = localStorage.getItem("username");
const role = localStorage.getItem("role");

// Guard: kalau belum login, lempar ke halaman login
if (!token) {
  window.location.href = "index.html";
}

document.getElementById("userBadge").textContent = `${username} (${role})`;

// Tampilkan tab sesuai role (RBAC di level UI, backend tetap validasi ulang)
if (role === "admin" || role === "pustakawan") {
  document.getElementById("tabLaporan").style.display = "inline-block";
  document.getElementById("tabAdmin").style.display = "inline-block";
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "index.html";
});

// ===== Tab switching =====
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("panel-" + tab.dataset.tab).classList.add("active");

    if (tab.dataset.tab === "buku") loadBuku();
    if (tab.dataset.tab === "peminjaman") loadPeminjaman();
    if (tab.dataset.tab === "laporan") loadLaporan();
  });
});

// ===== Helper: fetch dengan token, handle 401/403/429 =====
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "Authorization": `Bearer ${token}`
    }
  });

  if (res.status === 401) {
    alert("Sesi habis atau token tidak valid (HTTP 401). Silakan login ulang.");
    localStorage.clear();
    window.location.href = "index.html";
    throw new Error("Unauthorized");
  }

  return res;
}

// ===== KATALOG BUKU =====
async function loadBuku() {
  const statusEl = document.getElementById("bukuStatus");
  const listEl = document.getElementById("bukuList");
  statusEl.textContent = "Memuat data buku...";
  statusEl.className = "status-msg loading";

  try {
    const res = await apiFetch("/api/buku");
    const data = await res.json();

    if (!res.ok) {
      statusEl.textContent = data.error || "Gagal memuat buku";
      statusEl.className = "status-msg error";
      return;
    }

    statusEl.textContent = `${data.total} buku ditemukan`;
    statusEl.className = "status-msg";

    listEl.innerHTML = data.data.map(b => `
      <div class="book-card">
        <h3>${escapeHtml(b.judul)}</h3>
        <div class="book-meta">
          <span>Stok: ${b.stok}</span>
          <span class="badge ${b.status}">${b.status}</span>
        </div>
        <div class="book-actions">
          <button onclick="pinjamBuku(${b.id})" ${b.stok === 0 ? "disabled" : ""}>
            ${b.stok === 0 ? "Stok habis" : "Pinjam buku ini"}
          </button>
          ${role === "admin" ? `<button class="delete-btn" onclick="hapusBuku(${b.id})">Hapus</button>` : ""}
        </div>
      </div>
    `).join("");

  } catch (err) {
    statusEl.textContent = "Tidak dapat terhubung ke API.";
    statusEl.className = "status-msg error";
  }
}

async function pinjamBuku(bookId) {
  try {
    const res = await apiFetch("/api/peminjaman", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ book_id: bookId })
    });
    const data = await res.json();

    if (res.status === 403) {
      alert("Akses ditolak (HTTP 403) — role Anda tidak diizinkan meminjam.");
      return;
    }
    if (!res.ok) {
      alert(data.error || "Gagal meminjam buku");
      return;
    }
    alert("Peminjaman berhasil!");
    loadBuku();
  } catch (err) {
    alert("Terjadi kesalahan koneksi.");
  }
}

async function hapusBuku(bookId) {
  if (!confirm("Hapus buku ini?")) return;
  try {
    const res = await apiFetch(`/api/buku/${bookId}`, { method: "DELETE" });
    const data = await res.json();

    if (res.status === 403) {
      alert("Akses ditolak (HTTP 403) — hanya admin yang bisa menghapus buku.");
      return;
    }
    if (!res.ok) {
      alert(data.error || "Gagal menghapus buku");
      return;
    }
    loadBuku();
  } catch (err) {
    alert("Terjadi kesalahan koneksi.");
  }
}

// ===== TAMBAH BUKU (admin/pustakawan) =====
document.getElementById("addBookForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const judul = document.getElementById("newJudul").value.trim();
  const stok = parseInt(document.getElementById("newStok").value, 10);
  const statusEl = document.getElementById("adminStatus");

  try {
    const res = await apiFetch("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul, stok })
    });
    const data = await res.json();

    if (res.status === 403) {
      statusEl.textContent = "Akses ditolak (HTTP 403) — role Anda tidak diizinkan menambah buku.";
      statusEl.className = "status-msg error";
      return;
    }
    if (!res.ok) {
      statusEl.textContent = data.error || "Gagal menambah buku";
      statusEl.className = "status-msg error";
      return;
    }

    statusEl.textContent = `Buku "${data.data.judul}" berhasil ditambahkan.`;
    statusEl.className = "status-msg";
    document.getElementById("addBookForm").reset();
  } catch (err) {
    statusEl.textContent = "Terjadi kesalahan koneksi.";
    statusEl.className = "status-msg error";
  }
});

// ===== PEMINJAMAN =====
async function loadPeminjaman() {
  const statusEl = document.getElementById("pinjamStatus");
  const tbody = document.querySelector("#pinjamTable tbody");
  statusEl.textContent = "Memuat data peminjaman...";
  statusEl.className = "status-msg loading";

  try {
    const res = await apiFetch("/api/peminjaman");
    const data = await res.json();

    if (!res.ok) {
      statusEl.textContent = data.error || "Gagal memuat data";
      statusEl.className = "status-msg error";
      return;
    }

    statusEl.textContent = role === "anggota"
      ? "Menampilkan peminjaman milik Anda (RBAC: anggota hanya lihat data sendiri)"
      : `Menampilkan semua peminjaman (${data.data.length} total)`;
    statusEl.className = "status-msg";

    tbody.innerHTML = data.data.map(l => `
      <tr>
        <td>${l.id}</td>
        <td>${escapeHtml(l.user)}</td>
        <td>${l.book_id}</td>
        <td>${l.tanggal}</td>
        <td><span class="badge dipinjam">${l.status}</span></td>
      </tr>
    `).join("") || `<tr><td colspan="5" style="text-align:center;color:#999;">Tidak ada data</td></tr>`;

  } catch (err) {
    statusEl.textContent = "Tidak dapat terhubung ke API.";
    statusEl.className = "status-msg error";
  }
}

// ===== LAPORAN (admin/pustakawan only — RBAC test) =====
async function loadLaporan() {
  const statusEl = document.getElementById("laporanStatus");
  const cardsEl = document.getElementById("laporanCards");
  statusEl.textContent = "Memuat laporan...";
  statusEl.className = "status-msg loading";

  try {
    const res = await apiFetch("/api/laporan");
    const data = await res.json();

    if (res.status === 403) {
      statusEl.textContent = "Akses ditolak (HTTP 403 Forbidden) — fitur ini hanya untuk admin/pustakawan. RBAC Apache Fortress aktif.";
      statusEl.className = "status-msg error";
      cardsEl.innerHTML = "";
      return;
    }
    if (!res.ok) {
      statusEl.textContent = data.error || "Gagal memuat laporan";
      statusEl.className = "status-msg error";
      return;
    }

    statusEl.textContent = `Laporan digenerate oleh: ${data.generated_by}`;
    statusEl.className = "status-msg";

    cardsEl.innerHTML = `
      <div class="stat-card"><div class="num">${data.total_buku}</div><div class="label">Total Buku</div></div>
      <div class="stat-card"><div class="num">${data.total_peminjaman}</div><div class="label">Total Peminjaman</div></div>
      <div class="stat-card"><div class="num">${data.dipinjam}</div><div class="label">Sedang Dipinjam</div></div>
    `;
  } catch (err) {
    statusEl.textContent = "Tidak dapat terhubung ke API.";
    statusEl.className = "status-msg error";
  }
}

// ===== Refresh buttons =====
document.getElementById("refreshBuku").addEventListener("click", loadBuku);
document.getElementById("refreshPinjam").addEventListener("click", loadPeminjaman);
document.getElementById("refreshLaporan").addEventListener("click", loadLaporan);

// ===== Utils =====
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ===== Initial load =====
loadBuku();
