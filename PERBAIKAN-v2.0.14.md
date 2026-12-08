# PERBAIKAN v2.0.14 — TP wali kelas hilang setelah keluar-masuk

## Laporan (Herman, 2026-12-08)
- Wali kelas 4B (Nazira Sa'Ida, S.Pd) impor TP Pendidikan Pancasila: tampil
  7 TP, sukses. Setelah keluar dan masuk lagi: "Belum ada TP untuk
  Pendidikan Pancasila" — kosong.
- Tambah TP manual juga sama: setelah keluar-masuk, TP hilang.

## Akar masalah (terbukti dari kode, bukan tebakan)
- Tambah/Edit TP maupun Import TP menulis `S.tp` lalu memanggil `save()`,
  yaitu `saveLocal()` + `onlineSave()` (POST /api/state).
- Server untuk peran non-admin memakai `mergeScoped()`. Cabang `guru`
  menggabungkan `nilai` + `tp`, tetapi cabang `wali` HANYA menggabungkan
  `kehadiran`, `ekskul`, `catatan`, `p5` (+ `fotoProfil`) — `tp` tidak
  pernah digabungkan. Server tetap menjawab `ok:true` (versi naik),
  sehingga layar mengira simpan berhasil, padahal TP wali dibuang diam-diam.
- Saat login berikutnya `onlineHydrate()` mengambil state server -> TP hilang.
- Versi offline TIDAK kena bug ini (tidak ada `mergeScoped()`; `saveLocal()`
  menulis seluruh state) — laporan ini dari aplikasi online.

## Perbaikan
- `server.js` `mergeScoped()`: cabang `wali` kini menggabungkan `tp`
  persis seperti guru (`mergeByKey` berdasarkan `id`, difilter mapel yang
  boleh dilihat wali). Untuk wali, `allowedIds()` mengembalikan semua mapel
  — sama seperti yang ditampilkan `filteredState` dan halaman TP ke wali —
  jadi cakupannya konsisten dengan UI. Guru/admin/kepsek tidak berubah.
- `index.html`/`package.json`: versi 2.0.14.

## Penting untuk Herman
- 7 TP yang sudah diimpor Nazira TIDAK bisa dipulihkan — server tidak
  pernah menyimpannya (hanya sempat hidup di browsernya). Setelah v2.0.14
  live, impor/tambah ulang sekali lagi dari file yang sama, lalu TP akan
  tersimpan permanen.
- Batasan yang masih ada (sama untuk guru, bukan bagian laporan ini):
  `mergeByKey` hanya menambah/memperbarui, tidak menghapus. Jadi HAPUS TP
  oleh wali/guru belum tembus ke server (TP yang dihapus muncul lagi
  setelah login ulang); hapus TP sementara lewat Admin.

## Pengujian
- Suite server (fake-MySQL, server asli): **53/53 lulus** (40 lama + 13 baru
  TP wali) — login wali, tambah 2 TP, masuk lagi tetap ada, admin
  melihatnya, ubah teks, tambah TP mapel lain, regresi guru + catatan wali.
  Uji rate-limit disesuaikan karena login wali yang berhasil di tengah
  mereset hitungan kegagalan (batas 10 tetap, bukan perubahan perilaku).
- Kontrol negatif: suite yang sama terhadap server.js v2.0.13 membuat uji
  TP wali GAGAL ("wali masuk lagi: 2 TP masih ada []", "admin lihat 2 TP
  wali []") — persis gejala laporan Herman (simpan 200, masuk lagi kosong).
