# Perbaikan v2.0.1 — Rapor Digital SD Online

Perbaikan atas temuan analisis v2.0 (2026-12-06). Basis: `rapordigital.zip` v2.0.0.
Versi paket: **2.0.1**. File yang diubah: `server.js`, `index.html`, `package.json`,
`package-lock.json`. File baru: `PERBAIKAN-v2.0.1.md` (ini), `.env.example`, `.dockerignore`.

## Yang diperbaiki

### 1. Finalisasi kini bisa dibuka lagi (temuan kritis 1)
- Endpoint baru `POST /api/unfinalize` — Admin saja, wajib `version` cocok, dicatat di
  `app_audit` sebagai `unfinalize`. Menolak bila periode tidak terkunci (409).
- `POST /api/finalize` kini menolak bila periode sudah terkunci (409 `already_finalized`).
- Dashboard: tombol **"Buka Kunci Periode"** muncul untuk Admin saat periode finalisasi,
  dan teks konfirmasi finalisasi menjelaskan bahwa Admin dapat membuka kunci lagi.
- Simpan (`POST /api/state`) tetap ditolak 423 selama finalisasi — integritas nilai terjaga,
  tapi tidak ada lagi jalan buntu: ganti semester bisa dilakukan setelah buka kunci.

### 2. Hash password tidak lagi bocor ke browser (temuan kritis 2)
- `GET /api/state` kini menghapus `pwHash`/`salt` semua guru KECUALI milik pengguna yang
  sedang login (milik sendiri masih diperlukan untuk login offline di perangkat itu).
  Sebelumnya Admin dan Kepsek menerima hash SEMUA guru.
- `POST /api/auth/password/change` tidak lagi mengembalikan `passwordHash`; hanya `passwordSalt`.
  Client menghitung hash baru sendiri (PBKDF2 `k2$`) dari salt tersebut.
- **Aturan baru yang menjaga reset tetap jalan:** field `pwHash`/`salt` yang HILANG dari state
  yang dikirim berarti "pertahankan hash lama di server"; string KOSONG (`""`) berarti
  "reset ke password default". Reset Password di Profile diubah memakai string kosong.
  Tanpa aturan ini, simpan Admin akan menimpa hash guru lain dengan hash default.
- Akun yang dibuat lewat Manus (tanpa password) tidak bisa lagi login lewat
  `/api/auth/password` (sebelumnya jatuh ke hash default).
- Akun `pending` ditolak 403 untuk semua API data (`/api/state`, finalisasi, unfinalize).

### 3. Bootstrap tidak lagi otomatis (temuan kritis 3)
- `onlineHydrate()` tidak lagi mem-bootstrap saat halaman dibuka. Bila database masih kosong,
  aplikasi berhenti di layar login dan menampilkan tombol Manus.
- Bootstrap hanya terjadi saat tombol **"Masuk dengan akun Manus (Admin)"** diklik, disertai
  dialog konfirmasi yang menyebut jumlah siswa/guru lokal — plus peringatan khusus bila data
  lokal masih kosong (0 siswa, 0 rombel).
- Server memvalidasi struktur state bootstrap lebih ketat (`settings`, `guru`, `siswa`, `rombel`
  harus ada).

### 4. Login Manus tidak otomatis jadi Admin (temuan 3.4)
- Variabel env baru `MANUS_ADMIN_OPENIDS` (daftar `openId`, dipisah koma). Bila diisi, hanya
  `openId` tersebut yang menjadi Admin; pengguna Manus lain dibuat dengan peran `pending`
  (tidak bisa membuka data apa pun sampai Admin mengaktifkan).
- Bila variabel tidak diisi, perilaku lama dipertahankan (pengguna Manus pertama = Admin)
  — isi variabel ini saat deploy produksi.

### 5. Backup sebagian diberi peringatan + localStorage tidak lagi ditimpa (temuan 3.5)
- Menu Backup & Restore menampilkan peringatan untuk non-Admin online: backup hanya berisi
  data dalam lingkup pengguna (jumlah siswa/mapel disebut), bukan seluruh sekolah.
- `saveLocal()` setelah login/hydrate online hanya dijalankan untuk Admin dan Kepsek
  (state utuh). Untuk Guru Mapel/Wali Kelas, salinan lokal lengkap di perangkat tidak lagi
  ditimpa state terfilter.

