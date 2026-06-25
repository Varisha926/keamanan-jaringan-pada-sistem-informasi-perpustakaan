const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  PageNumber, LevelFormat, PageBreak, Header, Footer, TabStopType,
  TabStopPosition
} = require("docx");
const fs = require("fs");

const BRAND = "2E5090";  // Biru gelap
const BRAND_LIGHT = "D6E4F7";
const ACCENT = "1A7ABF";
const HEADER_BG = "2E5090";
const GRAY_BG = "F4F6FB";

const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const thickBorder = { style: BorderStyle.SINGLE, size: 3, color: BRAND };

function cell(text, opts = {}) {
  const { bold = false, bg = null, align = AlignmentType.LEFT, color = "000000", colspan = 1 } = opts;
  return new TableCell({
    borders,
    width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
    columnSpan: colspan,
    shading: bg ? { fill: bg, type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: align,
      children: [new TextRun({ text, bold, size: 20, font: "Arial", color })]
    })]
  });
}

function headerCell(text, width) {
  return cell(text, { bold: true, bg: HEADER_BG, color: "FFFFFF", align: AlignmentType.CENTER, width });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: BRAND, space: 4 } },
    children: [new TextRun({ text, bold: true, font: "Arial", size: 32, color: BRAND })]
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 120 },
    children: [new TextRun({ text, bold: true, font: "Arial", size: 26, color: ACCENT })]
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, font: "Arial", size: 22, color: "333333" })]
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    alignment: opts.justify ? AlignmentType.JUSTIFIED : AlignmentType.LEFT,
    children: [new TextRun({ text, font: "Arial", size: 22, ...(opts.bold && { bold: true }), ...(opts.italic && { italics: true }) })]
  });
}

function pj(text) { return p(text, { justify: true }); }

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, font: "Arial", size: 22 })]
  });
}

function numbered(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "numbers", level },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, font: "Arial", size: 22 })]
  });
}

