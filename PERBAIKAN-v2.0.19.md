# Perbaikan v2.0.19 — Hitungan Tab Halaman Data Pengguna

Tanggal: 2026-12-10. Sumber: `rapor-v218-fixed/` (v2.0.18) → `rapor-v219-fixed/`.

## ⚠️ CATATAN DEPLOY: `server.js` TIDAK PERLU DIUNGGAH

Tidak seperti v2.0.18, versi ini **tidak mengubah `server.js`** (tetap
SHA-256 `98af1033…`, sama seperti v2.0.18). Deploy cukup mengunggah
`index.html`, `package.json`, dan `PERBAIKAN-v2.0.19.md`.

## Latar

Saat verifikasi live v2.0.18, halaman Data Pengguna menampilkan tabel
dengan benar ("Menampilkan 22 dari 22 pengguna"), tetapi angka di tab
peran semuanya (0): "Semua (0)", "Administrator (0)", "Guru Mapel
(0)", "Wali Kelas (0)", "Kepala Sekolah (0)".

## Akar penyebab

Toolbar tab digambar **sekali** saat `VIEWS.pengguna` berjalan — saat
itu `DATA_PENGGUNA.list` masih kosong, karena daftar pengguna baru
dimuat sesudahnya secara asinkron (`BINDS.pengguna` →
`muatDataPengguna()` → `muatPenggunaServer()`). `gambarTabelPengguna()`
hanya menggambar ulang `#tblPenggunaWrap` (tabel) dan menggeser class
`ghost` pada tombol tab; ia tidak pernah menulis ulang teks hitungan
tab. Akibatnya hitungan macet di (0) selamanya, sementara tabelnya
benar karena digambar ulang setelah daftar dimuat. Ini kelas bug yang
sama dengan bug `memuat` yang diperbaiki di v2.0.18: elemen yang
berada di luar wrapper yang digambar ulang.

## Perbaikan (hanya `index.html`)

1. Toolbar tab di `VIEWS.pengguna` diberi `id="tabsPenggunaWrap"`.
2. `gambarTabelPengguna()` kini juga menggambar ulang toolbar tab dari
   `tabPenggunaHTML()` — hitungannya dihitung dari daftar pengguna
   yang sudah dimuat — dan memasang ulang pengait klik tab lewat
   helper baru `kawatTabPengguna()` (tombol lama dibuang saat
   `innerHTML` diganti, jadi pengaitnya harus dipasang ulang di
   sini).
3. `BINDS.pengguna` memakai `kawatTabPengguna()` yang sama, bukan
   pengaitan sebaris seperti sebelumnya.

Hitungan tab selalu sama dengan daftar yang dimuat: Semua = jumlah
semua pengguna; tiap tab peran = jumlah pengguna dengan peran itu.
Hitungan diperbarui setiap kali daftar dimuat ulang — termasuk setelah
Tambah Pengguna, Generate Semua Pengguna, dan ganti tab. Kotak Search
tidak mengubah hitungan tab (hitungan memakai daftar penuh, seperti
e-Rapor resmi; yang berubah oleh Search hanya baris yang ditampilkan
dan kalimat "Menampilkan X dari N pengguna").

## Yang tidak berubah

Filter tab, Search, Tambah Pengguna, Generate, Reset Password, Ubah
Peran, kartu Online di Dashboard, Cetak Massal, tabel Kokurikuler per
kegiatan, indikator "Memuat data…", dan semua fitur lama. `server.js`
byte-identik dengan v2.0.18.

## Batasan jujur

- Saat halaman baru dibuka, tab sempat menampilkan (0) selama daftar
  masih dimuat (tulisan "Memuat data pengguna…" tampil di tabel);
  hitungan terisi begitu daftar diterima. Itu perilaku yang benar —
  bukan bug — karena hitungan memang mengikuti daftar yang sudah
  dimuat.
- Hitungan tab memakai daftar pengguna dari server (mode online) atau
  dari Data Guru perangkat ini (mode offline); bila server gagal
  menjawab, tabel menampilkan pesan gagal dan hitungan tetap (0).
