# Perbaikan v2.0.30 — Pindah Rombel Massal (Admin)

Tanggal: 2026-12-14

## Kebutuhan

27 siswa Kelas 6B salah masuk ke Kelas 6A karena impor CSV lama
(nama rombel di CSV "6 B" tidak cocok dengan "Kelas 6B" di aplikasi;
pencocokannya sudah diperbaiki di v2.0.29). Memindahkan mereka satu
per satu lewat Edit Siswa memakan waktu, jadi ditambahkan tombol
**Pindah Rombel Massal** di halaman Data Peserta Didik.

## Yang ditambahkan

- Tombol **Pindah Rombel Massal** di Data Peserta Didik, **Admin saja**.
  Wali Kelas, Guru Mapel, dan Kepala Sekolah tidak melihat tombol ini
  dan fungsinya menolak peran selain Admin (Kepala Sekolah tetap
  baca-saja).
- Cara pakai: pilih rombel asal di filter **Rombel** (mis. Kelas 6A),
  klik **Pindah Rombel Massal**, centang siswa (ada **Pilih semua**),
  pilih **Rombel Tujuan** (bawaan: rombel lain setingkat bila ada,
  mis. Kelas 6B), klik **Pindahkan**, lalu konfirmasi.
- Dialog konfirmasi menyebut jumlah siswa dan rombel asal → tujuan
  beserta tingkatnya. Pindah beda tingkat diperbolehkan, tetapi
  dialog memberi peringatan tingkat asal → tujuan dengan jelas.
- Bila pencarian nama/NIS/NISN sedang aktif, dialog hanya memuat
  siswa yang tampil; **Pilih semua** berarti semua yang tampil.
- Bila filter masih "Semua rombel", aplikasi meminta memilih rombel
  asal dulu.

## Data yang ikut pindah

Hanya rombel siswa yang berubah. Nilai, ketercapaian TP, kehadiran,
ekstrakurikuler, catatan wali kelas, nilai Kokurikuler, dan arsip
berkunci pada siswa sehingga ikut utuh. Kelas dan fase tidak disimpan
di data siswa (mengikuti rombel), jadi otomatis sesuai rombel tujuan.
Jumlah siswa total tidak berubah; daftar rombel asal berkurang dan
rombel tujuan bertambah.

## Simpan jujur

Seperti v2.0.27/28: pesan sukses ("27 siswa dipindah dari Kelas 6A ke
Kelas 6B.") hanya tampil bila server menerima. Bila penyimpanan
gagal, rombel siswa dikembalikan seperti semula, daftar tidak
berpura-pura sudah pindah, dan kegagalannya diberitahukan.

## Server

`server.js` tidak berubah (byte-identik dengan v2.0.29): simpanan
Admin adalah jalur penuh di server, sehingga perubahan rombel siswa
tersimpan tanpa perubahan server. Deploy cukup 3 file:
`index.html`, `package.json`, `PERBAIKAN-v2.0.30.md`.

## Verifikasi

Headless Chromium (`verify-v230.js`, stub API setia kontrak server):
31/31 lulus — pindah semua 27 siswa 6A → 6B (data terkait utuh,
persisten sesudah muat ulang), pindah sebagian 5 siswa, Batal tidak
mengubah apa pun, konfirmasi beda tingkat jelas, pencarian aktif
hanya mencentang yang tampil, simpan gagal (server 500) tanpa pesan
sukses dan daftar kembali semula, peran wali/guru/kepsek tidak bisa.
Kontrol negatif: tombol tidak ada di v2.0.29. Regresi terhadap
v2.0.30: impor CSV v2.0.29 13/13, saring agama dkk. v2.0.26 30/30,
Kokurikuler 9/9, simpan agama 9/9.

## Batasan jujur

- Belum diuji di perangkat asli dan belum di-deploy.
- Batal pada dialog konfirmasi menutup dialog; centangan perlu
  dipilih ulang bila ingin melanjutkan.
- Dua pengguna mengubah data siswa yang sama bersamaan: yang
  terakhir menyimpan menang per record (sama seperti sebelumnya).
