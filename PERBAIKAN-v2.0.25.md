# Perbaikan v2.0.25 — Tombol Edit & Tambah Siswa di Peserta Didik

Tanggal: 2026-12-13
Checkpoint sebelum perubahan ini: `rapor-checkpoint-v2.0.24/`
(zip `Rapor-Digital-SD-Checkpoint-v2.0.24.zip`, commit live `f780cbe`).
Bila versi ini tidak disukai, aplikasi dapat dikembalikan persis ke
checkpoint tersebut (cara memulihkan ada di `CHECKPOINT.txt`).

## Laporan

Di menu **Peserta Didik**, tombol **Edit** pada baris siswa diklik
tetapi tidak terjadi apa-apa — formulir edit tidak terbuka dan tidak
ada pesan kesalahan di layar (dilaporkan 2026-12-13, halaman Peserta
Didik Kelas 4B sebagai Admin).

## Akar masalah

Di `BINDS.siswa`, handler klik tombol Edit dan tombol
**+ Tambah Siswa** memakai variabel `lkR`:

```js
siswaForm(siswaById(b.getAttribute("data-edit")), lkR||S.rombel)
siswaForm(null, lkR||S.rombel)
```

Padahal `lkR` hanya didefinisikan sebagai variabel lokal di dalam
`VIEWS.siswa` (`var lkR=rombelLingkup();`), tidak pernah didefinisikan
di `BINDS.siswa` dan bukan variabel global. Setiap klik Edit/Tambah
melempar `ReferenceError: lkR is not defined` sebelum `siswaForm()`
sempat dipanggil, jadi formulir tidak pernah terbuka. Tombol Hapus
tidak memakai `lkR`, jadi tetap bekerja.

Ini **bug lama, bukan regresi versi baru**: direproduksi persis sama
(error konsol `lkR is not defined`, formulir tidak terbuka) pada
v2.0.24, v2.0.23, v2.0.22, v2.0.21, v2.0.3, dan v2.0 — folder tertua
yang tersedia. Edit dan Tambah Siswa di menu Peserta Didik sudah mati
sejak itu; data siswa selama ini hanya bisa masuk lewat Impor CSV.

## Perbaikan

Satu baris di `BINDS.siswa`, persis seperti di `VIEWS.siswa`:

```js
var lkR=rombelLingkup();
```

Dengan begitu lingkup rombel yang diteruskan ke `siswaForm` sama
dengan yang ditampilkan daftar: Wali Kelas hanya rombel waliannya,
Admin/Kepala Sekolah `null` sehingga `lkR||S.rombel` berarti semua
rombel. Tidak ada perilaku lain yang diubah. `server.js` tidak
diubah (byte-identik dengan v2.0.24); deploy cukup 3 file
(`index.html`, `package.json`, `PERBAIKAN-v2.0.25.md`).

## Verifikasi

Headless Chromium (`verify-v225.js`), data demo + data uji:

- Admin: Edit siswa pertama membuka formulir berisi data siswa yang
  benar; mengubah nama orang tua lalu Simpan — nilai baru tampil di
  daftar; Edit siswa lain juga bekerja; **+ Tambah Siswa** membuka
  formulir kosong dan siswa baru tersimpan; Hapus tetap bekerja
  (dengan dialog konfirmasinya).
- Wali Kelas: Edit siswa rombelnya bekerja dan pilihan rombel di
  formulir hanya rombel waliannya.
- Regresi: panel Peringkat Kelas, kedua tombol Cetak Massal, kartu
  Online teal, hitungan tab Data Pengguna, lingkup TP v2.0.22,
  dialog login Sukses, kolom Kokurikuler, indikator Memuat data.
- Kontrol negatif: uji Edit yang sama pada v2.0.24 gagal dengan
  `lkR is not defined` (mereproduksi laporan), pada v2.0.25 lulus.

## Batasan jujur

- Belum diuji di perangkat asli dan belum di-deploy saat catatan ini
  ditulis.
- Perbaikan ini hanya menghidupkan kembali formulir Edit/Tambah;
  tidak mengubah aturan lingkup peran, isi formulir, atau cara simpan.
