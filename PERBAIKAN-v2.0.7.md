# PERBAIKAN v2.0.7 (2026-12-07)

Fitur baru atas permintaan Herman: mapel bisa disembunyikan dari
cetak rapor — kasusnya Budaya Banjar.

## Masalah
Budaya Banjar adalah mapel bawaan "Mata Pelajaran Pilihan" yang selalu
tampil di cetakan rapor (`mapelUntukRapor` bahkan menempatkannya di
posisi 2 kelompok Pilihan). Menghapusnya dari menu Mata Pelajaran TIDAK
berhasil: `migrasiMapelPilihan()` menambahkan lagi mapel itu setiap
aplikasi dibuka. Mengubah kelompoknya juga tidak membantu: keempat
kelompok mapel semuanya tercakup GRUP_WAJIB/GRUP_PILIHAN. Tidak ada
pengaturan sembunyikan sebelumnya.

## Yang ditambahkan (index.html saja; server.js tidak berubah)
- Formulir Mata Pelajaran (tambah & edit) mendapat checkbox
  "Tampilkan di cetak rapor" (tercentang bawaan). Nilainya disimpan
  sebagai `m.tampilRapor` (boolean; mapel lama tanpa field ini
  dianggap tampil, jadi tidak ada migrasi data).
- `mapelUntukRapor()`: mapel dengan `tampilRapor===false` tidak masuk
  rapor sama sekali — berlaku untuk kelompok Wajib, Pilihan, maupun
  baris TIK (Kelas 3–6) yang selama ini ditambahkan lewat jalur
  terpisah. Nilai, TP, dan menu lain (Input Nilai, Leger, Cek
  Kelengkapan, grafik) TIDAK berubah; mapel bisa dicentang lagi
  kapan saja.
- Daftar Mata Pelajaran menampilkan lencana "tidak dicetak" di samping
  nama mapel yang disembunyikan.
- Field baru bertahan di backup/restore JSON (`validateRestoreData`
  mengembalikan data apa adanya) dan tersinkron ke server lewat state
  seperti field mapel lainnya.

## Cara memakai (untuk Herman)
Menu Mata Pelajaran → Edit pada "Budaya Banjar" → hilangkan centang
"Tampilkan di cetak rapor" → Simpan. Cek di pratinjau Cetak Nilai:
Budaya Banjar tidak ada lagi di rapor; nilai Budaya Banjar yang sudah
diinput tetap tersimpan dan tetap terlihat di Input Nilai / Leger.

## Uji
- `node --check` script utama index.html lolos.
- Uji tampilan headless (render halaman Tentang untuk Admin dan Guru
  Mapel) dilakukan pada build offline v2.0.7: mapel
  `tampilRapor===false` tidak muncul di `mapelUntukRapor` (wajib,
  pilihan, TIK); mapel tanpa flag tetap tampil; flag bertahan di
  restore; formulir menyimpan flag.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka menu Mata Pelajaran, edit Budaya Banjar, hilangkan
  centang "Tampilkan di cetak rapor", simpan — di daftar mapel muncul
  lencana "tidak dicetak", dan di pratinjau rapor Budaya Banjar hilang.
