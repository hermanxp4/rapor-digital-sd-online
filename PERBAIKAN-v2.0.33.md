# Perbaikan v2.0.33 — 2 Pilihan Posisi Tanda Tangan Kepala Sekolah

Tanggal: 16 Desember 2026

Permintaan Herman: "rapot buat 2 pilihan ttd kepsek ada di bagian bawah",
dengan foto rapor tercetak (kotak Tanggapan Orang Tua/Wali Murid,
Orang Tua Murid di kiri, Wali Kelas di kanan dengan kota+tanggal, dan
Kepala Sekolah di tengah bawah).

## Yang baru

Di menu **Identitas Sekolah**, kartu *Tanda Tangan Kepala Sekolah &
Stempel Sekolah*, ada pilihan **Posisi Tanda Tangan Kepala Sekolah di
Rapor**:

1. **Sebaris di tengah (seperti sekarang)** — bawaan. Satu baris tiga
   kolom: Orang Tua Murid | Kepala Sekolah | Wali Kelas. Cetakan yang
   sudah berjalan tidak berubah.
2. **Di tengah bawah** — Orang Tua Murid di kiri dan Wali Kelas di
   kanan (dengan kota + tanggal) pada baris pertama, lalu Kepala
   Sekolah di tengah pada baris berikutnya, di bawah keduanya, seperti
   foto rapor Herman.

Pilihan tersimpan otomatis begitu diganti (toast sukses hanya bila
server menerima; bila gagal, pilihan dikembalikan seperti semula dan
diberitahukan). Pilihan tersimpan di data sekolah, ikut backup JSON,
dan dibaca semua peran saat login — wali kelas mencetak mengikuti
pilihan yang diatur Admin.

Berlaku untuk ketiga jalur cetak karena memakai builder yang sama
(`raporData` → pratinjau HTML `raporAkhir` dan PDF `unduhRaporPDF`):
cetak rapor satuan, Cetak Massal (Satu PDF), dan Cetak Massal
(Per Siswa). Nama, NIP, kota, dan tanggal tetap dari data yang sama
(Identitas Sekolah dan Data Guru); gambar tanda tangan/stempel yang
sudah diunggah ikut berpindah mengikuti blok Kepala Sekolah.

Blok akhir pilihan tengah-bawah lebih tinggi satu baris tanda tangan;
paginasi HTML dan PDF memperhitungkannya, jadi blok Tanggapan + tanda
tangan pindah utuh ke halaman berikutnya bila sisa ruang tidak cukup.

## Server

`server.js` tidak berubah (byte-identik dengan v2.0.32):
`filteredState` mengirim data sekolah utuh ke semua peran, dan
`mergeScoped` mulai dari salinan state server, jadi simpanan
wali/guru tidak menimpa pilihan ini. Deploy cukup 3 file
(`index.html`, `package.json`, `PERBAIKAN-v2.0.33.md`).

## Verifikasi

- `verify-v233.js` 15/15: bawaan sebaris, ganti ke tengah-bawah
  tersimpan ke server, HTML pratinjau 2 baris, posisi teks PDF
  dibuktikan dengan `pdftotext -bbox` (Kepala Sekolah tepat 37mm di
  bawah baris Orang Tua/Wali), massal satu PDF dan per siswa
  mengikuti, simpan gagal rollback, Simpan Identitas tidak membuang
  pilihan, persisten sesudah muat ulang, wali mencetak dengan pilihan
  Admin.
- Render halaman terakhir PDF kedua pilihan diperiksa visual:
  susunan sesuai, tidak tumpang tindih, nama + NIP terbaca.
- Kontrol negatif vs v2.0.32: pengaturan tidak ada di sana.
- Regresi: verify-v232, v231, v230, v229, v226, e2e-koku, e2e-agama.
- `node --check` skrip utama (394.632 byte) dan `server.js` lolos.

## Batasan jujur

- Belum diuji di perangkat asli dan belum di-deploy.
- Kembaran offline belum dibuat.
- Pilihan berlaku untuk seluruh sekolah (satu pengaturan), bukan per
  rombel.
