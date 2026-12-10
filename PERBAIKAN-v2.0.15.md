# PERBAIKAN v2.0.15 — Cetak Massal + Input Nilai Kokurikuler ala e-Rapor

Port dua fitur dari artifact v49 ke sumber ONLINE (v2.0.14 → v2.0.15).
Murni klien: `server.js` TIDAK berubah (byte-identik dengan v2.0.14).

## Latar — artifact v49 adalah cabang lama
Artifact v48/v49 ternyata dibuat dari basis aplikasi yang jauh lebih lama
daripada v2.0.14: tanpa sistem tema (v2.0.12/13), tanpa perbaikan PJOK
(v2.0.4), tanpa checkbox TP e-Rapor (v2.0.8/9), tanpa "Mencapai
Kompetensi dengan..." (v2.0.10), tanpa foto per-guru (v2.0.5), tanpa
tampilRapor (v2.0.7). Karena itu HANYA kode kedua fitur yang diport,
potongan demi potongan dengan anchor unik — bukan salin file. (Catatan:
file referensi v48 dan v49 ternyata byte-identik; isolasi fitur
dilakukan terhadap v2.0.14, bukan terhadap v48.)

## Fitur 1 — Cetak Massal (menu Cetak Rapor)
Sebelumnya tombol bernama "Unduh Satu Rombel (PDF)": handler sinkron
tanpa progres, nama berkas `rapor-rombel-<nama>-<semester>-<tahun>.pdf`.
Yang diport dari v49:
- Label tombol jadi "Cetak Massal (Satu PDF)"; kotak
  `<div id='ckProgress'>` di bawah toolbar; kalimat penjelas di intro
  halaman Cetak Rapor.
- Handler baru: cek rombel kosong (toast), nama berkas lewat
  `berkasAman("rapor-massal-<rombel>-<semester>-<tahun>") + ".pdf"`
  (hanya ASCII — nama non-ASCII pernah membuat unduhan bernama
  "download" tanpa ekstensi), progres "Menyiapkan..." lalu
  "Membuat rapor i dari N...", ringkasan "N rapor dalam 1 PDF".
- `unduhRaporPDF(dataList, namaFile, btn, opts)` diganti utuh dengan
  versi v49 (diff hanya 5 hunk): render per siswa dalam potongan async
  (`setTimeout` antar siswa) supaya progres sempat digambar, dengan
  callback `progres`/`selesai`/`gagal`. `opts` opsional — unduh rapor
  per siswa (3 argumen) tetap berfungsi seperti sebelumnya.
- Isi tiap rapor dibangun `raporData()` yang sama seperti cetak per
  siswa, jadi isinya tidak bisa berbeda; semua siswa ikut tercetak
  (yang belum dinilai tampil "Belum dinilai").

## Fitur 2 — Input Nilai Kokurikuler ala e-Rapor (menu Nilai Kokurikuler)
Sebelumnya tiap siswa punya kartu sendiri: 6 dropdown dimensi P5
(predikat "Mulai Berkembang" s.d. "Sangat Berkembang") + nama projek +
catatan. Yang diport dari v49 (hanya tampilan/cara input):
- Blok CSS baru "Input Nilai Kokurikuler (format e-Rapor)".
- Kartu "INPUT NILAI KOKURIKULER" dengan 3 dropdown: Pilih Kelompok
  (rombel — memakai `validRombelPilihan`, jadi batasan peran Wali Kelas
  tetap berlaku), Pilih Kegiatan Kokurikuler (daftar dari projek yang
  sudah tersimpan + "＋ Tambah kegiatan baru…" yang membuka modal),
  Pilih Dimensi Profil Lulusan (8 dimensi).
- Tombol "Alur Perkembangan" (ikon info) membuka modal "Alur
  Perkembangan Profil Lulusan Jenjang SD": "Dimensi <nama>" + tabel
  No/Subdimensi/Berkembang/Cakap/Mahir; Close/✕ menutup.
- Tabel "Capaian Subdimensi Profil Lulusan": baris "#" berisi
  "Terapkan nilai ke semua siswa >>" + dropdown "Pilih Nilai Untuk
  Semua" (Berkembang/Cakap/Mahir) yang langsung mengisi dropdown semua
  siswa (hanya di layar — tersimpan saat Simpan ditekan); tiap baris
  siswa: No, Nama, NISN, NIS, dropdown "Pilih Capaian".
