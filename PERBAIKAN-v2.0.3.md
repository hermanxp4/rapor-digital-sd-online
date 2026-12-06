# PERBAIKAN v2.0.3 (2026-12-06)

Perubahan tunggal, atas permintaan Herman: tombol **"Masuk dengan akun Manus (Admin)"** dihapus dari layar login.

## Yang diubah (index.html)
- Baris tombol `#btnLoginManus` di form login dihapus.
- Handler klik tombol itu dihapus (login via Manus + alur bootstrap lewat tombol).
- Baris di `init()` yang memunculkan tombol saat online (`bm.hidden = !ONLINE.server`) dihapus.
- Setelah perubahan: tidak ada lagi teks "Manus" di `index.html` (0 referensi).

## Yang TIDAK berubah
- Login username + password (herman, guru, wali, kepsek) tetap sama.
- Rute server `/api/auth/platform` di `server.js` masih ada, tapi tidak lagi bisa dijangkau dari tampilan (tidak ada tombolnya). Akses Manus tetap dibatasi allowlist `MANUS_ADMIN_OPENIDS` dari v2.0.1.
- Database online sudah ter-bootstrap (configured), jadi alur "Buat Database Awal (Admin)" lewat tombol sudah tidak diperlukan lagi. Kalau suatu hari database Railway dihapus total dan perlu bootstrap ulang, jalurnya via API langsung dengan `X-Bootstrap-Token` (bukan lewat tombol).

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub (repo hermanxp4/rapor-digital-sd-online); Railway redeploy otomatis.
- Verifikasi: buka URL Railway, layar login hanya menampilkan Username, Password, dan tombol Masuk — tanpa tombol Manus.
