#!/bin/bash
# ============================================================
# Setup APISIX Routes, Plugins, dan Upstream
# Jalankan setelah docker-compose up
# ============================================================

APISIX_ADMIN="http://localhost:9180"
ADMIN_KEY="edd1c9f034335f136f87ad84b625c8f1"

echo "================================================"
echo " Setup APISIX untuk Sistem Perpustakaan"
echo "================================================"

# Tunggu APISIX siap
echo "[1] Menunggu APISIX siap..."
sleep 5

# ----------------------------------------------------------
# Buat Upstream (backend Flask app)
# ----------------------------------------------------------
echo "[2] Membuat Upstream ke Flask App..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/upstreams/1" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "roundrobin",
    "nodes": {
      "perpustakaan-api:5000": 1
    },
    "name": "perpustakaan-backend",
    "desc": "Backend API Sistem Perpustakaan"
  }' | python3 -m json.tool
echo ""

# ----------------------------------------------------------
# Route 1: Login - PUBLIC (tidak butuh token)
# ----------------------------------------------------------
echo "[3] Membuat Route: Login (public)..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/routes/1" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "login-route",
    "uri": "/api/login",
    "methods": ["POST"],
    "upstream_id": "1",
    "plugins": {
      "cors": {
        "allow_origins": "*",
        "allow_methods": "GET,POST,PUT,DELETE,OPTIONS",
        "allow_headers": "Content-Type,Authorization"
      },
      "limit-req": {
        "rate": 5,
        "burst": 2,
        "rejected_code": 429,
        "key": "remote_addr",
        "key_type": "var"
      },
      "response-rewrite": {
        "headers": {
          "set": {
            "X-Security-Policy": "perpustakaan-v1"
          }
        }
      }
    }
  }' | python3 -m json.tool
echo ""

# ----------------------------------------------------------
# Route 2: Semua API /api/* - Butuh JWT
# ----------------------------------------------------------
echo "[4] Membuat Route: API Protected (JWT required)..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/routes/2" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "api-protected",
    "uri": "/api/*",
    "methods": ["GET", "POST", "PUT", "DELETE"],
    "upstream_id": "1",
    "plugins": {
      "cors": {
        "allow_origins": "*",
        "allow_methods": "GET,POST,PUT,DELETE,OPTIONS",
        "allow_headers": "Content-Type,Authorization"
      },
      "jwt-auth": {},
      "limit-count": {
        "count": 60,
        "time_window": 60,
        "rejected_code": 429,
        "key": "remote_addr"
      },
      "ip-restriction": {
        "whitelist": ["0.0.0.0/0"]
      },
      "response-rewrite": {
        "headers": {
          "set": {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "X-XSS-Protection": "1; mode=block"
          }
        }
      },
      "prometheus": {}
    }
  }' | python3 -m json.tool
echo ""

# ----------------------------------------------------------
# Route 2b: OPTIONS preflight untuk /api/* - TANPA JWT
# (browser mengirim OPTIONS sebelum request asli; ini harus
#  diizinkan tanpa token agar CORS preflight tidak gagal)
# ----------------------------------------------------------
echo "[4b] Membuat Route: CORS Preflight (OPTIONS, no auth)..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/routes/4" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "api-preflight",
    "uri": "/api/*",
    "methods": ["OPTIONS"],
    "upstream_id": "1",
    "plugins": {
      "cors": {
        "allow_origins": "*",
        "allow_methods": "GET,POST,PUT,DELETE,OPTIONS",
        "allow_headers": "Content-Type,Authorization"
      }
    }
  }' | python3 -m json.tool
echo ""

# ----------------------------------------------------------
# Route login: tambahkan CORS juga
# ----------------------------------------------------------

# ----------------------------------------------------------
# Route 3: Health check (public)
# ----------------------------------------------------------
echo "[5] Membuat Route: Health Check..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/routes/3" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "health-route",
    "uri": "/health",
    "methods": ["GET"],
    "upstream_id": "1"
  }' | python3 -m json.tool
echo ""

# ----------------------------------------------------------
# Buat Consumer JWT untuk testing
# ----------------------------------------------------------
echo "[6] Membuat Consumer dengan JWT credential..."
curl -s -X PUT "$APISIX_ADMIN/apisix/admin/consumers/user-app" \
  -H "X-API-KEY: $ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user-app",
    "plugins": {
      "jwt-auth": {
        "key": "perpustakaan-key",
        "secret": "perpustakaan-secret-2024"
      }
    }
  }' | python3 -m json.tool
echo ""

echo "================================================"
echo " Setup APISIX SELESAI!"
echo ""
echo " Endpoints tersedia:"
echo "   POST http://localhost:9080/api/login"
echo "   GET  http://localhost:9080/api/buku"
echo "   GET  http://localhost:9080/api/peminjaman"
echo "   GET  http://localhost:9080/api/laporan"
echo "   GET  http://localhost:9080/health"
echo ""
echo " Dashboard APISIX: http://localhost:9080"
echo "================================================"