- Nilai baru tersimpan pada bidang `koku` di catatan P5 yang sama
  (`koku[kegiatan][dimensi][subdimensi]`); `getP5()` kini menginisialisasi
  `koku:{}`. Simpan tetap lewat tombol Simpan yang sama; toast baru
  "Nilai kokurikuler tersimpan."
- **Penghubung ke rapor (perbaikan saat verifikasi port):** UI baru
  menyimpan ke `koku`, tetapi `raporData()` semula hanya membaca format
  lama `p5.dim` — nilai baru tidak pernah masuk cetak rapor (celah yang
  sama ada di artifact v49). v2.0.15 memperbaiki ini: `raporData()`
  kini juga membangun kalimat dari `koku` — satu kalimat per
  subdimensi bernilai, pola kalimat sama seperti kalimat lama
  ("Pada dimensi X, subdimensi Y, capaian ananda: Z.") — digabung
  setelah kalimat lama (dim/projek/catatan). Format rapor tidak
  berubah, hanya sumber kalimatnya bertambah.
- Batasan jujur: nilai lama (format P5 lama, `dim` per indeks dimensi)
  tetap tampil di cetak rapor, tetapi TIDAK tampil di layar input baru
  karena `nilaiKokuOf` hanya membaca `koku` — daftar dimensi baru
  (`DIMENSI_PL`, 8 butir) dan lama (`DIMENSI_P5`, 6 butir) namanya tidak
  sama persis, jadi tidak dipetakan (memetakan berarti mengarang).
  Isi ulang lewat tampilan baru bila perlu; setelah disimpan sekali,
  nilai itu tampil di layar dan di rapor.
- Data `ALUR_PL` baru: hanya dimensi Kesehatan yang teks resminya
  tersedia (dari tampilan e-Rapor yang dipakai sekolah); dimensi lain
  menampilkan "Belum tersedia" — teks deskripsi tidak dikarang.

## Yang TIDAK berubah
- `server.js`, login, peran dan batasannya, data tersimpan (bidang lama
  `dim`/`projek`/`catatan` tetap ada dan tetap dibaca rapor), format
  dan isi rapor, 16 tema, Input Nilai (checkbox TP), deskripsi,
  halaman lain. Teks Panduan diperbarui mengikuti tampilan baru.
- Batasan lama yang masih berlaku: hapus TP oleh wali/guru belum tembus
  ke server (sejak v2.0.14 — hapus TP sementara lewat Admin).

## Pengujian (headless, puppeteer; masuk lewat session, tanpa password)
- Skrip utama: `node --check` lolos.
- Suite `rapor-v215-diff/verify-v215.js`: **24 lulus, 0 gagal** —
  massal (label, #ckProgress, unduh per siswa, progres, ringkasan
  "6 rapor dalam 1 PDF", nama berkas
  `rapor-massal-4B-DEMO-Ganjil-2026-2027.pdf`), kokurikuler (3 dropdown,
  modal kegiatan baru, subdimensi Kesehatan 3, tabel 6 siswa, modal Alur,
  tutup modal, Terapkan 6/6 Mahir, toast simpan, tersimpan di
  localStorage, tetap Mahir setelah muat ulang), regresi (16 tema,
  halaman TP, layar login, password salah ditolak).
- Kontrol negatif (suite yang sama terhadap v2.0.14): **7 lulus,
  17 gagal** — yang lulus hanya perilaku lama (masuk, demo, unduh per
  siswa, 16 tema, TP, login); yang gagal tepat 17 asersi fitur baru
  (label lama "Unduh Satu Rombel (PDF)", tanpa #ckProgress/progres/
  ringkasan, tanpa kartu/dropdown/modal/tabel kokurikuler baru).
- Suite penghubung `rapor-v215-diff/verify-v215b.js`: **9 lulus,
  0 gagal** — nilai kokurikuler baru (Kesehatan, 6/6 Mahir) tersimpan
  ke `koku` dan kalimatnya muncul di teks rapor (`raporData`); nilai
  lama `dim[0]` tetap tampil di rapor; Cetak Massal tetap selesai
  "6 rapor dalam 1 PDF".
- SHA-256 `index.html` v2.0.15 (setelah perbaikan penghubung):
  `2bc212e70df54278cc9fe6bc5c188f1870173fbaa742562873cf1c5bad5b04ca`
- File yang diubah: `index.html`, `package.json` (versi 2.0.15),
  ditambah dokumen ini. Diff v2.0.14→v2.0.15: 263 baris, semua hunk
  tepat pada kedua fitur (CSS, berkasAman, unduhRaporPDF, cetak,
  seksi P5, Panduan, versi).
