# Sistem Informasi Perpustakaan Digital
## Pengamanan OSI Layer 5–6–7 dengan Apache Foundation

---

## Teknologi yang Digunakan

| Teknologi         | Fungsi                              | OSI Layer  |
|--------------------|-------------------------------------|------------|
| Apache APISIX      | API Gateway, JWT, Rate Limiting     | L5, L6, L7 |
| Apache Fortress    | RBAC, Authorization                 | L5, L7     |
| Apache SkyWalking  | Observability, Distributed Tracing  | L7         |
| Apache HertzBeat   | Monitoring & Alerting (PEMBEDA)     | L7         |

Komponen tambahan (bukan Apache, hanya pendukung):
- **Flask (Python)** — backend API perpustakaan
- **Nginx + HTML/JS** — frontend web (login & dashboard)
- **etcd** — config store yang dibutuhkan APISIX

---

## ⚠️ PENTING — Baca dulu sebelum mulai

Error paling umum adalah menjalankan command dari folder yang salah. Pastikan terminal kamu **persis** berada di dalam folder yang berisi file `docker-compose.yml`, bukan satu folder di atasnya.

```powershell
# Cek dulu apakah docker-compose.yml ada di folder ini:
dir docker-compose.yml

# Kalau muncul "Cannot find path", berarti kamu salah folder.
# Cari dulu lokasinya:
dir docker-compose.yml -Recurse
```

Juga, di Windows PowerShell modern, gunakan `docker compose` (dengan spasi), bukan `docker-compose` (dengan strip). Keduanya biasanya sama-sama bekerja, tapi `docker compose` lebih konsisten di versi Docker Desktop terbaru.

---

## Langkah Pengerjaan dari Awal

### LANGKAH 0 — Ekstrak ZIP dan masuk ke folder yang benar

```powershell
# Setelah ekstrak ZIP, struktur foldernya seperti ini:
# Downloads\perpustakaan-uas-project\perpustakaan-uas\docker-compose.yml
#
# Jadi kamu HARUS masuk dua tingkat:

cd "$env:USERPROFILE\Downloads\perpustakaan-uas-project\perpustakaan-uas"

# Verifikasi sudah benar:
dir docker-compose.yml
# Harus muncul nama file, BUKAN error "Cannot find path"
```

Kalau masih bingung lokasi pastinya, buka File Explorer, masuk ke folder hasil ekstrak, cari file `docker-compose.yml`, klik kanan pada foldernya → **Copy as path** → lalu `cd` ke path itu di PowerShell.

### LANGKAH 1 — Pastikan Docker Desktop sudah berjalan

```powershell
docker --version
docker compose version
docker ps
```

Kalau `docker` tidak dikenali, install Docker Desktop dari docker.com, lalu **restart laptop**, lalu buka Docker Desktop dan tunggu sampai statusnya "Running" (ikon paus di system tray berwarna stabil, tidak loading).

### LANGKAH 2 — Build dan jalankan semua container

```powershell
# Pastikan posisi masih di dalam folder perpustakaan-uas
docker compose up -d --build
```

Proses pertama kali akan mendownload image (APISIX, SkyWalking, HertzBeat, etcd, nginx) — bisa 5–15 menit tergantung koneksi internet. Tunggu sampai selesai tanpa error merah.

```powershell
# Cek semua container statusnya "Up"
docker compose ps
```

Yang harus muncul (7 container):
```
NAME                   STATUS
perpustakaan-api       Up
perpustakaan-frontend  Up
etcd                   Up (healthy)
apisix                 Up
skywalking-oap         Up
skywalking-ui          Up
hertzbeat              Up
```

Kalau ada container yang statusnya `Exited` atau `Restarting`, lihat Langkah Troubleshooting di bawah.

### LANGKAH 3 — Setup routes APISIX

Tunggu sekitar 20–30 detik setelah container naik (APISIX butuh waktu inisialisasi koneksi ke etcd), baru jalankan:

```powershell
# Di Windows, jalankan lewat Git Bash (klik kanan folder > Git Bash Here)
bash apisix/setup-routes.sh
```

Kalau tidak punya Git Bash, install dulu dari git-scm.com (pilihan default saat instalasi sudah cukup), atau jalankan WSL.

Output yang diharapkan: beberapa blok JSON berisi `"key":"/apisix/routes/..."` tanpa pesan error.

### LANGKAH 4 — Buka Frontend di Browser

```
http://localhost:8081
```

Login dengan salah satu akun:

| Username   | Password   | Role       |
|------------|------------|------------|
| admin      | admin123   | admin      |
| pustakawan | pustak123  | pustakawan |
| anggota    | anggota123 | anggota    |

Setelah login kamu akan diarahkan ke dashboard berisi katalog buku, peminjaman, laporan (khusus admin/pustakawan), dan kelola buku (khusus admin/pustakawan).

### LANGKAH 5 — Jalankan Script Pengujian Otomatis (opsional, via terminal)

```bash
bash test-security.sh
```

Script ini menguji 8 skenario keamanan dan menampilkan PASS/FAIL di terminal — cocok untuk lampiran screenshot di laporan.

