# Perbaikan v2.0.18 — Kartu "Online" di Dashboard Admin + Menu "Data Pengguna"

Tanggal: 2026-12-10. Sumber: `rapor-v217-fixed/` (v2.0.17) → `rapor-v218-fixed/`.

## ⚠️ PENTING SAAT DEPLOY: UNGGAH `server.js` JUGA

Tidak seperti v2.0.15–v2.0.17 yang hanya mengubah `index.html`, **v2.0.18 mengubah `server.js`**
(tabel baru `app_presence` + 3 endpoint baru). Deploy HARUS mengunggah `server.js` bersama
`index.html` dan `package.json`. Bila hanya `index.html` yang diunggah, kartu Online akan
menampilkan "—" dan menu Data Pengguna akan menampilkan "Gagal memuat data pengguna dari
server." karena endpoint belum ada di server yang sedang berjalan.

## Latar

Dashboard Admin e-Rapor resmi punya kartu "Online" (jumlah pengguna yang sedang online;
contoh di tangkapan layar Herman: 11). Aplikasi kita belum punya kartu itu. Herman
menyetujui penambahannya, lalu memilih menu "Data Pengguna" baru seperti e-Rapor resmi
(BUKAN sekadar kolom di Data Guru). Menu ini baru; sebelumnya data pengguna hanya ada di
Data Guru + Profile → Reset Password Pengguna.

## 1. Arti "Online" = aktif dalam 5 menit terakhir

"Online" BUKAN sesi login 12 jam (itu terlalu longgar). Seorang pengguna dihitung online
bila ada heartbeat-nya dalam 5 menit terakhir. Heartbeat dikirim klien setiap 120 detik
selama tab terbuka dan pengguna sudah login online (timer tunggal; tidak dikirim bila
offline/tidak login; tidak mengganggu alur simpan).

## 2. Server (`server.js` — berubah, pertama kali sejak v2.0.14)

- Tabel baru **`app_presence`** (dibuat dengan `CREATE TABLE IF NOT EXISTS` di `initDb()`;
  tanpa ALTER pada tabel lama): `user_id` (kunci), `display_name`, `role`, `ip`, `last_seen`
  DATETIME. Struktur `app_sessions` / `app_state` / `app_users` tidak diubah.
- `POST /api/online/heartbeat` (butuh login; semua peran boleh): upsert baris presence
  pengguna itu (nama + role dari sesi, `last_seen` = sekarang, IP dari entri pertama
  `x-forwarded-for` bila ada, bila tidak alamat socket — aplikasi berjalan di belakang
  proxy Railway). Di handler ini juga dihapus baris presence yang `last_seen`-nya lebih
  dari 1 hari (pembersihan ringan).
- `GET /api/online/users` — HANYA Admin (peran lain 403). Mengembalikan jumlah + daftar
  pengguna dengan `last_seen` dalam 5 menit terakhir (nama, peran, lastSeen), diurutkan
  berdasarkan nama.
- `GET /api/admin/users` — HANYA Admin (peran lain 403). Mengembalikan daftar pengguna:
  username, nama, level/peran, statusAktif, loginTerakhir (atau null), ip (atau null),
  online (boolean dari presence 5 menit). `loginTerakhir` dari `MAX(app_sessions.created_at)`
  per user.
- Endpoint lain dan aturan peran yang sudah ada tidak diubah.

## 3. Kartu "Online" di Dashboard (Admin saja)

- Di bagian Rekap Data pada Dashboard, hanya bila `S.role==="admin"` (wali/guru/kepsek
  tidak melihat kartu ini). Menampilkan jumlah besar + daftar nama dan peran pengguna
  online di bawahnya (maks 20 nama, tambah "+N lagi" bila lebih).
- Data diambil saat Dashboard digambar + disegarkan tiap 60 detik selama Dashboard tampil
  (timer tunggal yang di-reset tiap kali render, supaya tidak bocor).
- Bila pengambilan gagal (mis. server tidur), kartu menampilkan "—" dan dashboard tetap
  berfungsi.
- Mode offline (berkas offline tanpa server): kartu menampilkan **"1 (perangkat ini)"**,
  tanpa panggilan fetch ke `/api/`.

## 4. Menu "Data Pengguna" (sidebar, Admin saja)

Mengikuti pola `buildMenu` yang sudah ada (`MENU_ADMIN` + entri `MENU`). Kepsek pun
diblokir (guard "Menu Ini Hanya untuk Admin") — berbeda dari menu admin lain yang masih
bisa dibuka kepsek untuk memantau — karena halaman ini berisi data akun login.

