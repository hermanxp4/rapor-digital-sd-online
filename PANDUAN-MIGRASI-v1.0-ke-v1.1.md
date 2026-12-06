# Panduan Migrasi Data Lokal ke Rapor Digital SD Online

Panduan ini mencakup migrasi dari aplikasi lokal v1.0/v1.1 yang memakai `localStorage` ke versi online 2.0 yang memakai database terpusat.

## 1. Siapkan backup lokal

1. Jangan hapus aplikasi lokal sebelum migrasi selesai dan hasilnya diverifikasi.
2. Buka aplikasi lokal pada komputer/browser yang biasa digunakan.
3. Masuk sebagai Admin, buka menu **Backup & Restore JSON**, lalu pilih **Backup/Ekspor JSON**.
4. Simpan file, misalnya `backup-rapor-lokal-sebelum-online.json`, di dua lokasi aman.
5. Jangan mengedit isi JSON secara manual.

Jika data masih berasal dari v1.0, buka terlebih dahulu aplikasi v1.1 dan lakukan restore JSON lokal sesuai panduan lama. Pastikan sekolah, guru, rombel, siswa, nilai, kehadiran, ekstrakurikuler, catatan, P5, tanda tangan, dan gambar sekolah sudah benar.

## 2. Migrasi pertama ke server online

1. Buka alamat aplikasi online menggunakan browser yang memiliki sesi akun Manus pemilik proyek.
2. Pada pembukaan pertama, pilih **Masuk dengan akun Manus (Admin)**. Sistem membuat database awal dari data aplikasi lokal yang sedang dibuka.
3. Jika tombol tersebut tidak tersedia atau sesi Manus belum dikenali, masuk ke halaman melalui akun Manus terlebih dahulu, lalu muat ulang aplikasi.
4. Setelah bootstrap berhasil, data lokal pemilik dikirim ke database terpusat. Nomor versi server dimulai dari versi awal.
5. Keluar dan masuk kembali untuk memastikan sesi online tersimpan dengan benar.

Bootstrap hanya boleh dilakukan sekali pada database kosong. Jangan mengulang bootstrap untuk menggantikan data yang sudah ada; lakukan backup dan koordinasikan perubahan dengan Admin.

## 3. Atur pengguna dan penugasan

Setelah migrasi, Admin membuka **Data Guru** dan memeriksa setiap pengguna:

- Username login dan NIP.
- Peran login: Admin, Kepala Sekolah, Guru Mapel, atau Wali Kelas.
- **Mata Pelajaran Ampuan** untuk Guru Mapel.
- **Rombel yang Diampu Guru Mapel**; dapat memilih beberapa rombel dengan Ctrl/Cmd.
- **Wali Kelas Rombel** untuk Wali Kelas.

Password guru dibuat dari data pengguna lama/password default yang kompatibel. Setiap guru harus segera mengganti password melalui menu Profile. Akun yang baru dibuat Admin juga harus diuji dengan login masing-masing.

## 4. Verifikasi hasil migrasi

Lakukan pemeriksaan bersama sebelum aplikasi online dipakai:

- Identitas sekolah, tahun pelajaran, dan semester.
- Daftar guru, username, peran, mapel, dan rombel ampuan.
- Rombel, siswa, NIS/NISN, dan wali kelas.
- Beberapa nilai Guru Mapel pada setiap rombel.
- Tampilan Wali Kelas: seluruh nilai siswa pada rombel waliannya harus terbaca.
- Kehadiran, ekstrakurikuler, catatan, P5, deskripsi, tanda tangan, dan pratinjau/cetak rapor.

## 5. Aturan kerja setelah online

- Guru Mapel hanya dapat melihat dan menyimpan nilai/TP pada mapel dan rombel yang ditugaskan.
- Wali Kelas dapat memeriksa seluruh nilai siswa pada rombelnya, tetapi tidak mengambil alih input nilai mapel Guru Mapel.
- Setiap simpan otomatis menaikkan nomor versi server.
- Jika muncul pesan **data berubah oleh pengguna lain**, jangan memaksa menyimpan. Muat ulang halaman, periksa perubahan terakhir, lalu input ulang hanya bagian yang memang belum ada.
- Admin melakukan **Finalisasi & Kunci Periode** setelah pemeriksaan selesai. Setelah finalisasi, penyimpanan perubahan untuk periode itu ditolak agar nilai yang akan dicetak tidak berubah.

## 6. Urutan ringkas

**Backup lokal → buka online dengan akun Manus → bootstrap sekali → atur penugasan → uji login/peran → verifikasi data → kerja kolaboratif → backup berkala → finalisasi → cetak rapor**

## Catatan keamanan dan pemulihan

Database online adalah sumber data kerja bersama; backup JSON adalah cadangan tambahan, bukan pengganti sinkronisasi server. Simpan backup sebelum restore atau perubahan besar. Jika migrasi gagal, jangan menghapus database atau mengulang bootstrap tanpa pemeriksaan; gunakan backup lokal dan hubungi Admin proyek untuk menentukan langkah pemulihan.
