# Perbaikan v2.0.22 — Halaman Tujuan Pembelajaran melingkup tingkat guru

## Laporan Herman (2026-12-11)
Guru kelas 5B (Herliana, S.Pd, peran Wali Kelas) masuk, membuka menu
**Tujuan Pembelajaran** mata pelajaran Pendidikan Agama Islam dan Budi Pekerti.
Yang tampil TP **Kelas 4** (9 baris Tingkat 4), padahal guru 5B belum input TP
sama sekali.

## Akar penyebab
- Daftar TP di `VIEWS.tp` hanya memfilter mata pelajaran
  (`S.tp.filter(t => t.mapelId===st.mapel)`), tanpa filter kelas/tingkat dan
  tanpa lingkup peran. Grid edit `tpEditRows(mapelId)` sama; tombol Hapus
  tampil di semua baris; baris kosong baru default kelasnya kelas TP terakhir
  yang ada (atau 4).
- Server `filteredState`: untuk non-Admin/Kepsek, `s.tp` hanya disaring mapel
  yang diizinkan, bukan kelas — klien wali/guru menerima TP semua tingkat
  untuk mapel ampuannya.
- Server `mergeScoped`: TP di-upsert untuk guru DAN wali dengan syarat hanya
  mapel diizinkan — wali 5B bisa **mengubah** teks TP Kelas 4 dan perubahan
  itu tembus ke server. (Hapus tidak tembus: `mergeByKey` upsert-only.)
- Yang sudah benar: Input Nilai dan generator deskripsi memakai
  `tpUntukRombel(rombelId,mapelId)` (mapel + kelas rombel + semester +
  aktif), dan hitungan TP di dashboard (`tpLingkup`) sudah melingkup kelas.
  Nilai dan deskripsi rapor tidak tercemar TP tingkat lain; halaman TP adalah
  satu-satunya yang belum melingkup.

## Yang berubah — klien (`index.html`)
- Helper baru `kelasLingkupTP()`: Admin/Kepsek `null` (semua tingkat);
  Wali Kelas hanya kelas rombel waliannya; Guru Mapel hanya tingkat rombel
  ampuannya. Memakai primitif yang sudah ada (`rombelLingkup()`), cermin
  `kelasWali`/`tpLingkup` di Dashboard.
- Daftar TP: filter mapel + kelas dalam lingkup. Wali 5B hanya melihat TP
  Kelas 5; guru mapel hanya TP tingkat ampuannya; Admin/Kepsek tetap semua.
- Keadaan kosong menyebut kelasnya, mis. "Belum ada TP untuk Pendidikan
  Agama Islam dan Budi Pekerti Kelas 5", plus keterangan halaman hanya
  menampilkan TP tingkat pengguna. Tombol Import TP dan Tambah/Edit TP
  tetap tampil.
- Grid edit (`tpEditRows`): filter yang sama. Baris kosong baru default
  kelasnya kelas pertama lingkup (kelas wali untuk wali satu rombel);
  Admin tetap perilaku lama. Opsi dropdown Tingkat dibatasi kelas lingkup.
- Simpan grid (`tpSaveEdit`): TP di luar lingkup tidak lagi ikut terhapus
  hanya karena tidak tampil di grid.
- Import TP (XLSX dan CSV): baris di luar tingkat pengguna dilewati dan
  **dihitung** di pesan hasil ("N baris dilewati (di luar tingkat Anda)"),
  tidak hilang diam-diam. CSV juga melewati baris mapel di luar ampuan
  guru mapel dengan hitungan yang sama.

## Yang berubah — server (`server.js`)
- `filteredState`: untuk wali/guru, `s.tp` disaring mapel diizinkan **dan**
  kelas dalam himpunan kelas dari rombel yang diizinkan (`allowedIds`).
  Admin/Kepsek tetap menerima semua TP.
- `mergeScoped`: syarat upsert TP guru/wali ditambah kelas dalam himpunan
  yang sama (`tpOk`) — suntingan TP tingkat lain dari sesi wali/guru tidak
  diterima server.

## Yang TIDAK berubah
- Input Nilai, generator deskripsi, hitungan TP dashboard, perilaku Admin.
- Hapus TP oleh wali/guru tetap tidak tembus ke server (upsert-only);
  hapus lewat Admin.
- Versi menjadi 2.0.22 (`APP_VERSION` + `package.json`).

## Batasan jujur
- Wali/guru yang rombel walian/ampuannya belum diatur di Data Guru
  (`waliRombel`/`ampuRombel` kosong) tidak melihat TP apa pun di halaman
  ini dan server tidak menerima TP darinya — Admin perlu mengatur
  penugasannya di Data Guru. Ini konsisten dengan lingkup menu lain.
- TP tingkat lain yang sudah terlanjur ada tidak dihapus; hanya tidak
  lagi tampil/terkirim ke guru di luar tingkatnya.

## Deploy — WAJIB 4 file, termasuk `server.js`
Versi ini mengubah `server.js` juga. Deploy harus mengunggah **4 file**:
`index.html`, `package.json`, `PERBAIKAN-v2.0.22.md`, **dan `server.js`**
— tidak seperti v2.0.19–v2.0.21 yang cukup 3 file. Bila `server.js` tidak
ikut diunggah, klien baru tetap menyaring tampilan, tetapi server lama
masih mengirim TP semua tingkat dan masih menerima suntingan TP tingkat
lain dari sesi wali/guru.

## Verifikasi
Lihat laporan verifikasi v2.0.22: headless (wali 5B hanya melihat TP
Kelas 5 / pesan kosong menyebut Kelas 5; grid edit wali 5B hanya baris
Kelas 5 dengan default kelas 5; guru mapel hanya tingkat ampuannya;
Admin semua tampil; impor baris luar tingkat dilewati + dihitung;
regresi Input Nilai, deskripsi, kartu Online, dialog login, Data
Pengguna, Cetak Massal, Kokurikuler), harness server (filteredState wali
hanya TP kelasnya; mergeScoped menolak suntingan TP kelas lain dan
menerima TP kelasnya sendiri; Admin tidak berubah), dan kontrol negatif
v2.0.21 (wali 5B melihat TP Kelas 4; server menerima suntingan TP kelas
lain).
