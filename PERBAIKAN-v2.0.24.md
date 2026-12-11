# Perbaikan v2.0.24 — Cetak Massal (Per Siswa)

Tanggal: 2026-12-12
Checkpoint sebelum perubahan ini: `rapor-checkpoint-v2.0.23/`
(zip `Rapor-Digital-SD-Checkpoint-v2.0.23.zip`, commit live `92a2964`).
Bila versi ini tidak disukai, aplikasi dapat dikembalikan persis ke
checkpoint tersebut (cara memulihkan ada di `CHECKPOINT.txt`).

## Yang baru

Tombol **Cetak Massal (Per Siswa)** di halaman Cetak Rapor, di samping
tombol **Cetak Massal (Satu PDF)** yang sudah ada. Sekali klik, aplikasi
membuat satu file PDF tersendiri untuk **setiap** peserta didik dalam
rombel terpilih, dengan nama berkas persis format yang diminta:

```
<Nama Siswa> <Kelas>.pdf
```

Contoh: `AZALEA ALBINA KHAIRA Kelas 4B.pdf`. Bagian kelas mengikuti
nama rombel seperti tampil di aplikasi (label kelas yang sama seperti
di kop rapor).

- Pemilih rombel dan pembatasan peran Wali Kelas sama persis dengan
  Cetak Massal (Satu PDF): wali hanya rombel waliannya, Admin dan
  Kepala Sekolah bisa rombel mana pun. Urutan siswa sama dengan daftar
  siswa rombel itu.
- Isi tiap PDF dibangun oleh `raporData()` dan digambar oleh
  `unduhRaporPDF()` yang sama persis dengan cetak tunggal — format
  resmi, aturan agama, "Baca Tulis Alqur'an/Alkitab", "Belum dinilai",
  tanda tangan, dan footer tidak berubah. Semua siswa ikut tercetak,
  termasuk yang nilainya belum lengkap.
- Semua PDF diunduh sekaligus dalam **satu berkas ZIP**, bukan unduhan
  terpisah berkali-kali (Chrome memblokir/menanyakan unduhan ganda dan
  berkasnya berserakan). Nama ZIP aman-ASCII lewat `berkasAman()` yang
  sudah ada, berpola `rapor-per-siswa-<rombel>-<semester>-<tahun>.zip`,
  misalnya `rapor-per-siswa-4B-Ganjil-2026-2027.zip`. Nama PDF di dalam
  ZIP tetap nama siswa apa adanya.
- Karakter terlarang nama berkas (`/ \ : * ? " < > |`) dibuang dari
  nama berkas; nama siswa selain itu apa adanya, termasuk aksen (nama
  entri ZIP memakai UTF-8). Dua siswa bernama sama persis dalam satu
  rombel diberi akhiran pembeda ` (2)`, ` (3)`, dan seterusnya, supaya
  tidak saling menimpa saat ZIP dibuka.
- Selama pembuatan, progres "Membuat rapor i dari N..." tampil di
  tombol dan di kotak progres yang sama seperti Cetak Massal, lalu
  ringkasan "N rapor per siswa dalam 1 ZIP". Tombol cetak nonaktif
  selama proses supaya tidak dobel klik. Rombel tanpa siswa menampilkan
  pesan yang sama seperti Cetak Massal dan tidak mengunduh apa pun.

## Teknis

- Fitur klien saja: `server.js` tidak diubah (byte-identik dengan
  v2.0.23). Deploy cukup 3 file: `index.html`, `package.json`,
  `PERBAIKAN-v2.0.24.md`.
- JSZip tidak terbundel di aplikasi, jadi ZIP ditulis oleh penulis
  ZIP minimal metode *store* (tanpa kompresi — PDF jsPDF sudah
  terkompresi di dalamnya): CRC32 + local file header + central
  directory, tanpa pustaka luar dan tanpa jaringan.
- `unduhRaporPDF()` mendapat opsi `keBlob`: bila diisi, hasil PDF
  diserahkan sebagai Blob ke pemanggil alih-alih diunduh sendiri.
  Jalur cetak tunggal dan Cetak Massal (Satu PDF) tidak berubah.

## Batasan jujur

- Berkas ZIP metode *store* ukurannya kira-kira sebesar jumlah semua
  PDF di dalamnya (tidak dikompresi ulang); untuk rombel besar ini
  belasan MB, masih wajar untuk satu unduhan.
- Bila pustaka PDF belum termuat, tombol ini menampilkan pesan galat
  dan tidak mengunduh apa pun (tidak ada cadangan HTML per siswa,
  karena hasilnya akan menjadi banyak berkas terpisah). Muat ulang
  halaman lalu coba lagi.
- Nama berkas mengikuti nama siswa persis seperti tersimpan di Data
  Peserta Didik; ejaan nama yang berbeda dari ijazah/akun akan ikut
  apa adanya ke nama berkas.
