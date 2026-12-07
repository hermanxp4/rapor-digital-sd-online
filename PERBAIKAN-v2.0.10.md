# PERBAIKAN v2.0.10 (2026-12-07)

Atas permintaan Herman (screenshot rapor): deskripsi rapor SELALU
diawali "Mencapai Kompetensi dengan ...".

## Akar masalah (v2.0.9)
- Siswa TANPA centangan TP: `gabungDeskripsi()` memakai
  `buatDeskripsi()` lama yang dibuka "Menunjukkan penguasaan ..."
  (bukan "Mencapai Kompetensi dengan ...").
- Siswa di bawah KKTP: band terendah `buatDeskripsiDua()` dibuka
  "Mulai menunjukkan perkembangan dalam hal ..." — juga bukan frasa
  yang diminta.
- Tombol "buat" di menu Deskripsi (per siswa + "Buat Otomatis untuk
  yang Kosong") memakai `buatDeskripsi()` lama, sehingga teks yang
  dihasilkannya juga dibuka "Menunjukkan penguasaan ...".

## Perbaikan (index.html saja; server.js tidak berubah)
- `gabungDeskripsi()`: jalur otomatis SELALU memakai
  `buatDeskripsiDua()` — ada centangan TP maupun tidak (tanpa
  centangan: TP pertama → Tertinggi, TP terakhir → Terendah).
  `buatDeskripsi()` lama hanya tersisa sebagai pengaman bila hasil
  otomatis kosong (tidak terjadi bila nilai ada); tidak lagi dipakai
  jalur mana pun secara normal.
- Band nilai di bawah KKTP di `buatDeskripsiDua()`: kalimat Tertinggi
  menjadi "Mencapai Kompetensi dengan cukup baik dalam hal ..." —
  supaya pembuka frasa tetap seragam. CATATAN untuk Herman: siswa di
  bawah KKTP kini memakai kata "cukup baik" seperti siswa yang pas
  KKTP; kabari bila mau dibedakan (mis. tetap "Mulai menunjukkan
  perkembangan ...").
- Menu Deskripsi (tombol buat per siswa + Buat Otomatis) dan data demo
  memakai format baru yang sama.
- Siswa yang SEMUA TP-nya dicentang "Belum": Tertinggi memakai kalimat
  umum dari nama mapel ("... dalam hal materi <mapel> pada semester
  ini") supaya deskripsi tetap diawali "Mencapai Kompetensi dengan
  ..."; TP "Belum" tetap disebut semuanya di Terendah ("Perlu
  peningkatan dalam hal ..."). Tanpa ini deskripsinya akan diawali
  "Perlu peningkatan ..." karena tidak ada TP "Tercapai" untuk
  ditulis.
- TIDAK berubah: teks deskripsi yang sudah ditulis/disimpan guru di
  menu Deskripsi tetap dipakai apa adanya di rapor (tidak ditulis
  ulang); siswa tanpa nilai tetap "Belum dinilai pada semester ini."

## Uji
- `node --check` script utama index.html lolos.
- Uji headless pada build offline v2.0.10: seluruh 225 uji lama lolos
  + uji baru — deskripsi otomatis siswa tanpa centangan, siswa di
  bawah KKTP, dan hasil tombol buat di menu Deskripsi semuanya
  diawali "Mencapai Kompetensi dengan"; teks tersimpan guru tetap
  diutamakan.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka pratinjau Cetak Rapor seorang siswa yang belum
  dicentang TP-nya — deskripsi tiap mapel harus diawali "Mencapai
  Kompetensi dengan ...", bukan "Menunjukkan penguasaan ...".
