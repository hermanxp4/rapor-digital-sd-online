# PERBAIKAN v2.0.32 — Impor Nilai Ekstrakurikuler (Excel)

Tanggal: 14 Desember 2026
Permintaan Herman: "import eskul tambahkan. itu contoh excelnya yang siapa di impot"
(contoh berkas resmi e-Rapor `f_nilai_ekskulwalas__Kelas_5_B.xlsx`).

## Format berkas contoh (apa adanya)

- Satu sheet `Worksheet`. Baris 1 judul
  `FORMAT IMPORT NILAI EKTRA KURIKULER KELAS  KELAS 5 B `, baris 3 header:
  `NO | NAMA SISWA | kd_nilai_ekstra | id_kelas_ekskul | anggota_rombel_id |
  peserta_didik_id | ekskul_rombel_id | id_ekskul | NISN | NIS | NAMA EKSKUL |
  NILAI | DESKRIPSI`. Kolom C–H UUID tersembunyi (lebar 0).
- 26 baris siswa Kelas 5 B, `NAMA EKSKUL` semuanya `PRAMUKA 5B`,
  kolom `NILAI` dan `DESKRIPSI` masih kosong — berkas contoh adalah
  format kosong yang siap diisi, bukan nilai yang sudah terisi.
- Validasi data di kolom NILAI: daftar `1,2,3,4` dengan petunjuk
  `4 = Sangat Baik; 3 = Baik; 2 = Cukup ; 1 = Kurang`.

## Yang ditambahkan

- Halaman **Ekstrakurikuler**: tombol **Impor Nilai Ekskul (Excel)** dan
  **Format Nilai**, di samping tombol tambah manual yang lama.
- Impor menerima berkas format resmi di atas (XLSX, pustaka SheetJS yang
  sudah terbundel — tidak ada pustaka baru). Kolom UUID tersembunyi diabaikan.
- NILAI `4/3/2/1` dipetakan ke predikat aplikasi
  Sangat Baik/Baik/Cukup/Perlu Bimbingan (1 = Kurang di e-Rapor resmi).
  Teks predikat (`Sangat Baik`, `Baik`, `Cukup`, `Kurang`,
  `Perlu Bimbingan`) juga diterima.
- Siswa dicocokkan lewat NISN, lalu NIS, lalu nama persis — hanya di
  rombel yang sedang dipilih. Baris yang tidak cocok, nilai kosong,
  nilai tidak valid, nama ekskul kosong, ambigu, duplikat di berkas,
  atau berisi formula dilewati dan dirinci alasannya di pesan hasil.
- Nama kegiatan dibersihkan dari akhiran rombel (`PRAMUKA 5B` → `Pramuka`)
  agar tampil rapi di rapor. Nilai masuk ke data ekskul yang sama dengan
  input manual (upsert per siswa + kegiatan + periode): impor ulang
  memperbarui, tidak dobel; DESKRIPSI kosong tidak menimpa deskripsi lama.
  Tampil di halaman Ekstrakurikuler dan cetak rapor seperti input manual.
- **Format Nilai** mengunduh templat Excel dengan header sama persis,
  berisi siswa rombel terpilih (NISN/NIS terisi; kegiatan/nilai/deskripsi
  yang sudah ada ikut terisi), siap diisi lalu diimpor kembali.
- Lingkup mengikuti halaman yang sudah ada: Wali Kelas hanya rombelnya,
  Guru Mapel hanya rombel ampuannya, Admin semua, Kepala Sekolah lihat saja.
- Simpan jujur: pesan sukses hanya bila server menerima; bila gagal,
  data dikembalikan seperti semula dan diberitahukan.

## Perbaikan server yang menyertai

- `server.js` berubah: simpanan ekskul **Guru Mapel** kini digabung server
  untuk siswa rombel ampuannya (sebelumnya dibuang diam-diam, jadi input
  manual/impor ekskul guru hilang setelah masuk kembali). Wali Kelas
  sudah digabung sejak v2.0.14 dan tetap sama. Deploy versi ini
  **4 file** (termasuk `server.js`).

## Cara pakai

1. Buka menu **Ekstrakurikuler**, pilih rombel (mis. Kelas 5B).
2. Klik **Format Nilai** untuk templat berisi siswa rombel itu, atau pakai
   berkas format resmi dari e-Rapor.
3. Isi kolom **NILAI** dengan 4/3/2/1 dan **DESKRIPSI** bila ada.
4. Klik **Impor Nilai Ekskul (Excel)**, pilih berkasnya. Pesan hasil
   menyebut berapa nilai masuk dan alasan baris yang dilewati.

## Batasan jujur

- Berkas contoh dari Herman masih kosong NILAI-nya: mengimpornya apa adanya
  menghasilkan 0 nilai masuk dan 26 baris dilewati (nilai kosong) —
  isi dulu NILAI-nya.
- Siswa yang NISN/NIS/namanya tidak ditemukan di rombel terpilih dilewati;
  periksa rombel terpilih dan data siswa bila banyak yang dilewati.
- Satu baris = satu kegiatan per siswa; siswa dengan dua ekskul dibuat
  dua baris. Menghapus kegiatan lewat impor tidak bisa (kosongkan tidak
  menghapus) — hapus lewat tombol Hapus di halaman Ekstrakurikuler.
- Belum diuji di perangkat asli; belum di-deploy saat catatan ini ditulis.
