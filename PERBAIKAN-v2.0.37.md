# PERBAIKAN v2.0.37 — Pilot Catatan Otomatis Berdasarkan Peringkat (Kelas 2C)

Basis: online v2.0.36. Server (`server.js`) tidak diubah.

## Yang baru

- Di menu **Catatan Wali Kelas**, khusus rombel **Kelas 2C** (nama
  ternormalisasi `2c` dan tingkat kelas 2), tampil tombol
  **Isi Otomatis Berdasarkan Peringkat** dengan keterangan uji coba.
  Rombel lain tidak berubah sama sekali.
- Khusus tampilan Kelas 2C, di bawah nama siswa tampil info kecil
  **Peringkat X · Jumlah Y · Rata-rata Z** (jumlah = total nilai
  akhir mapel yang sudah dinilai; atau **Belum ada nilai —
  dilewati**). Peringkat tetap ditentukan dari rata-rata, bukan
  jumlah.
  untuk memeriksa hasil sebelum menyimpan. Info ini hanya di layar,
  tidak tercetak di rapor.
- Peringkat dihitung sama seperti menu Pengolahan Nilai Akhir:
  rata-rata `nilaiAkhir()` dari mapel yang sudah dinilai (nilai
  kosong bukan nol); rata-rata sama berbagi peringkat sama
  (1, 2, 2, 4) sehingga catatan peringkatnya sama. Siswa tanpa
  nilai sama sekali dilewati, catatannya tidak diubah.
- Teks catatan: 31 teks versi Spark untuk peringkat 1–31
  (peringkat di atas 31 memakai teks peringkat 31). Angka peringkat
  tidak ditulis di dalam teks catatan.
- Klik tombol: `guardEdit()` dulu (Kepala Sekolah read-only dan
  periode terkunci ditolak), lalu konfirmasi yang menyebut jumlah
  siswa yang akan terisi, jumlah catatan lama yang akan diganti,
  siswa tanpa nilai yang dilewati (beserta namanya), peringatan
  peringkat bisa berubah bila nilai belum lengkap, dan bahwa
  perubahan baru tersimpan setelah **Simpan Catatan**. Batal =
  tidak ada yang berubah. Tidak ada auto-simpan.
- Panduan dalam aplikasi (baris Catatan Wali Kelas) menyebut tombol
  uji coba khusus Kelas 2C ini.
- Versi naik ke **2.0.37** (`APP_VERSION` dan `package.json`).

## Catatan

- Pilot satu rombel dulu; perluasan ke rombel lain menunggu hasil
  uji coba Kelas 2C.
- Peringkat mengikuti nilai akhir yang sudah masuk saat tombol
  diklik; bila nilai berubah sesudahnya, catatan yang sudah
  tersimpan tidak ikut berubah otomatis — klik tombol lagi dan
  simpan ulang bila perlu.
