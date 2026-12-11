# Perbaikan v2.0.23 — Peringkat Kelas di Dashboard

Tanggal: 2026-12-11
Checkpoint sebelum perubahan ini: `rapor-checkpoint-v2.0.22/`
(zip `Rapor-Digital-SD-Checkpoint-v2.0.22.zip`, commit live `7fa66ba`).
Bila versi ini tidak disukai, aplikasi dapat dikembalikan persis ke
checkpoint tersebut (cara memulihkan ada di `CHECKPOINT.txt`).

## Yang baru

Bagian **Peringkat Kelas** di Dashboard, di bawah panel Rekap Data dan
di atas Status Kerja Guru dan Wali Kelas — bukan menu baru. Tiga kartu
warna-warni gaya aplikasi Remedial (sesuai pratinjau yang dilihat
Herman): Peringkat 1 gradasi emas dengan ikon piala, Peringkat 2
perak, Peringkat 3 perunggu, lengkap dengan lingkaran dekoratif
tembus pandang dan lencana ikon buram. Kartu Rekap Data tidak diubah
gayanya.

- Peringkat dihitung dari rata-rata nilai akhir per siswa dalam satu
  rombel, memakai fungsi yang sama seperti menu Nilai Tersimpan
  (`getNilai()` + `nilaiAkhir()`), pada semester dan tahun ajaran
  aktif.
- Hanya siswa yang punya minimal satu nilai akhir yang dihitung;
  rata-rata diambil dari mata pelajaran yang sudah dinilai.
- Urutan dari rata-rata tertinggi; rata-rata yang seri persis diurut
  nama, dan label Peringkat 1/2/3 mengikuti urutan tampil. (Di menu
  Nilai Tersimpan, rata-rata seri tetap berbagi peringkat yang sama.)
- Keterangan di bawah judul menyebut rombel dan semester, dengan
  catatan "berdasarkan nilai akhir yang sudah masuk (peringkat dapat
  berubah selama nilai belum lengkap)".
- Bila yang bernilai kurang dari 3 siswa, kartu tampil sebanyak yang
  ada. Bila belum ada nilai sama sekali di rombel itu, tampil pesan
  kosong yang jelas, bukan kartu kosong.

## Lingkup peran

- **Wali Kelas**: peringkat rombel waliannya sendiri, tanpa pemilih
  rombel. Wali yang kolom Wali Kelas Rombel-nya belum diatur Admin
  melihat pesan kosong yang menjelaskan cara mengaturnya.
- **Admin dan Kepala Sekolah**: ada pemilih rombel di bagian itu
  (bawaan rombel pertama); mengganti pilihan menggambar ulang kartu.
- **Guru Mapel**: bagian ini **tidak ditampilkan**. Alasannya: server
  (`filteredState()`/`allowedIds()` di `server.js`) hanya mengirim ke
  Guru Mapel mata pelajaran ampuannya dan nilai mata pelajaran itu
  saja, sehingga "rata-rata" dari layarnya hanya rata-rata mapel
  ampuannya — peringkat kelas dari data itu akan menyesatkan. Wali
  Kelas menerima semua mapel beserta nilai rombelnya, dan
  Admin/Kepala Sekolah menerima semua data, jadi rata-rata
  keseluruhan pada layar mereka sah.

## Teknis

- Fitur klien saja: `server.js` **tidak diubah** (byte-identik dengan
  v2.0.22, SHA-256
  `5da445617bd162e66101faa4ee50fd3d0d3c2ba8fe885c5bd99d86cf56ac6cee`).
  Deploy cukup mengunggah `index.html`, `package.json`, dan berkas
  catatan ini (3 file), lalu Railway Settings → Check for updates →
  Update.
- Kartu peringkat gradasi solid di semua tema termasuk Kaca (sesuai
  pratinjau); panel dan bilah judul mengikuti tema. Cetak rapor tidak
  berubah.

## Verifikasi

Headless Chromium (`verify-v223.js`): **38/38 lulus** — perhitungan
dan urutan (termasuk seri 89 diurut nama), siswa tanpa nilai tidak
masuk, rombel dengan 2 siswa bernilai menampilkan 2 kartu, rombel
tanpa nilai menampilkan pesan kosong, peran wali/Admin/Kepala
Sekolah/Guru Mapel, wali tanpa rombel, tangkapan layar tema bawaan
dan Kaca dilihat sendiri (nama panjang membungkus rapi, kartu Rekap
Data tidak berubah), serta regresi lingkup TP v2.0.22, kartu Online,
hitungan tab Data Pengguna, kolom Kokurikuler, Cetak Massal, dialog
login Sukses, dan indikator "Memuat data…". `node --check` lolos
untuk skrip utama (351.222 byte) dan `server.js`.

Kontrol negatif terhadap v2.0.22: 21 lulus / 17 gagal — gagal tepat
pada asersi fitur peringkat (panel belum ada di sana), regresi tetap
lulus.

## Batasan jujur

- Peringkat mengikuti nilai yang sudah masuk: selama nilai belum
  lengkap, urutan dapat berubah, dan siswa yang baru dinilai di
  sedikit mata pelajaran dirata-rata dari mata pelajaran itu saja.
- Guru Mapel tidak melihat bagian ini (alasan di atas); bila suatu
  saat Guru Mapel juga harus melihat peringkat kelas, server harus
  mengirim nilai semua mapel ke layarnya — itu perubahan server
  tersendiri, belum dilakukan.
- Belum diuji di perangkat asli dan belum di-deploy; menunggu
  keputusan Herman.
