# Perbaikan v2.0.27 — Ubah data siswa tidak hilang lagi

Tanggal: 13 Desember 2026

## Laporan

Mengubah Agama siswa lewat Edit Peserta Didik (Islam → Katolik) lalu
Simpan terlihat berhasil, tetapi setelah keluar/masuk kembali Agama
kembali Islam seperti awal.

## Akar masalah (terbukti dengan reproduksi)

Ada dua titik hilang, keduanya membuat perubahan dibuang diam-diam:

1. **Bentrok versi simpan (kasus Admin).** Seluruh data sekolah satu
   blob dengan nomor versi. Pengguna lain (guru/wali yang sedang
   online) menyimpan duluan → versi tab Admin basi → server menolak
   simpan Admin (409) → perubahan Agama hilang. Padahal toast
   "Data siswa tersimpan." sudah tampil sebelum jawaban server, dan
   sesudah bentrok pertama semua simpan berikutnya di tab itu
   diblokir tanpa pemberitahuan. Kolom lain di formulir yang sama
   (ortu, alamat, dst.) ikut hilang dengan cara yang sama.
2. **Wali kelas tidak pernah bisa menyimpan data siswa.** Penggabungan
   di server (`mergeScoped`) untuk wali tidak menggabung koleksi
   siswa — juga nilai, ketercapaian TP, dan arsip — jadi Edit/Tambah/
   Hapus Siswa dan Input Nilai oleh wali kelas selalu dibuang server
   walau dijawab berhasil. Centang ketercapaian TP guru mapel juga
   tidak digabung.

Formulir Edit sendiri dan jalur simpan Admin tanpa bentrok terbukti
benar: tanpa pengguna lain yang menyimpan di antaranya, Agama dan
kolom lain tersimpan permanen.

## Perbaikan

- **Klien (`index.html`)**: simpan yang bentrok versi kini digabung
  tiga arah — perubahan lokal sejak sinkron terakhir diterapkan ke
  data segar server, lalu disimpan ulang (maks. 3 usaha). Perubahan
  pengguna lain tidak tertimpa; rekaman yang diubah dua pihak
  sekaligus dimenangkan yang lokal per rekaman; penghapusan lokal
  hanya berlaku bila rekaman di server belum diubah pengguna lain.
  `save()` mengembalikan hasil simpan server; formulir siswa hanya
  menutup dan menampilkan "Data siswa tersimpan." bila server
  benar-benar menerima — bila gagal, formulir tetap terbuka dan
  pesan galatnya jelas menyebut perubahan belum tersimpan.
- **Server (`server.js`)**: `mergeScoped` wali kini menggabung data
  siswa rombelnya sendiri (edit/tambah/hapus beserta data terkait),
  nilai, ketercapaian TP, dan arsip; guru mapel menggabung
  ketercapaian TP ampuannya. `filteredState` menyaring ketercapaian
  sesuai lingkup peran. Wali tetap tidak bisa menyentuh siswa rombel
  lain.
- Deploy versi ini **4 file** (termasuk `server.js`).

## Batasan jujur

- Bila dua pengguna mengubah rekaman siswa yang sama pada saat yang
  sama, perubahan yang terakhir menyimpan menang untuk rekaman itu
  (bukan per kolom).
- Perubahan yang dibuat di tab yang sesinya sudah berakhir tetap
  tidak bisa disimpan; sekarang kegagalannya diberitahukan dengan
  jelas dan formulir tidak menutup seolah berhasil.
- Belum diuji di perangkat asli; menunggu persetujuan deploy.
