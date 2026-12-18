# Perbaikan v2.0.40 — Jebakan dropdown Agama formulir siswa

Temuan live Kelas 2C: data Agama siswa hasil impor bisa bernilai
"Kristen Protestan", tetapi daftar pilihan Agama di formulir siswa
(`var AGAMA`) hanya
`["Islam","Kristen","Katolik","Hindu","Buddha","Khonghucu","Kepercayaan"]`.
Formulir Edit siswa Kristen Protestan menampilkan "Islam" (pilihan
pertama) terpilih, dan menyimpan formulir tanpa menyentuh Agama akan
menimpa agamanya menjadi Islam diam-diam. Nilai lama lain di luar
daftar (mis. "Nasrani") dan agama kosong mengalami jebakan yang sama.
Selain itu agama "Kepercayaan" selama ini jatuh ke kunci "islam",
sehingga siswa Kepercayaan mendapat baris Agama Islam dan mapel
Al-Qur'an di rapor.

Perubahan (online saja, `server.js` tidak berubah):

1. "Kristen Protestan" ditambahkan ke daftar pilihan Agama formulir
   siswa, sesudah "Kristen".
2. Nilai Agama tersimpan yang tidak ada di daftar pilihan ditampilkan
   sebagai pilihan terpilih sendiri, dan agama kosong tampil
   "(belum diisi)" terpilih. Menyimpan formulir Edit tanpa menyentuh
   Agama tidak pernah lagi mengubah agama siswa diam-diam.
3. `agamaKunci()` mengenali "Kepercayaan"/"Penghayat" sebagai kunci
   `kepercayaan`, bukan Islam. Baris agama siswa Kepercayaan memakai
   mapel Kepercayaan terdaftar bila ada, selain itu nama generik
   "Pendidikan Agama dan Budi Pekerti" (mapel generik terdaftar bila
   ada), dengan nilai/deskripsi fallback seperti v2.0.39, dan tanpa
   mapel kitab Al-Qur'an/Alkitab. Siswa Islam/Kristen/Katolik/Hindu/
   Buddha/Khonghucu tidak berubah. Saringan agama Input Nilai memakai
   kunci yang sama, jadi siswa Kepercayaan tidak lagi tampil di mapel
   Agama Islam/Al-Qur'an.
4. Tabel Data Peserta Didik kini punya kolom Agama (agama kosong
   tampil "(kosong)"), supaya wali/admin bisa memeriksa agama siswa
   tanpa membuka Edit satu per satu.
