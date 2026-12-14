# Perbaikan v2.0.31 — Hapus Siswa Massal (Admin)

Tanggal: 2026-12-14

## Kebutuhan

Membersihkan impor CSV yang salah lalu mengimpor ulang berkasnya
(mis. 27 siswa Kelas 6B yang terlanjur masuk ke Kelas 6A karena
impor CSV lama; pencocokan rombelnya sudah diperbaiki di v2.0.29
dan pemindahan tanpa kehilangan data tersedia lewat Pindah Rombel
Massal v2.0.30). Herman meminta tombol **Hapus Siswa Massal** di
samping Pindah Rombel Massal.

## Yang ditambahkan

- Tombol **Hapus Siswa Massal** di Data Peserta Didik, **Admin
  saja**. Wali Kelas, Guru Mapel, dan Kepala Sekolah tidak melihat
  tombol ini dan fungsinya menolak peran selain Admin (Kepala
  Sekolah tetap baca-saja).
- Cara pakai: pilih rombel di filter **Rombel** (mis. Kelas 6A),
  klik **Hapus Siswa Massal**, centang siswa (ada **Pilih semua**),
  klik **Hapus Siswa Terpilih**, lalu konfirmasi. Sesudah itu
  berkas CSV rombel tersebut bisa diimpor ulang.
- Dialog dan konfirmasi kuat menyebut jumlah siswa, nama rombel
  beserta tingkatnya, dan peringatan jelas bahwa nilai,
  kehadiran, catatan, dan Kokurikuler siswa tersebut ikut
  terhapus dan **tidak bisa dibatalkan**.
- Bila pencarian nama/NIS/NISN sedang aktif, dialog hanya memuat
  siswa yang tampil; **Pilih semua** berarti semua yang tampil.
- Bila filter masih "Semua rombel", aplikasi meminta memilih
  rombel dulu.

## Data yang ikut terhapus

Penghapusan membersihkan record terkait siswa yang dihapus —
nilai, ketercapaian TP, kehadiran, ekstrakurikuler, catatan wali
kelas, nilai Kokurikuler (p5), dan arsip — tidak ditinggalkan
yatim. Rombel lain tidak tersentuh. Jalur **Hapus** satu siswa
kini memakai pembersihan yang sama (sebelumnya ketercapaian TP
dan arsip siswa yang dihapus satu per satu tertinggal).

Untuk siswa yang nilainya sudah terisi dan hanya salah rombel,
pakai **Pindah Rombel Massal** (v2.0.30) supaya datanya utuh;
Hapus Siswa Massal untuk membersihkan impor yang salah sebelum
impor ulang.

## Simpan jujur

Seperti v2.0.27/28/30: pesan sukses ("27 siswa dihapus dari Kelas
6A.") hanya tampil bila server menerima. Bila penyimpanan gagal,
seluruh data dikembalikan seperti semula, daftar tidak
berpura-pura sudah terhapus, dan kegagalannya diberitahukan.

## Server

`server.js` tidak berubah (byte-identik dengan v2.0.30): simpanan
Admin adalah jalur penuh di server, sehingga penghapusan siswa
tersimpan tanpa perubahan server. Deploy cukup 3 file:
`index.html`, `package.json`, `PERBAIKAN-v2.0.31.md`.

## Verifikasi

Headless Chromium (`verify-v231.js`, stub API setia kontrak
server): 34/34 lulus — dialog 27 siswa Kelas 6A dengan peringatan,
Batal tidak mengubah apa pun, simpan gagal (server 500) tanpa
pesan sukses dan data utuh kembali, hapus sebagian 5 siswa
berdata lengkap bersih tanpa yatim (nilai/ketercapaian/kehadiran/
ekskul/catatan/Kokurikuler/arsip) dan rombel lain utuh, pencarian
aktif hanya mencentang yang tampil, Pilih semua sisa 22 membuat
Kelas 6A kosong dan persisten sesudah muat ulang, impor ulang CSV
rombel yang sama masuk 27 bersih tanpa duplikat, peran
wali/guru/kepsek tidak bisa. Kontrol negatif: tombol tidak ada di
v2.0.30. Regresi terhadap v2.0.31: Pindah Rombel Massal v2.0.30
31/31, impor CSV v2.0.29 13/13, saring agama dkk. v2.0.26 30/30,
Kokurikuler 9/9, simpan agama 9/9.

## Batasan jujur

- Belum diuji di perangkat asli dan belum di-deploy.
- Penghapusan tidak bisa dibatalkan sesudah tersimpan ke server;
  pemulihan hanya dari backup JSON.
- Batal pada dialog konfirmasi menutup dialog; centangan perlu
  dipilih ulang bila ingin melanjutkan.
- Dua pengguna mengubah data siswa yang sama bersamaan: yang
  terakhir menyimpan menang per record (sama seperti sebelumnya).
