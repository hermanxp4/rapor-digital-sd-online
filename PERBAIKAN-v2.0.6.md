# PERBAIKAN v2.0.6 (2026-12-06)

Fitur baru atas permintaan Herman: menu **Tentang**.

## Yang ditambahkan (index.html saja; server.js tidak berubah)
- Entri menu "Tentang" di sidebar, setelah "Backup & Restore JSON",
  dengan ikon info (lingkaran + huruf i). Menu ini TIDAK masuk
  `MENU_ADMIN`, jadi terlihat untuk semua peran (Admin, Kepala Sekolah,
  Wali Kelas, Guru Mapel).
- Halaman `VIEWS.tentang`: nama aplikasi (Aplikasi e-Rapor SD —
  Laporan Hasil Belajar Jenjang SD, Kurikulum Merdeka), Versi 2026.1
  beserta nomor build aplikasi (`APP_VERSION`, saat ini 2.0.6), nama
  sekolah, Tahun Pelajaran + Semester aktif, dan pengguna yang sedang
  login beserta perannya — semuanya dibaca dari data aplikasi, bukan
  teks mati. Kredit di bawah halaman: "Powered By Hermanxp" (sesuai
  permintaan Herman).
- Konstanta `APP_VERSION="2.0.6"` di dekat daftar menu; nomor build
  yang tampil di halaman Tentang mengikuti versi ini, supaya Herman
  bisa memastikan build yang sedang berjalan dari dalam aplikasi.

## Uji
- `node --check` script utama index.html lolos.
- Menu "tentang" ada di `MENU` dan tidak ada di `MENU_ADMIN`
  (terlihat semua peran); `go("tentang")` memakai `VIEWS.tentang`
  yang sudah didefinisikan.
- Uji tampilan headless (render halaman Tentang untuk Admin dan Guru
  Mapel) dilakukan pada build offline v2.0.6.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka aplikasi, di sidebar paling bawah ada menu
  "Tentang" — isinya versi, sekolah, periode aktif, dan di bawah ada
  tulisan "Powered By Hermanxp".

## Gaya tombol Tentang (tambahan, versi yang sama)
Tombol "Tentang" dibuat menonjol dari menu lain sesuai permintaan
Herman ("bagus dan keren ya modern"): pill dengan gradasi emas ke
oranye, teks tebal warna cokelat gelap, bayangan menyala, dan efek
naik sedikit saat disentuh/diarahkan. Kelas `tentang-btn` dipasang
di `buildMenu()` khusus untuk menu Tentang; saat halaman Tentang
aktif, gradasinya tetap dipertahankan.
