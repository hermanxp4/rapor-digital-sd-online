# PERBAIKAN v2.0.5 (2026-12-06)

Bug: foto profil yang diupload Herman (Admin) tampil di profil SEMUA guru
mapel, padahal mereka belum upload foto.

## Akar masalah
Foto profil disimpan di SATU tempat bersama: `S.settings.fotoProfil`.
Tombol upload menulis ke sana, halaman Profil dan avatar atas membacanya
dari sana — jadi foto siapa pun yang terakhir upload menjadi foto semua
orang. Data guru tidak salah; tempat penyimpanannya yang salah.

## Yang diubah
- `index.html` — foto pindah ke data masing-masing guru (`g.fotoProfil`):
  Profil dan avatar membaca foto pengguna aktif; tombol upload menulis ke
  data guru yang sedang login; field default "" ditambahkan ke data guru
  baru dan migrasi `load()`; `validateRestoreData` memvalidasi foto tiap
  guru (backup lama tetap dibaca).
- `index.html` — `migrasiFotoProfil()`: foto bersama yang sudah ada
  (milik Herman) dipindahkan ke data guru Herman (cocok username `herman`
  atau nama "Herman, S.Pd") lalu tempat bersama dikosongkan. Migrasi
  berjalan di `load()` dan sesudah `onlineHydrate()` di `init()`. Bila
  data Herman tidak ada di perangkat itu (akun guru hanya menerima
  datanya sendiri), tempat bersama cukup dikosongkan — foto Herman TIDAK
  ditempel ke guru lain. Foto Herman yang sudah ada di datanya tidak
  ditimpa.
- `server.js` — `mergeScoped()`: sebelumnya perubahan data guru dari akun
  non-admin DIBUANG semua saat simpan, sehingga foto yang diupload guru
  mapel/wali akan hilang. Kini foto profil milik SENDIRI (cocok
  `guru_id`) ikut tersimpan; foto guru lain tidak bisa diubah dari akun
  ini. Admin tidak berubah (simpan seluruh state).

## Uji
- Migrasi (kode asli, 10 cek): foto pindah ke Herman, Wahidi tetap
  kosong, settings dikosongkan; di state terfilter guru, foto Herman
  tidak menempel ke Wahidi; foto Herman sendiri tidak ditimpa; tanpa
  foto bersama tidak berubah.
- `mergeScoped` (kode asli, 4 cek): foto guru/wali sendiri tersimpan,
  foto guru lain tidak bisa diubah.
- Suite server (fake-MySQL): 40/40 lulus.
- `node --check` server.js dan script utama index.html lolos.

## Deploy
- Naikkan `index.html`, `package.json`, `server.js`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: login sebagai Herman → Profil menampilkan fotonya; login
  sebagai guru mapel lain → Profil menampilkan inisial nama (bukan foto
  Herman) sampai guru itu upload fotonya sendiri. Foto Herman yang lama
  tetap ada di profil Herman (dipindahkan otomatis, tidak perlu upload
  ulang).
