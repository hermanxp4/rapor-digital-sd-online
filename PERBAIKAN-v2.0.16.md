# PERBAIKAN v2.0.16 — Indikator "Memuat data…" saat aplikasi dibuka

Murni klien: `server.js` TIDAK berubah (byte-identik dengan v2.0.14/2.0.15).

## Latar
Setiap kali aplikasi online dibuka, layar awal tampil kosong: menu kiri
kosong, isi putih kosong, dropdown Tahun Pelajaran kosong. Penyebabnya
ada di `init()`: `await onlineHydrate()` (3 permintaan berurutan —
`/api/online/status` → `/api/auth/me` → `/api/state`) berjalan SEBELUM
`buildMenu(); syncCtx(); render();`, tanpa indikator apa pun. Nilai
yang terlihat di tangkapan layar (nama Herman, judul, semester) adalah
nilai bawaan statis di HTML, bukan data yang sudah dimuat — makanya
kotak Tahun tetap kosong. Di Railway trial, server yang lama idle perlu
waktu bangun, sehingga layar kosong itu terasa lama. Bukan regresi
v2.0.15 (jalur boot tidak diubah di sana); perilaku ini sudah ada sejak
dulu.

## Perubahan (hanya ini)
- `<section id="view"></section>` di HTML statis kini berisi blok
  memuat: spinner + **"Memuat data…"** + "Menghubungkan ke server,
  mohon tunggu sebentar." `render()` mengganti isi `#view`, jadi
  tulisan hilang otomatis begitu aplikasi selesai dimuat.
- `<nav id="menu">` di HTML statis kini berisi penanda muted
  "Memuat menu…". `buildMenu()` mengganti isi nav, jadi hilang
  otomatis.
- CSS minimal baru (variabel tema yang sudah ada): `.memuat-awal`
  (tengah, padding, warna `var(--navy)`), `.memuat-spinner`
  (lingkaran 34px, border `var(--line)`, ujung atas `var(--navy)`,
  animasi putar `putarMemuat` 0,8 detik). Tidak ada gaya spinner
  sebelumnya di berkas, jadi dibuat baru.
- Versi naik ke 2.0.16 (`APP_VERSION` dan `package.json`).

## Yang TIDAK berubah
- Logika `init()`/`onlineHydrate()` tidak diubah; tidak ada timeout
  baru; tidak ada perubahan perilaku lain (login, peran, data,
  Cetak Massal, Kokurikuler, tema, rapor).

## Batasan jujur
- Bila server tidak merespons sama sekali, tulisan "Memuat data…"
  tetap tampil — itu perilaku yang benar, karena aplikasi memang
  masih menunggu. Tidak ada batas waktu: `onlineHydrate()` tetap
  menunggu jawaban server seperti sebelumnya.

## Pengujian (headless, puppeteer; masuk lewat session, tanpa password)
- Skrip utama: `node --check` lolos.
- Suite `rapor-v215-diff/verify-v216.js` (file:// + fetch `/api/online/status`
  ditahan ~4 detik lewat `evaluateOnNewDocument` — HTTP localhost
  tidak bisa dijangkau chromium sandbox, jadi tanpa http.server):
  **9 lulus, 0 gagal** — saat menunggu (~1 dtk) `#view` berisi
  "Memuat data…", nav berisi "Memuat menu…", spinner ada; setelah
  hidrasi layar masuk tampil dan tulisan memuat hilang dari DOM,
  menu terisi; regresi muat penuh (session + muatDemo): dashboard
  tampil, tulisan memuat hilang, tombol "Cetak Massal (Satu PDF)"
  dan kartu "INPUT NILAI KOKURIKULER" tetap ada.
  (Satu asersi uji sempat salah — memeriksa kata "Dashboard" di isi
  view, padahal judul itu hanya label menu; diperbaiki ke
  "Peserta Didik" + `render()` ulang setelah `muatDemo()`.)
- Kontrol negatif (suite yang sama terhadap v2.0.15): **6 lulus,
  3 gagal** — yang gagal tepat 3 asersi indikator baru (`#view`
  kosong, nav kosong, tanpa spinner saat menunggu); yang lulus
  perilaku lama (layar masuk, dashboard, massal, kokurikuler).
- SHA-256 `index.html` v2.0.16:
  `25437ee7b03bdf2160916f7393f0cc14d6c46f175502cd35b212db0f4b751cbc`
- File yang diubah: `index.html`, `package.json` (versi 2.0.16),
  ditambah dokumen ini.