### LANGKAH 6 — Lihat Dashboard Monitoring

| Dashboard          | URL                      | Login            |
|---------------------|--------------------------|-------------------|
| Frontend Aplikasi    | http://localhost:8081    | (akun di atas)     |
| Apache APISIX Admin  | http://localhost:9180    | -                  |
| Apache SkyWalking    | http://localhost:8080    | admin / admin      |
| Apache HertzBeat     | http://localhost:1157    | admin / hertzbeat  |

---

## Struktur Folder

```
perpustakaan-uas/
├── app/
│   ├── app.py              ← Backend Flask API (JWT + RBAC)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── index.html          ← Halaman login
│   ├── dashboard.html       ← Halaman dashboard utama
│   ├── style.css
│   ├── config.js           ← Berisi alamat API (APISIX)
│   ├── auth.js              ← Logika login
│   ├── app.js                ← Logika dashboard (CRUD, RBAC di UI)
│   ├── nginx.conf
│   └── Dockerfile
├── apisix/
│   ├── conf/config.yaml    ← Konfigurasi APISIX
│   └── setup-routes.sh    ← Script setup route & plugin
├── hertzbeat/
│   └── application.yml    ← Konfigurasi HertzBeat
├── docker-compose.yml     ← Orchestrasi semua 7 container
├── test-security.sh       ← Script pengujian otomatis
└── README.md               ← Panduan ini
```

---

## Cara Demo ke Dosen

### Demo 1 — Login dan navigasi dashboard
Buka `http://localhost:8081`, login sebagai `admin`, tunjukkan katalog buku, lalu pindah ke tab Laporan dan Kelola Buku.

### Demo 2 — RBAC (perbedaan hak akses antar role)
Logout, login sebagai `anggota`. Tunjukkan bahwa tab **Laporan** dan **Kelola Buku** otomatis hilang dari menu. Coba juga klik tombol Hapus pada katalog (kalau ada) — backend akan menolak dengan HTTP 403 meskipun dipaksa lewat developer tools.

### Demo 3 — APISIX menolak akses tanpa token
Buka terminal:
```bash
curl -i http://localhost:9080/api/buku
```
Tunjukkan response `401 Unauthorized` — request bahkan tidak sampai ke aplikasi karena ditahan APISIX.

### Demo 4 — Rate limiting / brute force protection
```bash
for i in 1 2 3 4 5 6 7 8; do
  curl -s -o /dev/null -w "%{http_code} " -X POST http://localhost:9080/api/login \
    -H "Content-Type: application/json" -d "{\"username\":\"x\",\"password\":\"y\"}"
done
```
Tunjukkan beberapa request awal `401` (password salah), lalu beberapa request berikutnya `429 Too Many Requests`.

### Demo 5 — Apache SkyWalking (distributed tracing)
Buka `http://localhost:8080`, masuk ke menu **Trace**, tunjukkan setiap request dari frontend tercatat dengan waktu respons dan jalurnya.

### Demo 6 — Apache HertzBeat (monitoring & alert)
Buka `http://localhost:1157`, tambahkan monitor untuk endpoint `perpustakaan-api:5000/health`. Lalu di terminal:
```bash
docker stop perpustakaan-api
```
Tunggu 1–2 menit, tunjukkan status berubah jadi alert/merah di HertzBeat. Setelah itu:
```bash
docker start perpustakaan-api
```

---

## Troubleshooting

### "no configuration file provided: not found"
Kamu belum berada di folder yang berisi `docker-compose.yml`. Jalankan `dir docker-compose.yml` untuk memverifikasi, lalu `cd` ke folder yang benar (lihat Langkah 0 di atas).

### "bash: xxx.sh: No such file or directory"
Sama seperti di atas — pastikan posisi terminal benar sebelum menjalankan script apa pun.

### Container exit / restart terus
```bash
docker compose logs perpustakaan-api
docker compose logs apisix
```
Baca pesan error di log, biasanya karena port konflik atau image belum sempurna terdownload. Coba:
```bash
docker compose down -v
docker compose up -d --build
```

### Port sudah dipakai aplikasi lain
```powershell
# Windows
netstat -ano | findstr :9080
```
Tutup aplikasi yang memakai port tersebut, atau ubah port di `docker-compose.yml` (misalnya `"9080:9080"` jadi `"9090:9080"`).

### Frontend tidak bisa connect ke API (CORS error di browser console)
Pastikan kamu sudah menjalankan `bash apisix/setup-routes.sh` — plugin CORS didaftarkan lewat script ini, bukan otomatis saat container naik.

### Reset total (mulai dari nol)
```bash
docker compose down -v
docker compose up -d --build
bash apisix/setup-routes.sh
```

---

## Akun Test

| Username   | Password    | Role        | Akses                            |
|------------|-------------|-------------|------------------------------------|
| admin      | admin123    | admin       | Semua fitur + hapus buku           |
| pustakawan | pustak123   | pustakawan  | CRUD buku + laporan                |
| anggota    | anggota123  | anggota     | Lihat buku + peminjaman sendiri    |

---

## Pembersihan

```bash
docker compose down -v
```
