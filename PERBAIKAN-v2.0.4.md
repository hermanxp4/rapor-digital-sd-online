# PERBAIKAN v2.0.4 (2026-12-06)

Bug: guru mapel PJOK (Wahidi, S.Pd) tidak bisa input nilai padahal rombel 4B sudah masuk di ampuannya.

## Akar masalah
Nama mapel "Pendidikan Jasmani, Olahraga, dan Kesehatan" mengandung koma.
Pencocokan ampuan guru memotong isi kolom "Mata Pelajaran Ampuan" di tiap
koma/titik koma (untuk beberapa ampuan), sehingga nama itu terpotong menjadi
"pendidikan jasmani" / "olahraga" / "dan kesehatan" — tidak ada yang cocok
dengan daftar Mata Pelajaran. Aplikasi menganggap guru tidak punya ampuan:
`ampuanDari()` mengembalikan [] dan server (`allowedIds`) mengirim mapel []
ke browser guru itu. Rombel (ampuRombel, berisi ID) tidak terpengaruh, jadi
4B tetap tampil — hanya mapelnya yang hilang. Ini satu-satunya mapel yang
namanya berkoma, jadi hanya guru PJOK yang kena. Data guru tidak salah dan
tidak perlu diubah.

## Yang diubah
- `index.html` — `ampuanDari(g)`: cocokkan dulu nama lengkap apa adanya
  (persis, tanpa peka huruf); hanya bila tidak cocok, pisah koma/titik
  koma untuk beberapa ampuan seperti sebelumnya.
- `server.js` — `allowedIds`, peran guru: logika yang sama (nama lengkap
  dulu, baru pisah koma/titik koma).
- Perilaku lain tidak berubah: ampuan beberapa mapel ("Matematika,
  Teknologi Informasi dan Komunikasi") tetap terpecah dan cocok semua;
  ampuan kosong/tidak dikenal tetap [].

## Uji
- Reproduksi dengan kode asli: sebelum perbaikan Wahidi 0 mapel cocok
  (client + server); sesudah perbaikan Wahidi cocok PJOK, rombel 4B,
  siswa 4B tetap terlihat; TIK dan multi-mapel tetap cocok.
- Suite server (fake-MySQL): 40/40 lulus.
- `node --check` server.js dan script utama index.html lolos.

## Deploy
- Naikkan `index.html`, `package.json`, `server.js`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: login sebagai Wahidi → menu Input Nilai Rapor → pemilih
  mapel menampilkan "Pendidikan Jasmani, Olahraga, dan Kesehatan" dan
  siswa 4B bisa diisi nilainya. Tidak perlu ubah data guru.
