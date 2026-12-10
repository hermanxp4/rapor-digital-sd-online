# Perbaikan v2.0.21 — Dialog "Sukses" setelah login berhasil

## Permintaan Herman (2026-12-10)
Saat tombol **Masuk** ditekan dan username + password **benar**, tampilkan dialog
sukses seperti tangkapan layar yang dikirim Herman (aplikasi e-Rapor resmi):
lingkaran centang hijau, judul **"Sukses"**, teks
**"Login Sukses, halaman ini akan dialihkan dalam waktu kurang lebih 3-5 detik."**,
tombol **OK** biru muda. Bila username/password **salah**, dialog JANGAN tampil —
tetap pesan galat yang sudah ada.

## Yang berubah (hanya `index.html`; `server.js` tidak berubah)
- Fungsi baru `tampilDialogLoginSukses()`: memakai modal yang sudah ada
  (`openModal`), tampil di atas layar login, lalu masuk ke dashboard otomatis
  setelah ~4 detik, atau segera bila tombol **OK** ditekan. Masuk hanya sekali
  (penanda `sudah` + `clearTimeout`) walau OK ditekan menjelang timer habis.
- `lakukanLogin`, cabang sukses **mode online**: dialog menggantikan transisi
  langsung + toast "Selamat datang…".
- `lakukanLogin`, cabang sukses **mode lokal**: dialog menggantikan transisi
  langsung + toast "Selamat datang…".
- CSS baru `.login-ok` (teks tengah), `.login-ok-cek` (lingkaran hijau
  `&#10003;`, `#4CAF50` di atas ring `#C8E6C9`), `.btn-login-ok`
  (biru muda `#7CC4DC`, hover `#63B4D0`, tombol di tengah).
- Versi menjadi 2.0.21 (`APP_VERSION` + `package.json`).

## Yang TIDAK berubah
- Login **salah**: dialog tidak tampil; pesan galat
  "Username atau password salah." tetap seperti sebelumnya, tetap di layar login.
- Jalur darurat "data guru tidak ditemukan → dibuka sebagai Admin" tidak memakai
  dialog (tidak ada username/password yang diverifikasi) — tetap toast saja.
- Sesi sudah tersimpan **sebelum** dialog tampil, jadi menutup tab selama dialog
  tampil tidak membatalkan login; buka lagi langsung masuk dashboard.
- Mengklik scrim (area gelap di luar kartu) menutup dialog secara visual, tapi
  pengalihan ke dashboard tetap terjadi pada ~4 detik, sesuai teks dialog.
- Tidak ada panggilan jaringan baru; perubahan murni klien.

## Deploy
Cukup 3 file: `index.html`, `package.json`, `PERBAIKAN-v2.0.21.md`.
**Jangan unggah `server.js`** (tidak berubah sejak v2.0.18).

## Verifikasi
Lihat laporan verifikasi v2.0.21 (headless): login benar lokal + online
menampilkan dialog lalu masuk otomatis ~4 detik dan masuk segera bila OK
ditekan; login salah tidak menampilkan dialog; kontrol negatif v2.0.20
(login benar langsung dashboard, tanpa dialog); regresi kartu Online,
Data Pengguna, Kokurikuler, Cetak Massal.
