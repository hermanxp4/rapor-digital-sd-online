# Perbaikan v2.0.41 — Catatan Peringkat untuk Semua Kelas

Basis: online v2.0.40. Server (`server.js`) tidak diubah.

Permintaan Herman (18 Desember 2026): "catatan wali otomatis untuk
semua kelas". Tombol **Isi Otomatis Berdasarkan Peringkat** di menu
Catatan Wali Kelas yang sejak v2.0.37 hanya uji coba khusus Kelas 2C
kini berlaku untuk **semua rombel**, online dan offline.

## Yang berubah

- Tombol dan info **Peringkat · Jumlah · Rata-rata** di bawah nama
  siswa tampil di rombel mana pun yang dibuka (sebelumnya hanya
  rombel bernama 2C tingkat 2).
- Peringkat dihitung di dalam rombel yang sedang dibuka dari
  rata-rata nilai akhir yang sudah masuk; rata-rata sama berbagi
  peringkat dan catatan yang sama (1, 2, 2, 4); siswa tanpa nilai
  dilewati dan catatannya tidak diubah.
- 31 teks catatan versi formal "Ananda" (v2.0.38) tidak berubah;
  peringkat di atas 31 memakai teks peringkat 31.
- Konfirmasi sebelum mengisi menyebut nama rombel, jumlah siswa
  terisi, catatan lama yang diganti, dan siswa yang dilewati.
  Tidak auto-simpan: tetap menekan **Simpan Catatan**.
- Kepala Sekolah tetap lihat saja (read-only ditolak pesan);
  pembatasan rombel per peran tidak berubah.
- Panduan dalam aplikasi diperbarui ("untuk semua kelas").
- Versi naik ke **2.0.41** (`APP_VERSION` dan `package.json`).

Catatan yang sudah tersimpan tidak berubah sendiri; jalankan lagi
tombolnya lalu simpan bila ingin memakai catatan peringkat.

## Verifikasi

- Uji jsdom catatan online 38/38: alur 2C seperti sebelumnya, Kelas
  2B kini ada tombol + info Peringkat 1 di rombelnya sendiri +
  konfirmasi menyebut Kelas 2B + terisi teks peringkat 1, kepsek
  ditolak, panduan menyebut semua kelas.
- Kontrol negatif vs HTML v2.0.40 lama: 21 gagal (tombol rombel
  selain 2C tidak ada).
- Kembaran offline v2.0.41 diuji terpisah (lihat
  PERUBAHAN-OFFLINE-v2.0.41.md).
