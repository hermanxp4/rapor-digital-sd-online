# PERBAIKAN v2.0.29 — Impor CSV Peserta Didik masuk ke rombel yang benar

Tanggal: 2026-12-14
Versi sebelumnya: 2.0.28 (checkpoint `rapor-checkpoint-v2.0.28/`, commit live 0af5132)

## Laporan

Herman, 2026-12-14 (foto): Admin, Data Peserta Didik, Rombel "Kelas 6B",
daftar kosong, toast "Impor selesai: 0 siswa masuk, 27 baris dilewati."

## Penyebab (terbukti, reproduksi headless dengan berkas CSV 6B asli)

Kolom Rombel pada CSV siswa kita bernilai `6 B`, sedangkan nama rombel di
aplikasi `Kelas 6B`. Pencocokan lama menuntut nama sama persis; bila gagal,
fallback-nya hanya memakai angka kelas, sehingga siswa masuk ke rombel
tingkat itu yang pertama ditemukan:

- Impor pertama CSV 6B: toast "27 siswa masuk", tetapi semuanya masuk ke
  **Kelas 6A**; daftar Kelas 6B tetap kosong.
- Impor ulang berkas yang sama: semua 27 baris duplikat NIS/NISN, toast
  "0 siswa masuk, 27 baris dilewati." — persis foto laporan, tanpa alasan.
- CSV 4B mengalami hal yang sama (masuk ke Kelas 4A).
- Baris berombel tidak dikenal (mis. `9 Z`) pun tetap diimpor ke rombel
  tebakan, dan CSV tanpa kolom rombel masuk ke rombel pertama.

## Perbaikan

- Pencocokan rombel toleran: `6 B`, `6B`, dan `Kelas 6B` menunjuk rombel
  yang sama (normalisasi huruf kecil, tanpa spasi/tanda, awalan "Kelas"
  diabaikan; tingkat + huruf rombel harus cocok).
- Nilai rombel yang tidak dikenal **dilewati dengan alasan**, tidak ditebak
  ke rombel lain. Angka tingkat saja (mis. `6`) hanya diterima bila rombel
  tingkat itu hanya satu.
- CSV tanpa kolom/nilai rombel memakai rombel yang sedang dipilih di filter
  halaman Peserta Didik, bukan rombel pertama.
- Toast hasil impor merinci sebab baris dilewati, contoh:
  "Impor selesai: 0 siswa masuk, 27 baris dilewati (27 duplikat NIS/NISN
  (sudah ada di aplikasi))." Sebab lain: rombel tidak ditemukan (disebut
  nilainya), nama kosong.
- Data siswa tidak diubah; duplikat tetap dilewati, tidak dobel.
- `server.js` tidak berubah (byte-identik dengan v2.0.28); deploy 3 file:
  `index.html`, `package.json`, `PERBAIKAN-v2.0.29.md`.

## Verifikasi

- `verify-v229.js` terhadap v2.0.29: **13/13 lulus** — impor CSV 6B asli
  27 masuk ke Kelas 6B dan tampil sesudah muat ulang; impor ulang 0 masuk
  dengan alasan duplikat, tidak dobel; CSV 4B 25 masuk ke Kelas 4B; baris
  rusak (rombel `9 Z`, nama kosong) dilaporkan sebabnya; CSV tanpa kolom
  rombel mengikuti filter terpilih; regresi Peringkat/Online/Cetak
  Massal/Edit Siswa.
- Kontrol negatif terhadap v2.0.28: 6 lulus / 7 gagal, tepat pada asersi
  impor (27 masuk ke 6A, toast tanpa alasan, 4B masuk ke 4A).
- Regresi: verify-v226 30/30, e2e-koku 9/9, e2e-agama 9/9 terhadap
  v2.0.29. `node --check` skrip utama (368.524 byte) dan `server.js` lolos.

## Yang perlu dilakukan sesudah deploy

27 siswa 6B kemungkinan sudah ada di aplikasi, tersimpan di rombel tingkat 6
yang pertama (Kelas 6A) dari impor sebelumnya. Periksa daftar Kelas 6A:

- Bila siswa 6B ada di sana: pindahkan satu per satu lewat Edit Siswa
  (ubah Rombel ke Kelas 6B), **atau** hapus mereka di Kelas 6A lalu impor
  ulang berkas CSV 6B — kali ini akan masuk ke Kelas 6B. Perhatian:
  menghapus siswa ikut menghapus nilai/kehadiran/catatan terkait, jadi bila
  nilai mereka sudah terisi, pilihan Edit lebih aman.
- Bila tidak ada di 6A: langsung impor ulang berkas CSV 6B; toast akan
  menunjukkan hasilnya beserta alasan bila ada baris dilewati.

Hal yang sama berlaku untuk rombel lain yang pernah diimpor dari CSV kita
(nilai Rombel `1 A` … `6 C`): periksa apakah siswanya berada di rombel
yang benar.

## Batasan jujur

- Nama rombel bentuk lain (mis. angka Romawi `VI B`) tidak dikenali dan
  akan dilewati dengan alasan "rombel tidak ditemukan".
- Duplikat ditentukan dari NIS atau NISN yang sama pada tahun pelajaran
  yang sama; siswa yang sudah ada tidak dipindahkan otomatis oleh impor.
- Belum diuji di perangkat asli dan belum di-deploy; menunggu persetujuan
  Herman. Kembaran offline belum dibuat.