### 6. Login tidak lagi mengubah periode sekolah (temuan 3.6)
- Pilihan semester di layar masuk diabaikan pada mode online; periode mengikuti server.
- Dropdown Tahun/Semester di header: non-Admin ditolak (pesan "Periode hanya dapat diubah
  Admin"); Admin diminta konfirmasi karena mengubah periode SELURUH sekolah.

### 7. Pengamanan lain
- **File statis di-allowlist:** server hanya melayani `index.html`, `CARA-PAKAI.txt`,
  `PANDUAN-MIGRASI-v1.0-ke-v1.1.md`, `manus-routes.json`, `PERBAIKAN-v2.0.1.md`, dan
  folder `assets/`. `GET /server.js`, `/package.json`, `/.env` kini 404.
- **Rate limit login:** maks 10 percobaan password per IP per 10 menit, selebihnya 429.
  Login berhasil menghapus hitungan.
- **`syncUsers` tidak lagi menimpa akun lain:** pencocokan memakai `guru_id` dulu; username
  yang sudah dipakai guru lain tidak ditimpa dan tidak dibuat ganda (dilewati).
- `.dockerignore` baru (tidak menyalin `node_modules`, `.env`, `.git` ke image Docker).

## Pengujian (2026-12-06, mesin analisis — TANPA MySQL asli)

Server asli dijalankan dengan modul `mysql2` palsu in-memory (hanya untuk uji; tidak ikut
dalam paket ini). 39 pemeriksaan, **39 lulus, 0 gagal**, meliputi: allowlist file statis,
bootstrap (401 tanpa Manus, 400 state tak valid, 200, 409 kedua), login Manus owner/pending,
hash stripping (Admin & Kepsek tidak menerima hash guru lain; hash sendiri tetap ada),
lingkup guru (1 siswa/1 mapel/1 guru), Kepsek read-only 403, finalize → 423 → unfinalize →
simpan 200, unfinalize oleh guru 403, ganti password (tanpa hash di respons, password baru
berfungsi, lama ditolak), reset password Admin (kembali ke default), hash lama dipertahankan
saat Admin menyimpan, dan rate limit (429 setelah batas).
`node --check server.js` dan cek sintaks skrip `index.html` lolos.

Belum diuji: MySQL asli, login 22 guru sungguhan, dan uji di HP/PC Herman — tetap perlu
diuji sebelum produksi.

## Cara deploy

1. Salin isi zip ini ke server. Isi variabel env (lihat `.env.example`):
   `DATABASE_URL` (wajib), `PORT`, `MANUS_JWT_SECRET`, `MANUS_PROJECT_ID`,
   `MANUS_ADMIN_OPENIDS` (sangat dianjurkan — isi `openId` Manus Herman).
2. `npm ci --omit=dev` lalu `node server.js` (atau Docker: `docker build -t rapor-sd .`).
3. Buka aplikasi dari browser yang localStorage-nya berisi data rapor lengkap.
   Klik **"Masuk dengan akun Manus (Admin)"**, periksa angka siswa/guru di dialog, lalu
   konfirmasi bootstrap. JANGAN buka dari browser kosong sebelum bootstrap.
4. Minta semua guru mengganti password lewat Profile (password default masih password
   bersama yang lama — lihat "Yang belum diperbaiki" di bawah).
5. Backup JSON Admin berkala. Finalisasi hanya setelah semua nilai diperiksa; bila salah
   kunci, Admin dapat membuka kunci dari Dashboard.

## Yang belum diperbaiki (disengaja / butuh keputusan Herman)

- **Password default bersama belum diganti.** Verifier-nya (`h1$`, salt tetap) masih tertulis
  di kode dan sama untuk semua guru yang belum pernah ganti password. Setelah deploy,
  minta semua guru ganti password; password yang baru sudah PBKDF2 (`k2$`, 210.000 iterasi).
  Mengganti password default sendiri butuh keputusan nilai baru dari Herman.
- **`pinHash`/`pinSalt` masih dikirim ke client.** Sengaja dipertahankan: kunci PIN perangkat
  diperiksa di browser sebelum login, jadi verifier-nya harus ada di client. Pastikan PIN
  yang dipakai sudah berformat `k2$` (dibuat ulang setelah v1.1) dan minimal 6 digit.
- **Sesi tidak dicabut saat ganti password** (sesi lama 12 jam tetap berlaku) dan **audit
  hanya ditulis, belum bisa dilihat** dari aplikasi — keduanya perbaikan lanjutan.
- **Satu blob JSON** untuk seluruh data sekolah (tiap simpan menulis ulang semuanya) dan
  **tanpa token CSRF** (risiko praktis rendah karena body harus JSON) — tidak diubah di
  versi ini.
- **Login offline di perangkat Admin:** setelah sinkronisasi online, salinan lokal di
  perangkat Admin tidak lagi menyimpan hash guru lain, sehingga login offline sebagai guru
  lain di perangkat itu memakai password default. Login online tidak terpengaruh.
