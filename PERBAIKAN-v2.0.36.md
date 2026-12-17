# Perbaikan v2.0.36 — Tombol Centang TP Massal di Input Nilai Rapor

Tanggal: 17 Desember 2026

Permintaan Herman: cara cepat mencentang TP semua siswa di Input
Nilai Rapor (screenshot Input Nilai Matematika wali Kelas 2C, 10 TP
per siswa, semua belum tercentang). Preview tombol massal disetujui:
"Bagus, buatkan di offline dan online sekalian".

Catatan nomor versi: v2.0.34 dan v2.0.35 khusus versi offline
(pembatasan rombel + Paket per Rombel), jadi online naik dari
v2.0.33 langsung ke v2.0.36 supaya nomor versi online dan offline
sama lagi mulai rilis ini.

## Yang baru

Di menu **Input Nilai Rapor**, di atas tabel nilai kini ada tiga
tombol centang TP massal (tampil bila mapel terpilih punya TP aktif):

1. **☑ Centang Semua TP Optimal** — semua TP semua siswa yang tampil
   tercentang di kolom *Tercapai dengan Optimal*, kolom *Perlu
   Peningkatan* dikosongkan dan dikunci.
2. **☑ Centang Semua Perlu Peningkatan** — sebaliknya.
3. **Kosongkan Semua Centang** — kedua kolom kosong dan tidak
   terkunci.

Klik tombol memunculkan konfirmasi dulu yang menyebut jumlah siswa
yang tampil dan kolom lawan yang akan dikosongkan; Batal tidak
mengubah apa pun. Berlaku untuk mapel + rombel yang sedang dibuka,
dan hanya siswa yang **tampil** di tabel — untuk mapel agama/kitab
yang tersaring agama (v2.0.26), siswa tersembunyi tidak ikut
tercentang maupun terhapus centangannya.

Tombol massal hanya mengubah centangan di layar, **tidak
auto-simpan**: guru tetap menekan Simpan Nilai Akhir (atau Ctrl+S),
lalu bisa mengubah pengecualian per siswa sebelum menyimpan. Sifat
saling kunci per TP tetap berlaku sesudah massal, sama seperti
centang manual. Kepala Sekolah (lihat saja) ditolak dengan pesan
read-only seperti aksi edit lain.

Panduan dalam aplikasi (menu Panduan, bagian Input Nilai Rapor)
kini menyebut ketiga tombol ini.

## Server

`server.js` tidak berubah (byte-identik dengan v2.0.33): fitur ini
murni klien, ketercapaian tersimpan lewat jalur simpan yang sama.
Deploy cukup 3 file (`index.html`, `package.json`,
`PERBAIKAN-v2.0.36.md`).

## Verifikasi

- `verify-v236.js` (puppeteer + stub server) 11/11: APP_VERSION
  2.0.36, tiga tombol + keterangan jumlah siswa tampil, konfirmasi
  menyebut jumlah siswa dan kolom lawan, Batal tidak mengubah,
  massal Optimal 9/9 dengan kolom Belum kosong+terkunci, simpan
  terkirim POST /api/state dan payload ketercapaian benar, tabel
  PAI hanya siswa Islam dan ketercapaian siswa Kristen tersembunyi
  utuh persis di server.
- Kontrol negatif vs v2.0.33: tombol tidak ada (0 lulus, 2 gagal).
- Kembaran offline v2.0.36: uji jsdom 23/23 (termasuk massal Belum,
  Kosongkan, ubah manual saling kunci, simpan + muat ulang
  persisten, kepsek read-only) dan regresi suite v2.0.35 51/52
  (1 gagal hanya label versi yang memang naik).
- `node --check` skrip utama dan `server.js` lolos.

## Batasan jujur

- Belum diuji di perangkat asli kakak Herman dan belum di-deploy
  (deploy Railway manual oleh agen utama).
- Centang massal menimpa centangan siswa tampil yang sudah diatur
  manual pada mapel itu — konfirmasi menyebutnya, dan belum
  tersimpan sampai Simpan ditekan, jadi masih bisa dibatalkan dengan
  memuat ulang halaman sebelum menyimpan.
