# Perbaikan v2.0.26 — Saring Siswa per Agama di Input Nilai Rapor

Tanggal: 13 Desember 2026
Checkpoint sebelumnya: v2.0.25 (`rapor-checkpoint-v2.0.25/`, commit live `cfff5f8`)

## Permintaan

Saat memilih mata pelajaran agama di **Input Nilai Rapor**, daftar siswa
hanya menampilkan siswa yang agamanya sesuai mata pelajaran itu. Sebelumnya
semua siswa rombel tampil, misalnya saat memilih Pendidikan Agama Kristen
Protestan untuk Kelas 4B.

## Yang berubah

Di halaman Input Nilai Rapor, bila mapel terpilih adalah mapel agama atau
mapel kitab suci, daftar siswa disaring menurut agama siswa (kolom Agama di
Data Peserta Didik):

- Pendidikan Agama Islam dan Budi Pekerti → siswa Islam saja
- Pendidikan Agama Kristen Protestan dan Budi Pekerti → siswa Kristen saja
- Pendidikan Agama Katolik dan Budi Pekerti → siswa Katolik saja
- Pendidikan Agama Hindu / Buddha / Khonghucu → siswa agama itu saja
- Pendidikan Al-Qur'an → siswa Islam saja
- Pendidikan Alkitab → siswa Kristen dan Katolik

Mapel bukan agama (Matematika, Bahasa Indonesia, dan lain-lain) tidak
berubah: semua siswa tetap tampil. Di atas tabel ada keterangan kecil,
misalnya "Menampilkan siswa beragama Kristen saja untuk mapel ini (2 dari 25
siswa di rombel ini)". Bila tidak ada siswa yang sesuai di rombel itu, tampil
pesan kosong yang jelas menyebut agamanya.

Pemetaannya memakai pemetaan yang sudah ada di aplikasi (yang sama dengan
aturan cetak rapor): `MAPEL_AGAMA_VARIAN`, `MAPEL_AGAMA_BYKUNCI`, dan
`agamaKunci()`, ditambah aturan mapel kitab suci yang sama dengan
`mapelKitabUntuk()`. Nilai agama hasil impor polos tetap terbaca, misalnya
"Kristen Protestan" terbaca Kristen dan "Konghucu" terbaca Khonghucu. Siswa
yang kolom Agamanya kosong atau "Kepercayaan" diperlakukan sebagai Islam,
sama seperti perilaku cetak rapor selama ini.

## Keselamatan data

Menyimpan nilai saat daftar tersaring **tidak** menghapus nilai atau centang
TP siswa yang tidak tampil. `simpanNilaiAkhir()` hanya menulis baris yang
tampil di layar, per siswa; siswa yang tersembunyi karena saringan tidak
disentuh sama sekali. Ini dibuktikan dengan uji: siswa Islam yang punya
nilai Agama Islam tetap utuh setelah guru membuka mapel Kristen (siswa Islam
tersembunyi) lalu menyimpan nilai siswa Kristen.

## Lingkup

Hanya daftar siswa di Input Nilai Rapor (tabel nilai akhir dan bagian
Input Komponen Nilai memakai daftar tersaring yang sama). Nilai Tersimpan,
Deskripsi, Leger Nilai, dan Cetak Rapor tidak diubah. `server.js` tidak
diubah (byte-identik dengan v2.0.25); deploy cukup 3 file: `index.html`,
`package.json`, `PERBAIKAN-v2.0.26.md`.

## Catatan

- Mapel agama generik lama "Pendidikan Agama dan Budi Pekerti" (bila masih
  terdaftar) tidak disaring, karena tidak jelas agama mana; semua siswa
  tampil seperti sebelumnya.
- Ekspor CSV Nilai di halaman yang sama tetap berisi semua siswa rombel.