Halaman menampilkan tombol **Tambah Pengguna** + **Generate Semua Pengguna**, tab
Semua / Administrator / Guru Mapel / Wali Kelas / Kepala Sekolah (dengan hitungan),
kotak Search (memfilter berdasarkan username/nama), tombol Unduh CSV + Cetak, dan tabel
dengan kolom: **No, Username, Nama Pengguna, Level, Status Aktif, Login Terakhir, IP,
Status Online, Opsi**.

### Penyesuaian dengan model data kita (jangan mengada-ada)

- **TANPA kolom e-mail**: pengguna kita tidak punya alamat e-mail. Tidak ada alamat
  e-mail yang dibuat.
- **TANPA tab Siswa**: siswa tidak login ke aplikasi kita. Tab mengikuti peran yang ada
  di kode: admin, guru, wali, kepsek.
- **Status Aktif**: dibaca dari `app_users` (pengguna yang tercatat di sana = Aktif;
  kolom `active` dipakai bila ada).
- **Login Terakhir**: sesi masuk terakhir pengguna dari `app_sessions`
  (`MAX(created_at)` per user); "—" bila belum pernah login.
- **IP**: IP aktivitas terakhir yang tercatat saat heartbeat (entri pertama
  `x-forwarded-for`, bila tidak alamat socket); "—" bila tidak ada.
- **Status Online**: dari `app_presence` yang sama dengan kartu dashboard (aktif dalam
  5 menit terakhir).
- **Tambah Pengguna**: memakai ulang jalur yang sudah ada — pengguna login dibuat dari
  record guru di Data Guru (server `syncUsers()` membuat akun `app_users` dari `S.guru`
  pada setiap simpan). Formulir minimal (nama, username, peran) menambahkan record guru
  baru dengan password default (hashing PBKDF2 `k2$` yang sama); username duplikat
  ditolak; tidak pernah mereset password pengguna yang sudah ada.
- **Generate Semua Pengguna**: memastikan semua guru di Data Guru punya akun login —
  memakai ulang `syncUsers()` server (online: cukup `save()`) / `imporGuruSeed()` +
  `save()` (offline). Hanya membuat akun yang belum ada; akun yang sudah ada tidak
  disentuh; dijalankan dua kali tidak menambah apa-apa (idempoten).
- **Opsi**: Reset Password (memakai ulang alur Profile → Reset Password Pengguna:
  `pwHash=""`, `salt=""` = kembali ke password default) dan Ubah Peran (membuka
  formulir Data Guru yang sudah ada — satu-satunya jalur permanen mengubah peran;
  aturan yang ada tetap berlaku: wali/guru tidak bisa mengubah perannya sendiri).
  Untuk akun tanpa record guru (mis. akun platform/Manus): Opsi menampilkan "—".
- **Ekspor**: memakai ulang helper yang sudah ada (`toCSV`/`downloadFile` untuk CSV;
  `printArea` + `window.print()` untuk Cetak). Tidak ada pustaka baru.
- **Mode offline**: menu menampilkan daftar pengguna lokal (dari state localStorage)
  dengan Status Online (pengguna sesi saat ini = Online), IP dan Login Terakhir "—";
  tanpa panggilan fetch ke `/api/`.

## Yang TIDAK berubah

Peran lain, endpoint lama (login, `/api/state`, `/api/online/status`), format rapor,
tema, Input Nilai, Cetak Massal, Kokurikuler, dan "Memuat data…" — semuanya tetap.

## Batasan jujur

- Hitungan Online hanya setepat heartbeat terakhir: pengguna yang menutup tab tanpa
  heartbeat bisa tetap terhitung sampai 5 menit.
- IP yang tampil adalah IP aktivitas terakhir yang tercatat, bukan IP "saat ini" secara
  langsung; pengguna yang belum pernah heartbeat tidak punya IP.
- Generate Semua Pengguna memerlukan periode tidak terkunci, seperti simpan lainnya
  (bila periode difinalisasi, simpan ditolak seperti biasa).
- Akun login dibuat server dari record guru; pengguna yang hanya ada sebagai record
  guru tanpa akun (belum pernah disimpan ke server) tampil dengan Login Terakhir "—".

## Bug yang ditemukan saat verifikasi (sudah diperbaiki)

`muatPenggunaServer()` tidak pernah mengubah `DATA_PENGGUNA.memuat` menjadi `false`
(hanya jalur lokal `daftarPenggunaLokal()` yang melakukannya), sehingga tabel Data
Pengguna dalam mode online selalu stuck pada tulisan "Memuat data pengguna…" — padahal
datanya sudah diterima server. Perbaikan: `muatDataPengguna()` kini mengatur
`DATA_PENGGUNA.memuat=false` sebelum menggambar tabel, untuk kedua jalur (online dan
lokal). Ditemukan oleh `verify-v218.js` (tabel online kosong) dan diperbaiki sebelum
laporan ini ditulis; skrip patch `fix-v218.py` sudah diperbarui dengan perbaikan yang
sama.

