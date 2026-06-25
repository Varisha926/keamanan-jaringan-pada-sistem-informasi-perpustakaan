"""
Sistem Informasi Perpustakaan Digital
Aplikasi API sederhana sebagai simulasi backend
"""
from flask import Flask, jsonify, request
import jwt
import datetime
import functools

app = Flask(__name__)
SECRET_KEY = "perpustakaan-secret-2024"

# CORS sederhana — supaya frontend (port 8081) bisa memanggil API
# yang diteruskan lewat APISIX (port 9080)
@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    return response

@app.route("/api/<path:path>", methods=["OPTIONS"])
@app.route("/api/", methods=["OPTIONS"])
def handle_options(path=""):
    return "", 200

# Dummy users database
USERS = {
    "admin":      {"password": "admin123",   "role": "admin"},
    "pustakawan": {"password": "pustak123",  "role": "pustakawan"},
    "anggota":    {"password": "anggota123", "role": "anggota"},
}

# Dummy books database
BOOKS = [
    {"id": 1, "judul": "Pemrograman Python",   "stok": 3, "status": "tersedia"},
    {"id": 2, "judul": "Jaringan Komputer",     "stok": 0, "status": "dipinjam"},
    {"id": 3, "judul": "Basis Data Modern",     "stok": 2, "status": "tersedia"},
    {"id": 4, "judul": "Keamanan Informasi",    "stok": 1, "status": "tersedia"},
    {"id": 5, "judul": "Sistem Operasi Linux",  "stok": 0, "status": "dipinjam"},
]

# Dummy loans database
LOANS = [
    {"id": 1, "user": "anggota", "book_id": 2, "tanggal": "2024-01-10", "status": "dipinjam"},
    {"id": 2, "user": "anggota", "book_id": 5, "tanggal": "2024-01-12", "status": "dipinjam"},
]

def token_required(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        if not token:
            return jsonify({"error": "Token tidak ada"}), 401
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            request.user = payload
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token sudah kadaluarsa"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Token tidak valid"}), 401
        return f(*args, **kwargs)
    return decorated

def role_required(*roles):
    def decorator(f):
        @functools.wraps(f)
        def decorated(*args, **kwargs):
            if request.user.get("role") not in roles:
                return jsonify({
                    "error": "Akses ditolak",
                    "required_role": list(roles),
                    "your_role": request.user.get("role")
                }), 403
            return f(*args, **kwargs)
        return decorated
    return decorator

# ==================== AUTH ====================

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    username = data.get("username", "")
    password = data.get("password", "")

    user = USERS.get(username)
    if not user or user["password"] != password:
        return jsonify({"error": "Username atau password salah"}), 401

    payload = {
        "sub": username,
        "role": user["role"],
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=1),
        "iat": datetime.datetime.utcnow(),
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    return jsonify({
        "token": token,
        "user": username,
        "role": user["role"],
        "expires_in": "1 jam"
    })

@app.route("/api/profile", methods=["GET"])
@token_required
def profile():
    return jsonify({
        "user": request.user.get("sub"),
        "role": request.user.get("role"),
        "message": "Profil berhasil diambil"
    })

# ==================== BOOKS ====================

@app.route("/api/buku", methods=["GET"])
@token_required
def get_books():
    """Semua role bisa melihat daftar buku"""
    return jsonify({"data": BOOKS, "total": len(BOOKS)})

@app.route("/api/buku/<int:book_id>", methods=["GET"])
@token_required
def get_book(book_id):
    book = next((b for b in BOOKS if b["id"] == book_id), None)
    if not book:
        return jsonify({"error": "Buku tidak ditemukan"}), 404
    return jsonify(book)

@app.route("/api/buku", methods=["POST"])
@token_required
@role_required("admin", "pustakawan")
def add_book():
    """Hanya admin dan pustakawan yang bisa menambah buku"""
    data = request.get_json() or {}
    new_book = {
        "id": len(BOOKS) + 1,
        "judul": data.get("judul", ""),
        "stok": data.get("stok", 0),
        "status": "tersedia"
    }
    BOOKS.append(new_book)
    return jsonify({"message": "Buku berhasil ditambahkan", "data": new_book}), 201

@app.route("/api/buku/<int:book_id>", methods=["DELETE"])
@token_required
@role_required("admin")
def delete_book(book_id):
    """Hanya admin yang bisa menghapus buku"""
    global BOOKS
    original_len = len(BOOKS)
    BOOKS = [b for b in BOOKS if b["id"] != book_id]
    if len(BOOKS) == original_len:
        return jsonify({"error": "Buku tidak ditemukan"}), 404
    return jsonify({"message": f"Buku {book_id} berhasil dihapus"})

# ==================== LOANS ====================

@app.route("/api/peminjaman", methods=["GET"])
@token_required
def get_loans():
    role = request.user.get("role")
    user = request.user.get("sub")
    if role == "anggota":
        # Anggota hanya bisa lihat peminjaman miliknya sendiri
        filtered = [l for l in LOANS if l["user"] == user]
        return jsonify({"data": filtered})
    # Admin & pustakawan bisa lihat semua
    return jsonify({"data": LOANS, "total": len(LOANS)})

@app.route("/api/peminjaman", methods=["POST"])
@token_required
@role_required("anggota", "pustakawan", "admin")
def create_loan():
    data = request.get_json() or {}
    book_id = data.get("book_id")
    book = next((b for b in BOOKS if b["id"] == book_id), None)
    if not book:
        return jsonify({"error": "Buku tidak ditemukan"}), 404
    if book["stok"] == 0:
        return jsonify({"error": "Stok buku habis"}), 400
    loan = {
        "id": len(LOANS) + 1,
        "user": request.user.get("sub"),
        "book_id": book_id,
        "tanggal": datetime.date.today().isoformat(),
        "status": "dipinjam"
    }
    LOANS.append(loan)
    return jsonify({"message": "Peminjaman berhasil", "data": loan}), 201

@app.route("/api/laporan", methods=["GET"])
@token_required
@role_required("admin", "pustakawan")
def laporan():
    """Laporan hanya untuk admin/pustakawan"""
    return jsonify({
        "total_buku": len(BOOKS),
        "total_peminjaman": len(LOANS),
        "dipinjam": len([l for l in LOANS if l["status"] == "dipinjam"]),
        "generated_by": request.user.get("sub"),
        "generated_at": datetime.datetime.now().isoformat()
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "perpustakaan-api"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
