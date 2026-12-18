# Perbaikan v2.0.39 — Baris Agama Non-Muslim di Rapor

Keluhan: siswa non-Muslim Kelas 2C, baris mata pelajaran agamanya
tidak tampil di rapor dan deskripsinya juga tidak tampil.

Penyebab yang mungkin di data (perbaikan kokoh terhadap semuanya,
tanpa mengubah data tersimpan siswa):

- varian agama (mis. Kristen Protestan) kelompoknya bukan
  "Kelompok A (Umum)" atau `tampilRapor=false`, sehingga barisnya
  tersaring keluar dari rapor;
- nama varian beda dari nama kanonis (tanpa "Protestan", ejaan
  "Katholik", nama pendek "Pendidikan Agama Hindu") sehingga tidak
  dikenali sebagai mapel agama — tampil untuk semua siswa, dan
  migrasi menambah duplikat kanonis kosong;
- nilai/deskripsi terlanjur diinput di mapel agama generik atau
  varian agama lain, sedangkan rapor hanya membaca varian terpilih.

Perubahan (online saja, `server.js` tidak berubah):

1. Baris Agama selalu tampil sebagai Wajib nomor 1 sesuai agama
   siswa, apa pun kelompok/`tampilRapor` varian itu. Mapel agama
   lain tetap tidak tampil. Bila varian/generik tidak terdaftar sama
   sekali, baris tampil dengan nama kanonis.
2. Pencocokan varian agama fleksibel dari kata kunci nama mapel
   (islam; kristen/protestan/nasrani; katolik/katholik; hindu;
   buddha/budha; khonghucu/konghucu). `agamaKunci()` juga mengenali
   "Nasrani", "Katholik", "Budha", "Konghucu" pada data siswa.
   Saringan agama Input Nilai memakai pengenalan yang sama.
3. Nilai + deskripsi baris Agama mengutamakan record varian
   terpilih; bila kosong, memakai record generik/varian lain milik
   siswa yang punya nilai/deskripsi (tampilan saja, data tidak
   dipindah). Deskripsi tetap selalu ada teksnya. Leger dan Cek
   Kelengkapan memakai nilai fallback yang sama.
4. Migrasi menormalisasi varian agama terdaftar menjadi
   "Kelompok A (Umum)" dan tidak tersembunyi dari rapor (idempoten,
   tidak menghapus mapel/nilai/TP), tidak lagi menambah duplikat
   kanonis bila varian kata kunci sudah ada, dan normalisasi yang
   sama dijalankan sesudah state online dimuat (hanya menyesuaikan
   mapel yang sudah ada, aman pada state tersaring guru/wali).
5. Siswa Muslim, mapel lain, dan mapel kitab (Al-Qur'an/Alkitab)
   berperilaku seperti sebelumnya.