## Verifikasi

- `node --check server.js` OK; skrip utama lolos (diparse lewat `new Function`).
- **Harness server** `~/workspace/rapor-v20-test/test-server.js`: **85 lulus, 0 gagal**
  (53 pemeriksaan lama tetap lulus + 32 baru: heartbeat tanpa login 401; heartbeat
  admin/guru/wali/kepsek 200; `/api/online/users` admin = 1 lalu 4 pengguna; heartbeat
  kedua tetap 4 (upsert, bukan duplikat); IP `X-Forwarded-For` tercatat
  `203.0.113.99`; guru/wali/kepsek 403 di kedua endpoint admin; `/api/admin/users`
  admin = 6 pengguna (seed `herman` lastLogin null + offline; `manus:owner-1` lastLogin
  terisi + online + IP XFF; `gurumapel` lastLogin terisi + online); tambah guru baru
  `ujibaru` lewat simpan state → 7 pengguna (aktif, belum login); simpan lagi → tetap
  7 (Generate idempoten); login `ujibaru` password salah → 401; server kedua dengan
  `FAKE_PRESENCE_AGE_MIN=6`: heartbeat berumur 6 menit TIDAK terhitung (count 0),
  pengguna tua online=false tapi IP tetap tercatat; rate limit tetap 10×401 lalu 429).
- **Klien headless** `~/workspace/rapor-v215-diff/verify-v218.js` (puppeteer-core +
  hatch-chromium-sandbox, stub fetch): **34 lulus, 0 gagal** — kartu Online Admin
  (jumlah 2 + nama Herman/Nazira), heartbeat terkirim, endpoint gagal → "—" lalu
  pulih → 2, wali tidak melihat kartu/menu + guard Admin, tabel Data Pengguna (kolom
  benar, 5 baris, Herman Online + IP + Login Terakhir terisi, Eka "—"/Offline,
  pending "Belum Diaktifkan" + Opsi "—"), Search "nazira" → 1 baris, tab Wali Kelas
  → 1 baris, Tambah Pengguna (record baru + tampil di tabel), username duplikat
  ditolak, Generate dua kali idempoten, Reset Password (hash dikosongkan), Ubah Peran
  (Eka → wali), regresi Kokurikuler (Senam 1 kolom, Sekolahku Bersih 2 kolom),
  Cetak Massal "6 rapor dalam 1 PDF", kartu offline "1 (perangkat ini)",
  "Memuat data…" hilang setelah render, dan pemeriksaan struktur offline (tidak ada
  baris baru di luar blok fungsi online yang memakai token ONLINE/fetch/endpoint).
- **Kontrol negatif vs v2.0.17**: klien **11 lulus / 23 gagal** — yang lulus hanya fitur
  lama (login, kegiatan, Kokurikuler, Cetak Massal, "Memuat data…"); semua pemeriksaan
  fitur baru gagal (tidak ada kartu, tidak ada menu, tidak ada endpoint). Server
  v2.0.17 dengan sesi admin yang valid: ketiga endpoint baru mengembalikan **404**
  (`/api/online/heartbeat`, `/api/online/users`, `/api/admin/users`).

## SHA-256 (v2.0.18)

- `index.html`: `7bb7e3dba3878023ad7388601160cd58e0db35eb75fdad59b86f5bdc801c6c15`
- `server.js`: `98af10330e6bd99f5fbeeab00e72c3ab6c5bc2b4e8dca0e71253c2acfd274e64`
- `APP_VERSION="2.0.18"`, `package.json` version `"2.0.18"`.

## Catatan untuk offline twin (nanti)

- Ketiga fungsi fetch baru (`kirimDenyut`, `muatPenggunaAktif`, `muatPenggunaServer`)
  hidup di dalam blok fungsi online yang dihapus `build-offline.py` langkah 5, jadi
  otomatis terhapus; pemeriksaan struktur di atas membuktikan tidak ada baris baru di
  luar blok itu yang memakai token ONLINE/fetch/endpoint.
- Anchor `lakukanKeluar` berubah (kini juga menghentikan timer denyut + mereset HADIR)
  — langkah 10 builder harus memakai anchor baru.
- Suite offline perlu Bagian 18: kartu "1 (perangkat ini)", menu Data Pengguna lokal
  (Login Terakhir/IP "—", pengguna sesi Online), Tambah/Generate/Reset/Ubah Peran
  lokal, plus kontrol negatif vs offline v2.0.17.