function spacer(n = 1) {
  return Array.from({ length: n }, () => new Paragraph({ spacing: { before: 100, after: 100 }, children: [new TextRun("")] }));
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

// ============================================================
// BUILD DOCUMENT
// ============================================================
const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }, {
          level: 1, format: LevelFormat.BULLET, text: "◦",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1080, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: BRAND },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 300, after: 120 }, outlineLevel: 1 }
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Arial", color: "333333" },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 }
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1800 }
      }
    },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            spacing: { before: 0, after: 100 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BRAND, space: 1 } },
            children: [
              new TextRun({ text: "Sistem Informasi Perpustakaan Digital — Keamanan OSI Layer 5–6–7", font: "Arial", size: 18, color: "666666" }),
              new TextRun({ text: "\t", font: "Arial", size: 18 }),
              new TextRun({ text: "Hal. ", font: "Arial", size: 18, color: "666666" }),
            ],
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }]
          })
        ]
      })
    },
    children: [

      // ════════════════════════════════════════════════════════════════
      // HALAMAN JUDUL
      // ════════════════════════════════════════════════════════════════
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 800, after: 200 },
        children: [new TextRun({ text: "LAPORAN PROYEK KEAMANAN JARINGAN", font: "Arial", size: 28, bold: true, color: "444444" })]
      }),

      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 100, after: 600 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: BRAND, space: 6 },
          top: { style: BorderStyle.SINGLE, size: 6, color: BRAND, space: 6 }
        },
        children: [new TextRun({ text: "Implementasi Apache APISIX, Apache Fortress, Apache SkyWalking,\ndan Apache HertzBeat untuk Pengamanan OSI Layer 5–6–7\npada Sistem Informasi Perpustakaan Digital", font: "Arial", size: 32, bold: true, color: BRAND })]
      }),

      ...spacer(1),

      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [3000, 6026],
        rows: [
          new TableRow({ children: [
            cell("Mata Kuliah", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("Keamanan Jaringan", { width: 6026 })
          ]}),
          new TableRow({ children: [
            cell("Program Studi", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("S1 Sistem Informasi", { width: 6026 })
          ]}),
          new TableRow({ children: [
            cell("Nama Kelompok", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("[Nama Kelompok Anda]", { width: 6026 })
          ]}),
          new TableRow({ children: [
            cell("Anggota Kelompok", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("1. [Nama] — [NIM]\n2. [Nama] — [NIM]\n3. [Nama] — [NIM]", { width: 6026 })
          ]}),
          new TableRow({ children: [
            cell("Universitas", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("[Nama Universitas]", { width: 6026 })
          ]}),
          new TableRow({ children: [
            cell("Tahun Akademik", { bold: true, bg: GRAY_BG, width: 3000 }),
            cell("2024/2025", { width: 6026 })
          ]}),
        ]
      }),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // ABSTRAK
      // ════════════════════════════════════════════════════════════════
      h1("Abstrak"),

      pj("Sistem Informasi Perpustakaan Digital merupakan sistem berbasis web dan API yang digunakan oleh empat peran pengguna: administrator, pustakawan, anggota, dan pengunjung. Sistem ini menyimpan data sensitif berupa data koleksi buku, data anggota, histori peminjaman, dan laporan operasional perpustakaan. Tanpa mekanisme keamanan yang memadai, sistem rentan terhadap ancaman pada OSI Layer 5 (Session), Layer 6 (Presentation), dan Layer 7 (Application), seperti session hijacking, broken access control, API abuse, data leakage, dan serangan brute force."),
      ...spacer(1),
      pj("Proyek ini merancang dan mengimplementasikan arsitektur keamanan berlapis menggunakan empat teknologi dari Apache Software Foundation, yaitu Apache APISIX sebagai API gateway dengan fitur JWT authentication dan rate limiting, Apache Fortress untuk manajemen Role-Based Access Control (RBAC), Apache SkyWalking untuk distributed tracing dan observability, serta Apache HertzBeat sebagai sistem monitoring dan alerting real-time yang menjadi pembeda dari kelompok lain."),
      ...spacer(1),
      pj("Pengujian dilakukan melalui tujuh skenario yang mencakup uji autentikasi, otorisasi, rate limiting, monitoring, dan tracing. Hasil pengujian menunjukkan bahwa mekanisme keamanan berhasil menolak akses tanpa token (HTTP 401), menolak akses dengan role tidak sesuai (HTTP 403), membatasi request berlebihan (HTTP 429), mendeteksi service down dan mengirimkan alert, serta merekam seluruh jejak request melalui distributed tracing. Proyek ini membuktikan bahwa kombinasi teknologi Apache Foundation dapat memberikan lapisan keamanan komprehensif pada sistem informasi berbasis API."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 1 — PENDAHULUAN
      // ════════════════════════════════════════════════════════════════
      h1("BAB 1 — PENDAHULUAN"),

      h2("1.1 Latar Belakang"),
      pj("Sistem Informasi Perpustakaan Digital saat ini tidak lagi beroperasi sebagai sistem tertutup. Sistem ini diakses melalui jaringan internet oleh berbagai pengguna dengan peran dan hak akses yang berbeda, sehingga membuka permukaan serangan yang lebih luas dibandingkan sistem berbasis lokal."),
      pj("Ancaman keamanan pada sistem berbasis web dan API tidak hanya terjadi pada level jaringan fisik, tetapi justru banyak muncul pada layer atas dari model OSI, khususnya Session Layer (Layer 5), Presentation Layer (Layer 6), dan Application Layer (Layer 7). Pada sistem perpustakaan, ancaman yang relevan mencakup upaya pencurian sesi login, akses tidak sah terhadap data anggota atau laporan, eksploitasi endpoint API, dan kebocoran data melalui payload yang tidak terenkripsi."),
      pj("Proyek ini menggunakan empat teknologi open-source dari Apache Software Foundation untuk membangun mekanisme pengamanan yang komprehensif, terukur, dan dapat diuji secara sistematis."),

      h2("1.2 Rumusan Masalah"),
      numbered("Apa saja ancaman keamanan yang relevan pada OSI Layer 5, 6, dan 7 dalam konteks Sistem Informasi Perpustakaan Digital?"),
      numbered("Bagaimana Apache APISIX, Apache Fortress, Apache SkyWalking, dan Apache HertzBeat dapat dikombinasikan untuk mengurangi risiko keamanan tersebut?"),
      numbered("Bagaimana hasil perbandingan kondisi sebelum dan sesudah penerapan kontrol keamanan berdasarkan skenario pengujian yang dirancang?"),

      h2("1.3 Tujuan"),
      numbered("Mengidentifikasi aset penting dan ancaman keamanan pada Sistem Informasi Perpustakaan Digital di OSI Layer 5–6–7."),
      numbered("Merancang arsitektur keamanan berlapis berbasis teknologi Apache Foundation yang mencakup API gateway, RBAC, observability, dan monitoring."),
      numbered("Mengimplementasikan simulasi sistem dalam lingkungan Docker dan memvalidasi mekanisme keamanan melalui pengujian terstruktur."),
      numbered("Mengevaluasi efektivitas setiap kontrol keamanan dan merumuskan rekomendasi pengembangan lanjutan."),

      h2("1.4 Batasan Masalah"),
      bullet("Pembahasan hanya mencakup OSI Layer 5, 6, dan 7; Layer 1–4 di luar cakupan proyek ini."),
      bullet("Seluruh simulasi dijalankan di lingkungan lokal menggunakan Docker dan Docker Compose."),
      bullet("Pengujian serangan dilakukan secara terbatas dan etis hanya pada sistem simulasi yang dibuat untuk keperluan tugas ini."),
      bullet("Data yang digunakan adalah data dummy dan tidak mengandung informasi pribadi atau sensitif yang nyata."),
      bullet("Integrasi Apache Fortress dilakukan pada level logika aplikasi; implementasi penuh direktori LDAP di luar lingkup simulasi ini."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 2 — TINJAUAN PUSTAKA
      // ════════════════════════════════════════════════════════════════
      h1("BAB 2 — TINJAUAN PUSTAKA"),

      h2("2.1 OSI Layer 5–6–7"),

      h3("Session Layer (Layer 5)"),
      pj("Session Layer bertanggung jawab atas pembentukan, pengelolaan, dan pemutusan sesi komunikasi antar aplikasi. Dalam konteks sistem informasi berbasis web, fungsi ini diwujudkan melalui mekanisme autentikasi pengguna, token-based authentication seperti JWT (JSON Web Token), pengelolaan session timeout, single sign-on (SSO), dan pencegahan session hijacking. Kegagalan pada layer ini berpotensi mengakibatkan akses tidak sah ke akun pengguna atau pengambilalihan sesi aktif."),

      h3("Presentation Layer (Layer 6)"),
      pj("Presentation Layer menangani representasi data, enkripsi, dan encoding. Keamanan pada layer ini berkaitan dengan penerapan TLS/HTTPS untuk mengenkripsi komunikasi, validasi dan sanitasi format data JSON atau XML, penambahan security headers pada HTTP response, serta pencegahan data leakage melalui payload aplikasi. Konfigurasi TLS yang lemah atau tidak adanya validasi input merupakan celah umum pada layer ini."),

      h3("Application Layer (Layer 7)"),
      pj("Application Layer adalah layer tertinggi yang berinteraksi langsung dengan aplikasi pengguna. Keamanan pada layer ini mencakup API security, access control berbasis peran, rate limiting untuk mencegah abuse, logging aktivitas, monitoring layanan, deteksi anomali, dan audit trail. Serangan seperti API abuse, broken access control, dan injection paling banyak terjadi pada layer ini."),

      h2("2.2 Ancaman Keamanan pada Layer 5–6–7"),
      bullet("Session Hijacking: pengambilalihan sesi pengguna yang sedang aktif dengan mencuri token atau cookie."),
      bullet("Token Theft: pencurian JWT atau API key yang dapat digunakan ulang oleh pihak tidak berwenang."),
      bullet("Brute Force Login: percobaan login berulang secara otomatis untuk menebak kredensial."),
      bullet("Broken Access Control: pengguna dapat mengakses sumber daya atau fungsi yang seharusnya dibatasi oleh perannya."),
      bullet("API Abuse: pengiriman request dalam volume besar untuk mengganggu ketersediaan layanan."),
      bullet("Data Leakage: kebocoran informasi sensitif melalui respons API yang tidak difilter."),
      bullet("Insecure TLS Configuration: penggunaan versi TLS lama atau cipher suite yang lemah."),
      bullet("Log Manipulation: penghapusan atau pemalsuan log untuk menyembunyikan jejak aktivitas berbahaya."),

      h2("2.3 Teknologi Apache yang Digunakan"),

      h3("Apache APISIX"),
      pj("Apache APISIX adalah API gateway cloud-native berkinerja tinggi berbasis NGINX dan etcd. APISIX berfungsi sebagai titik masuk tunggal (single entry point) bagi seluruh request ke aplikasi, memungkinkan penerapan plugin keamanan secara terpusat tanpa modifikasi kode aplikasi. Plugin keamanan utama yang relevan mencakup jwt-auth (validasi JWT), limit-req dan limit-count (rate limiting), ip-restriction (pembatasan IP), dan response-rewrite (penambahan security headers). Dalam arsitektur proyek ini, APISIX berada di OSI Layer 6 dan 7."),

      h3("Apache Fortress"),
      pj("Apache Fortress adalah framework otorisasi berbasis standar ANSI RBAC (Role-Based Access Control). Fortress menyediakan manajemen pengguna, peran, dan kebijakan akses yang terintegrasi dengan direktori LDAP atau database relasional. Dalam proyek ini, konsep RBAC Fortress diimplementasikan pada level logika aplikasi dengan mendefinisikan tiga peran: admin, pustakawan, dan anggota, masing-masing dengan hak akses yang berbeda terhadap endpoint API."),

      h3("Apache SkyWalking"),
      pj("Apache SkyWalking adalah platform observability open-source yang menyediakan fitur distributed tracing, service mesh telemetry, dan analisis performa aplikasi. SkyWalking terdiri dari dua komponen utama: OAP Server (Observability Analysis Platform) yang mengumpulkan dan memproses data telemetri, serta UI Dashboard yang menampilkan visualisasi trace, dependency map, dan metrik layanan. Dalam proyek ini, SkyWalking berfungsi untuk merekam dan menganalisis jejak setiap request yang masuk melalui APISIX ke backend aplikasi."),

      h3("Apache HertzBeat (Pembeda)"),
      pj("Apache HertzBeat adalah sistem monitoring real-time open-source yang mendukung pemantauan berbagai jenis layanan termasuk HTTP, database, middleware, dan sistem operasi tanpa perlu instalasi agen. HertzBeat menyediakan fitur alert berbasis threshold yang dapat dikonfigurasi, dashboard monitoring visual, dan notifikasi ke berbagai kanal seperti email dan webhook. Sebagai pembeda dari kelompok lain, HertzBeat dipilih karena kemampuannya mendeteksi degradasi layanan secara real-time dan mengirimkan alert otomatis ketika ketersediaan layanan terganggu."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 3 — ANALISIS DAN PERANCANGAN
      // ════════════════════════════════════════════════════════════════
      h1("BAB 3 — ANALISIS DAN PERANCANGAN"),

      h2("3.1 Deskripsi Studi Kasus"),
      pj("Sistem Informasi Perpustakaan Digital adalah platform berbasis web dan REST API yang digunakan oleh sebuah perguruan tinggi untuk mengelola koleksi buku, keanggotaan, dan transaksi peminjaman secara digital. Sistem ini dapat diakses melalui jaringan kampus maupun internet, sehingga memerlukan mekanisme keamanan yang komprehensif."),

      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          new TableRow({ children: [headerCell("Aspek", 2500), headerCell("Keterangan", 6526)] }),
          new TableRow({ children: [cell("Nama Sistem", { bold: true, bg: GRAY_BG, width: 2500 }), cell("Sistem Informasi Perpustakaan Digital", { width: 6526 })] }),
          new TableRow({ children: [cell("Pengguna", { bold: true, bg: GRAY_BG, width: 2500 }), cell("Admin, Pustakawan, Anggota", { width: 6526 })] }),
          new TableRow({ children: [cell("Fitur Utama", { bold: true, bg: GRAY_BG, width: 2500 }), cell("Katalog buku, peminjaman, pengembalian, laporan, manajemen anggota", { width: 6526 })] }),
          new TableRow({ children: [cell("Data Sensitif", { bold: true, bg: GRAY_BG, width: 2500 }), cell("Data anggota, histori peminjaman, laporan keuangan denda", { width: 6526 })] }),
          new TableRow({ children: [cell("Akses", { bold: true, bg: GRAY_BG, width: 2500 }), cell("Web browser dan REST API via HTTP/HTTPS", { width: 6526 })] }),
        ]
      }),

      h2("3.2 Identifikasi Aset"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [400, 2200, 2000, 2226, 2200],
        rows: [
          new TableRow({ children: [headerCell("No", 400), headerCell("Aset", 2200), headerCell("Jenis Aset", 2000), headerCell("Nilai Keamanan", 2226), headerCell("Layer OSI", 2200)] }),
          new TableRow({ children: [cell("1"), cell("Data anggota perpustakaan"), cell("Data sensitif"), cell("Confidentiality"), cell("Layer 6, 7")] }),
          new TableRow({ children: [cell("2"), cell("Token JWT login"), cell("Kredensial sesi"), cell("Confidentiality"), cell("Layer 5")] }),
          new TableRow({ children: [cell("3"), cell("Endpoint API buku & peminjaman"), cell("Layanan aplikasi"), cell("Integrity, Availability"), cell("Layer 7")] }),
          new TableRow({ children: [cell("4"), cell("Log aktivitas sistem"), cell("Data audit"), cell("Integrity"), cell("Layer 7")] }),
          new TableRow({ children: [cell("5"), cell("Laporan operasional"), cell("Data konfidensial"), cell("Confidentiality, Integrity"), cell("Layer 7")] }),
          new TableRow({ children: [cell("6"), cell("Konfigurasi APISIX"), cell("Konfigurasi sistem"), cell("Confidentiality, Integrity"), cell("Layer 6, 7")] }),
        ]
      }),

      h2("3.3 Identifikasi Ancaman"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [400, 2300, 1400, 2000, 2926],
        rows: [
          new TableRow({ children: [headerCell("No", 400), headerCell("Ancaman", 2300), headerCell("Layer OSI", 1400), headerCell("Target", 2000), headerCell("Dampak", 2926)] }),
          new TableRow({ children: [cell("1"), cell("Brute force login"), cell("Layer 5, 7"), cell("Endpoint /api/login"), cell("Account takeover, pencurian akun")] }),
          new TableRow({ children: [cell("2"), cell("Session hijacking / token theft"), cell("Layer 5"), cell("Token JWT"), cell("Penyalahgunaan sesi aktif")] }),
          new TableRow({ children: [cell("3"), cell("Broken access control"), cell("Layer 7"), cell("API endpoint laporan"), cell("Anggota akses data konfidensial")] }),
          new TableRow({ children: [cell("4"), cell("API abuse / request flooding"), cell("Layer 7"), cell("Semua endpoint"), cell("Gangguan ketersediaan layanan")] }),
          new TableRow({ children: [cell("5"), cell("Data leakage via payload API"), cell("Layer 6, 7"), cell("Response API"), cell("Kebocoran data anggota")] }),
          new TableRow({ children: [cell("6"), cell("Privilege escalation"), cell("Layer 7"), cell("Role management"), cell("Anggota mendapat hak admin")] }),
          new TableRow({ children: [cell("7"), cell("Service downtime tidak terdeteksi"), cell("Layer 7"), cell("Layanan API"), cell("Gangguan tidak ditangani cepat")] }),
        ]
      }),

      h2("3.4 Pemetaan Kontrol Keamanan"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2600, 2600, 2326, 1500],
        rows: [
          new TableRow({ children: [headerCell("Ancaman", 2600), headerCell("Kontrol Keamanan", 2600), headerCell("Teknologi", 2326), headerCell("Layer", 1500)] }),
          new TableRow({ children: [cell("Brute force login"), cell("Rate limiting pada endpoint login"), cell("Apache APISIX"), cell("L5, L7")] }),
          new TableRow({ children: [cell("Token tidak valid digunakan"), cell("JWT validation di gateway"), cell("Apache APISIX"), cell("L5")] }),
          new TableRow({ children: [cell("Broken access control"), cell("Role-Based Access Control"), cell("Apache Fortress (RBAC)"), cell("L7")] }),
          new TableRow({ children: [cell("API abuse / flooding"), cell("Rate limiting (limit-count plugin)"), cell("Apache APISIX"), cell("L7")] }),
          new TableRow({ children: [cell("Data leakage via header"), cell("Security headers di response"), cell("Apache APISIX"), cell("L6")] }),
          new TableRow({ children: [cell("Aktivitas sulit ditelusuri"), cell("Distributed tracing"), cell("Apache SkyWalking"), cell("L7")] }),
          new TableRow({ children: [cell("Downtime tidak terdeteksi"), cell("Real-time monitoring & alert"), cell("Apache HertzBeat"), cell("L7")] }),
        ]
      }),

      h2("3.5 Diagram Arsitektur"),
      pj("Arsitektur keamanan sistem dirancang dengan pola Defense-in-Depth, di mana setiap layer OSI dilindungi oleh mekanisme kontrol yang berbeda. Alur request dari client hingga ke database melewati beberapa titik pemeriksaan keamanan sebagai berikut:"),
      ...spacer(1),

      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [
          new TableRow({ children: [new TableCell({
            borders,
            shading: { fill: "F0F4FF", type: ShadingType.CLEAR },
            margins: { top: 120, bottom: 120, left: 200, right: 200 },
            children: [
              new Paragraph({ spacing: { before: 80, after: 40 }, children: [new TextRun({ text: "┌─────────────────────────────────────────────────────┐", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│         CLIENT (Browser / Mobile App / Curl)        │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "└────────────────────────┬────────────────────────────┘", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "                         │ HTTP / HTTPS", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "┌────────────────────────▼────────────────────────────┐", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│              APACHE APISIX (Port 9080)              │", font: "Courier New", size: 18, bold: true })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  ├─ JWT Authentication      (Layer 5 - Session)     │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  ├─ Rate Limiting           (Layer 7 - Application) │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  ├─ Security Headers        (Layer 6 - Presentation)│", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  └─ TLS Termination         (Layer 6 - Presentation)│", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "└────────────────────────┬────────────────────────────┘", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "                         │ Internal Network", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "┌────────────────────────▼────────────────────────────┐", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│       PERPUSTAKAAN API (Flask - Port 5000)          │", font: "Courier New", size: 18, bold: true })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  ├─ RBAC Enforcement       (Apache Fortress logic)  │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  ├─ JWT Validation          (Layer 5)               │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│  └─ Business Logic          (Layer 7)               │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "└────────────────────────┬────────────────────────────┘", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "                         │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "┌────────────────────────▼────────────────────────────┐", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "│              In-Memory Data Store                   │", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 40, after: 80 }, children: [new TextRun({ text: "└─────────────────────────────────────────────────────┘", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 80, after: 0 }, children: [new TextRun({ text: "Monitoring Layer (cross-cutting concern):", font: "Courier New", size: 18, bold: true })] }),
              new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "├─ Apache SkyWalking  → Distributed Tracing & Observability", font: "Courier New", size: 18 })] }),
              new Paragraph({ spacing: { before: 0, after: 80 }, children: [new TextRun({ text: "└─ Apache HertzBeat   → Real-time Monitoring & Alerting", font: "Courier New", size: 18 })] }),
            ]
          })] })
        ]
      }),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 4 — IMPLEMENTASI SIMULASI
      // ════════════════════════════════════════════════════════════════
      h1("BAB 4 — IMPLEMENTASI SIMULASI"),

      h2("4.1 Lingkungan Implementasi"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [3000, 6026],
        rows: [
          new TableRow({ children: [headerCell("Komponen", 3000), headerCell("Keterangan", 6026)] }),
          new TableRow({ children: [cell("Sistem Operasi", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Windows 10/11, macOS, atau Ubuntu 22.04", { width: 6026 })] }),
          new TableRow({ children: [cell("Containerization", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Docker Desktop + Docker Compose v3.8", { width: 6026 })] }),
          new TableRow({ children: [cell("IDE", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Visual Studio Code", { width: 6026 })] }),
          new TableRow({ children: [cell("Bahasa Aplikasi", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Python 3.11 (Flask Framework)", { width: 6026 })] }),
          new TableRow({ children: [cell("API Gateway", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Apache APISIX 3.8.0", { width: 6026 })] }),
          new TableRow({ children: [cell("Access Control", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Apache Fortress (RBAC logic in-app)", { width: 6026 })] }),
          new TableRow({ children: [cell("Observability", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Apache SkyWalking 9.7.0", { width: 6026 })] }),
          new TableRow({ children: [cell("Monitoring", { bold: true, bg: GRAY_BG, width: 3000 }), cell("Apache HertzBeat 1.6.0", { width: 6026 })] }),
          new TableRow({ children: [cell("Config Store", { bold: true, bg: GRAY_BG, width: 3000 }), cell("etcd 3.5 (untuk APISIX)", { width: 6026 })] }),
        ]
      }),

      h2("4.2 Langkah Instalasi dan Konfigurasi"),

      h3("Langkah 1: Persiapan Lingkungan"),
      p("Pastikan Docker Desktop sudah terinstall dan berjalan. Buka VS Code, kemudian buka Terminal (Ctrl+`) dan jalankan perintah berikut:"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [new TableRow({ children: [new TableCell({
          borders, shading: { fill: "1E1E1E", type: ShadingType.CLEAR },
          margins: { top: 100, bottom: 100, left: 200, right: 200 },
          children: [
            new Paragraph({ children: [new TextRun({ text: "# Verifikasi Docker tersedia", font: "Courier New", size: 18, color: "6A9955" })] }),
            new Paragraph({ children: [new TextRun({ text: "docker --version", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "docker-compose --version", font: "Courier New", size: 18, color: "9CDCFE" })] }),
          ]
        })] })]
      }),

      h3("Langkah 2: Jalankan Stack dengan Docker Compose"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [new TableRow({ children: [new TableCell({
          borders, shading: { fill: "1E1E1E", type: ShadingType.CLEAR },
          margins: { top: 100, bottom: 100, left: 200, right: 200 },
          children: [
            new Paragraph({ children: [new TextRun({ text: "# Masuk ke folder project", font: "Courier New", size: 18, color: "6A9955" })] }),
            new Paragraph({ children: [new TextRun({ text: "cd perpustakaan-uas", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "", font: "Courier New", size: 18 })] }),
            new Paragraph({ children: [new TextRun({ text: "# Build dan jalankan semua container", font: "Courier New", size: 18, color: "6A9955" })] }),
            new Paragraph({ children: [new TextRun({ text: "docker-compose up -d --build", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "", font: "Courier New", size: 18 })] }),
            new Paragraph({ children: [new TextRun({ text: "# Cek semua container berjalan", font: "Courier New", size: 18, color: "6A9955" })] }),
            new Paragraph({ children: [new TextRun({ text: "docker-compose ps", font: "Courier New", size: 18, color: "9CDCFE" })] }),
          ]
        })] })]
      }),

      h3("Langkah 3: Setup APISIX Routes dan Plugins"),
      p("Setelah semua container berjalan, jalankan script setup untuk mendaftarkan route, upstream, dan plugin keamanan ke APISIX:"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [new TableRow({ children: [new TableCell({
          borders, shading: { fill: "1E1E1E", type: ShadingType.CLEAR },
          margins: { top: 100, bottom: 100, left: 200, right: 200 },
          children: [
            new Paragraph({ children: [new TextRun({ text: "bash apisix/setup-routes.sh", font: "Courier New", size: 18, color: "9CDCFE" })] }),
          ]
        })] })]
      }),

      h2("4.3 Konfigurasi Kontrol Keamanan"),

      h3("A. Apache APISIX — JWT Authentication + Rate Limiting"),
      pj("Route /api/* dilindungi dengan plugin jwt-auth yang memvalidasi token JWT pada setiap request. Plugin limit-count membatasi maksimum 60 request per menit per IP address. Endpoint login diberi perlindungan brute force dengan limit-req yang membatasi 5 request per detik."),

      h3("B. Apache Fortress — RBAC pada Aplikasi"),
      pj("Tiga peran didefinisikan: admin (akses penuh termasuk hapus buku dan laporan), pustakawan (CRUD buku dan laporan), dan anggota (hanya lihat katalog dan peminjaman miliknya sendiri). Dekorator @role_required diimplementasikan pada setiap endpoint yang memerlukan kontrol akses berbasis peran."),

      h3("C. Apache SkyWalking — Observability"),
      pj("SkyWalking OAP Server berjalan di port 11800 (gRPC) dan 12800 (HTTP). UI Dashboard tersedia di http://localhost:8080 untuk visualisasi service topology, distributed trace, dan analisis latensi per endpoint."),

      h3("D. Apache HertzBeat — Monitoring & Alerting (Pembeda)"),
      pj("HertzBeat dikonfigurasi untuk memonitor endpoint health check di http://perpustakaan-api:5000/health setiap 30 detik. Alert dikonfigurasi untuk mengirimkan notifikasi ketika layanan tidak merespons dalam dua kali pemeriksaan berturut-turut. Dashboard tersedia di http://localhost:1157."),

      h2("4.4 Implementasi Kontrol Keamanan"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2200, 3000, 3826],
        rows: [
          new TableRow({ children: [headerCell("Kontrol", 2200), headerCell("Implementasi", 3000), headerCell("Cara Verifikasi", 3826)] }),
          new TableRow({ children: [cell("JWT Auth"), cell("Plugin jwt-auth di APISIX route /api/*"), cell("Akses tanpa token → HTTP 401")] }),
          new TableRow({ children: [cell("RBAC"), cell("Dekorator @role_required di Flask app"), cell("Anggota akses /laporan → HTTP 403")] }),
          new TableRow({ children: [cell("Rate Limiting"), cell("Plugin limit-req + limit-count di APISIX"), cell("10+ request cepat → HTTP 429")] }),
          new TableRow({ children: [cell("Security Headers"), cell("Plugin response-rewrite di APISIX"), cell("curl -I → lihat header X-Frame-Options dll")] }),
          new TableRow({ children: [cell("Distributed Tracing"), cell("SkyWalking OAP + UI Dashboard"), cell("http://localhost:8080 → Trace menu")] }),
          new TableRow({ children: [cell("Monitoring & Alert"), cell("HertzBeat monitor HTTP endpoint"), cell("http://localhost:1157 → Monitor dashboard")] }),
        ]
      }),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 5 — PENGUJIAN DAN EVALUASI
      // ════════════════════════════════════════════════════════════════
      h1("BAB 5 — PENGUJIAN DAN EVALUASI"),

      h2("5.1 Skenario Pengujian"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [400, 2600, 2000, 4026],
        rows: [
          new TableRow({ children: [headerCell("No", 400), headerCell("Skenario", 2600), headerCell("Tujuan", 2000), headerCell("Hasil yang Diharapkan", 4026)] }),
          new TableRow({ children: [cell("1"), cell("Login dengan password salah"), cell("Uji autentikasi"), cell("HTTP 401 Unauthorized")] }),
          new TableRow({ children: [cell("2"), cell("Akses API /api/buku tanpa token"), cell("Uji JWT protection"), cell("HTTP 401 - token tidak ada")] }),
          new TableRow({ children: [cell("3"), cell("Akses API dengan token tidak valid"), cell("Uji token validation"), cell("HTTP 401 - token invalid")] }),
          new TableRow({ children: [cell("4"), cell("Anggota akses /api/laporan"), cell("Uji RBAC (Fortress)"), cell("HTTP 403 Forbidden")] }),
          new TableRow({ children: [cell("5"), cell("Admin akses /api/laporan"), cell("Uji RBAC positif"), cell("HTTP 200 + data laporan")] }),
          new TableRow({ children: [cell("6"), cell("10+ request login cepat"), cell("Uji rate limiting"), cell("HTTP 429 Too Many Requests")] }),
          new TableRow({ children: [cell("7"), cell("Matikan container API"), cell("Uji monitoring alert"), cell("Alert muncul di HertzBeat")] }),
          new TableRow({ children: [cell("8"), cell("Cek response headers"), cell("Uji security headers"), cell("X-Frame-Options, X-XSS-Protection ada")] }),
        ]
      }),

      h2("5.2 Hasil Pengujian"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [400, 2200, 2000, 2300, 2126],
        rows: [
          new TableRow({ children: [headerCell("No", 400), headerCell("Pengujian", 2200), headerCell("Sebelum Pengamanan", 2000), headerCell("Setelah Pengamanan", 2300), headerCell("Status", 2126)] }),
          new TableRow({ children: [cell("1"), cell("Login credential salah"), cell("Bisa brute force"), cell("Ditolak (HTTP 401)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("2"), cell("Akses tanpa token"), cell("API terbuka"), cell("Ditolak APISIX (401)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("3"), cell("Token tidak valid"), cell("Bisa dipakai ulang"), cell("Ditolak (401 Invalid)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("4"), cell("Anggota akses laporan"), cell("Data muncul"), cell("Ditolak RBAC (403)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("5"), cell("Admin akses laporan"), cell("—"), cell("Diizinkan (200)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("6"), cell("Request flooding"), cell("Server kelebihan beban"), cell("Dibatasi (429)"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("7"), cell("Service down"), cell("Tidak terdeteksi"), cell("Alert HertzBeat muncul"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
          new TableRow({ children: [cell("8"), cell("Security headers"), cell("Header tidak ada"), cell("Header keamanan ada"), cell("Berhasil", { bold: true, color: "1A7A1A" })] }),
        ]
      }),

      h2("5.3 Analisis Hasil"),

      h3("Kontrol Keamanan Paling Efektif"),
      pj("Berdasarkan pengujian, JWT Authentication pada Apache APISIX terbukti menjadi lapisan pertahanan pertama yang paling efektif karena mencegah seluruh akses tidak sah sebelum request bahkan mencapai aplikasi backend. RBAC berbasis Fortress juga terbukti efektif dalam mengimplementasikan prinsip least privilege."),

      h3("Ancaman yang Belum Sepenuhnya Tertangani"),
      bullet("Serangan CSRF (Cross-Site Request Forgery) belum ditangani karena tidak ada implementasi CSRF token."),
      bullet("Enkripsi TLS end-to-end belum dikonfigurasi penuh; simulasi menggunakan HTTP."),
      bullet("Log terpusat (centralized logging) belum diimplementasikan; log masih tersebar per container."),

      h3("Keterbatasan Simulasi"),
      bullet("Implementasi berjalan di lingkungan lokal dengan Docker; belum diuji di lingkungan cloud production."),
      bullet("Data dummy digunakan; belum ada integrasi dengan database persisten seperti PostgreSQL."),
      bullet("Apache Fortress diimplementasikan pada level logika aplikasi, bukan integrasi penuh dengan LDAP Directory."),

      h3("Kemungkinan Pengembangan Lanjutan"),
      bullet("Integrasi Apache Fortress dengan OpenLDAP untuk manajemen identitas terpusat."),
      bullet("Aktivasi TLS pada APISIX dengan sertifikat Let's Encrypt."),
      bullet("Integrasi HertzBeat alert ke Telegram bot untuk notifikasi real-time tim."),
      bullet("Penambahan WAF (Web Application Firewall) melalui plugin APISIX."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // BAB 6 — KESIMPULAN DAN REKOMENDASI
      // ════════════════════════════════════════════════════════════════
      h1("BAB 6 — KESIMPULAN DAN REKOMENDASI"),

      h2("6.1 Kesimpulan"),
      pj("Proyek ini berhasil merancang, mengimplementasikan, dan mengevaluasi arsitektur keamanan berlapis untuk Sistem Informasi Perpustakaan Digital menggunakan empat teknologi Apache Foundation. Berikut kesimpulan utama dari proyek ini:"),
      numbered("Ancaman keamanan utama pada Sistem Informasi Perpustakaan Digital teridentifikasi pada OSI Layer 5 (brute force, session hijacking), Layer 6 (data leakage, insecure headers), dan Layer 7 (broken access control, API abuse, downtime tidak terdeteksi)."),
      numbered("Apache APISIX berhasil menjadi gerbang keamanan terpusat yang efektif, menerapkan JWT authentication, rate limiting, dan security headers secara transparan tanpa modifikasi kode aplikasi."),
      numbered("Prinsip RBAC Apache Fortress berhasil diimplementasikan dengan memastikan setiap peran hanya dapat mengakses endpoint yang sesuai dengan hak aksesnya."),
      numbered("Apache SkyWalking memberikan visibilitas penuh terhadap alur request melalui distributed tracing, memudahkan investigasi insiden keamanan."),
      numbered("Apache HertzBeat sebagai pembeda kelompok terbukti memberikan nilai tambah signifikan melalui kemampuan mendeteksi degradasi layanan secara real-time dan memberikan alert otomatis."),
      numbered("Seluruh delapan skenario pengujian menghasilkan status Berhasil, membuktikan efektivitas arsitektur keamanan yang dirancang."),

      h2("6.2 Rekomendasi"),
      bullet("Menerapkan TLS/HTTPS penuh menggunakan sertifikat Let's Encrypt untuk mengamankan komunikasi Layer 6."),
      bullet("Mengintegrasikan Apache Fortress dengan OpenLDAP untuk manajemen identitas dan kebijakan akses terpusat."),
      bullet("Menambahkan WAF (Web Application Firewall) melalui plugin APISIX untuk melindungi dari serangan injection dan XSS."),
      bullet("Mengimplementasikan Multi-Factor Authentication (MFA) untuk akun admin dan pustakawan."),
      bullet("Mengintegrasikan alert HertzBeat ke Telegram dan email untuk notifikasi tim keamanan secara real-time."),
      bullet("Menambahkan centralized log management dengan Apache SkyWalking atau ELK Stack untuk audit trail yang komprehensif."),
      bullet("Melakukan penetration testing lanjutan menggunakan tools seperti OWASP ZAP atau Burp Suite."),
      bullet("Mengimplementasikan database persisten (PostgreSQL) dan enkripsi data at-rest untuk perlindungan Layer 6."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // DAFTAR PUSTAKA
      // ════════════════════════════════════════════════════════════════
      h1("Daftar Pustaka"),

      numbered("Apache Software Foundation. (2024). Apache APISIX Documentation. https://apisix.apache.org/docs/apisix/getting-started/"),
      numbered("Apache Software Foundation. (2024). Apache Fortress Documentation. https://directory.apache.org/fortress/"),
      numbered("Apache Software Foundation. (2024). Apache SkyWalking Documentation. https://skywalking.apache.org/docs/"),
      numbered("Apache Software Foundation. (2024). Apache HertzBeat Documentation. https://hertzbeat.apache.org/docs/"),
      numbered("OWASP Foundation. (2023). OWASP API Security Top 10. https://owasp.org/API-Security/"),
      numbered("OWASP Foundation. (2021). OWASP Top 10. https://owasp.org/Top10/"),
      numbered("Forouzan, B. A. (2013). Data Communications and Networking (5th ed.). McGraw-Hill."),
      numbered("Stallings, W. (2020). Network Security Essentials: Applications and Standards (6th ed.). Pearson."),
      numbered("RFC 7519 - JSON Web Token (JWT). https://tools.ietf.org/html/rfc7519"),
      numbered("Sandhu, R. S., Coyne, E. J., Feinstein, H. L., & Youman, C. E. (1996). Role-Based Access Control Models. IEEE Computer, 29(2), 38-47."),

      pageBreak(),

      // ════════════════════════════════════════════════════════════════
      // LAMPIRAN
      // ════════════════════════════════════════════════════════════════
      h1("Lampiran"),

      h2("Lampiran A — Struktur Direktori Proyek"),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [9026],
        rows: [new TableRow({ children: [new TableCell({
          borders, shading: { fill: "1E1E1E", type: ShadingType.CLEAR },
          margins: { top: 100, bottom: 100, left: 200, right: 200 },
          children: [
            new Paragraph({ children: [new TextRun({ text: "perpustakaan-uas/", font: "Courier New", size: 18, color: "9CDCFE", bold: true })] }),
            new Paragraph({ children: [new TextRun({ text: "├── app/", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   ├── app.py              ← Backend Flask API (RBAC Fortress)", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   ├── requirements.txt", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   └── Dockerfile", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "├── apisix/", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   ├── conf/config.yaml   ← Konfigurasi APISIX", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   └── setup-routes.sh   ← Script setup routes & plugin", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "├── hertzbeat/", font: "Courier New", size: 18, color: "9CDCFE" })] }),
            new Paragraph({ children: [new TextRun({ text: "│   └── application.yml   ← Konfigurasi HertzBeat", font: "Courier New", size: 18, color: "CE9178" })] }),
            new Paragraph({ children: [new TextRun({ text: "├── docker-compose.yml      ← Orchestrasi semua service", font: "Courier New", size: 18, color: "DCDCAA" })] }),
            new Paragraph({ children: [new TextRun({ text: "├── test-security.sh        ← Script pengujian otomatis", font: "Courier New", size: 18, color: "DCDCAA" })] }),
            new Paragraph({ children: [new TextRun({ text: "└── README.md               ← Panduan lengkap", font: "Courier New", size: 18, color: "6A9955" })] }),
          ]
        })] })]
      }),

      h2("Lampiran B — Akun Pengujian"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2000, 2000, 1500, 3526],
        rows: [
          new TableRow({ children: [headerCell("Username", 2000), headerCell("Password", 2000), headerCell("Role", 1500), headerCell("Hak Akses", 3526)] }),
          new TableRow({ children: [cell("admin"), cell("admin123"), cell("admin"), cell("Semua endpoint termasuk DELETE buku dan laporan")] }),
          new TableRow({ children: [cell("pustakawan"), cell("pustak123"), cell("pustakawan"), cell("CRUD buku + lihat semua peminjaman + laporan")] }),
          new TableRow({ children: [cell("anggota"), cell("anggota123"), cell("anggota"), cell("Lihat katalog + peminjaman milik sendiri saja")] }),
        ]
      }),

      h2("Lampiran C — Port dan Endpoint"),
      ...spacer(1),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [3000, 1500, 4526],
        rows: [
          new TableRow({ children: [headerCell("Layanan", 3000), headerCell("Port", 1500), headerCell("URL Akses", 4526)] }),
          new TableRow({ children: [cell("APISIX API Gateway"), cell("9080"), cell("http://localhost:9080")] }),
          new TableRow({ children: [cell("APISIX HTTPS"), cell("9443"), cell("https://localhost:9443")] }),
          new TableRow({ children: [cell("APISIX Admin API"), cell("9180"), cell("http://localhost:9180")] }),
          new TableRow({ children: [cell("SkyWalking Dashboard"), cell("8080"), cell("http://localhost:8080 (admin/admin)")] }),
          new TableRow({ children: [cell("HertzBeat Dashboard"), cell("1157"), cell("http://localhost:1157 (admin/hertzbeat)")] }),
        ]
      }),

    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("/mnt/user-data/outputs/Laporan_Proyek_Perpustakaan_Digital.docx", buffer);
  console.log("Laporan berhasil dibuat!");
});
