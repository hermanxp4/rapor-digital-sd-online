# Perbaikan v2.0.17 — Kolom Subdimensi Input Nilai Kokurikuler Mengikuti Kegiatan

## Latar
Di e-Rapor resmi, kolom subdimensi pada tabel Input Nilai Kokurikuler mengikuti
kegiatan yang dipilih: "Gerakan Senam Raga Ceria" hanya menilai 1 subdimensi,
"Sekolahku Bersih, Tamanku Indah" menilai 2 subdimensi. Di aplikasi kita
(v2.0.15–v2.0.16) tabel hanya menampilkan satu subdimensi dalam satu waktu
(subdimensi aktif dipilih lewat dropdown Subdimensi), sehingga guru harus
berpindah-pindah subdimensi untuk menilai satu kegiatan.

## Pemetaan semester ini (2026/2027 Ganjil)
Pemetaan berasal dari tampilan e-Rapor resmi yang dikirim Herman. Semester ini
hanya ada 2 kegiatan, dimensinya hanya Kesehatan:

- "Gerakan Senam Raga Ceria" → Kesehatan: ["Kebugaran, kesehatan fisik, dan kesehatan mental"] (1 kolom)
- "Sekolahku Bersih, Tamanku Indah" → Kesehatan: ["Hidup bersih dan sehat", "Kesehatan Lingkungan"] (2 kolom)

Nama subdimensi persis seperti di `ALUR_PL` (ejaan tidak diubah, tidak ada
subdimensi baru). Pemetaan ditulis langsung di kode sebagai `SUB_PER_KEGIATAN`
di dekat `ALUR_PL`/`DIMENSI_PL`, karena halaman Admin Tema ditunda (tidak
dibuat pada versi ini).

## Perubahan
1. **Peta `SUB_PER_KEGIATAN` + helper `subTerpetakan(keg, dim)`** — mengembalikan
   daftar subdimensi yang dipetakan, atau `null` bila kegiatan/dimensi tidak
   punya pemetaan.
2. **Tabel (VIEWS.p5)** — bila kegiatan + dimensi yang dipilih punya pemetaan,
   tabel menampilkan satu kolom per subdimensi yang dipetakan (judul kolom =
   nama subdimensi), masing-masing dengan baris "#" berisi "Terapkan nilai ke
   semua siswa >>" dan dropdown "Pilih Nilai Untuk Semua" khusus kolom itu,
   serta satu dropdown "Pilih Capaian" per siswa per kolom. Dropdown `#p5Sub`
   disembunyikan dalam mode ini (kolom sudah ditentukan kegiatan). Bila tidak
   ada pemetaan, perilaku lama tetap: dropdown `#p5Sub` tampil + satu kolom
   subdimensi aktif.
3. **Pemilihan kegiatan (BINDS.p5, onchange `#p5Keg`)** — bila kegiatan yang
   dipilih punya pemetaan dan dimensi saat ini tidak dipetakan untuk kegiatan
   itu, dimensi otomatis beralih ke dimensi pertama yang dipetakan (Kesehatan),
   supaya tabel langsung muncul tanpa klik tambahan. Dropdown Dimensi tetap
   bisa diubah manual.
4. **Terapkan per kolom (BINDS.p5)** — tiap dropdown "Pilih Nilai Untuk Semua"
   memakai class `p5NilaiSemua` + atribut `data-sub`; hanya mengisi dropdown
   siswa di kolom itu. Tidak ada id ganda (id `p5NilaiSemua` dipertahankan
   hanya pada mode satu kolom, demi kompatibilitas).
5. **Simpan (BINDS.p5, `#btnSaveP5`)** — menulis semua kolom yang tampil:
   tiap select `.p5cap` dibaca `data-siswa` + `data-sub`, lalu ditulis ke
   `rec.koku[keg][dim][sub]`; nilai kosong menghapus entri itu (seperti
   perilaku lama). `rec.projek = keg` tetap. Jalur tanpa pemetaan (satu
   subdimensi) tetap bekerja seperti sebelumnya.
6. **Versi** — `APP_VERSION` dan `package.json` menjadi 2.0.17.

## Yang TIDAK berubah
- Halaman Admin Tema **tidak dibuat** (ditunda atas permintaan Herman).
- Daftar Dimensi tetap 8 butir (`DIMENSI_PL` tidak diubah); `ALUR_PL` tidak
  diubah; `raporData()` tidak diubah (kalimat per subdimensi dari v2.0.15
  sudah menangani beberapa subdimensi bernilai).
- `server.js` tidak berubah (byte-identik dengan v2.0.16).
- Cetak Massal, Alur Perkembangan, tema, login, dan peran tidak berubah.

## Catatan
- Pada dimensi tanpa teks alur (`ALUR_PL` kosong) dan tanpa pemetaan, Simpan
  melewatkan select tanpa `data-sub` (sebelumnya nilai sempat tersimpan di
  bawah kunci subdimensi kosong yang tidak bermakna).

## Batasan jujur
- Pemetaan tertulis di kode hanya untuk 2 kegiatan semester ini. Kegiatan baru
  lain jatuh kembali ke mode satu-subdimensi lewat dropdown Subdimensi, sampai
  pemetaan ditambah di kode atau halaman Admin Tema dibuat.
- Subdimensi di luar Kesehatan belum punya teks resmi di `ALUR_PL`, jadi
  modal Alur Perkembangan untuk dimensi lain tetap menampilkan
  "Belum tersedia".

## Verifikasi headless (puppeteer-core, Chromium sungguhan)
Skrip: `~/workspace/rapor-v215-diff/verify-v217.js` — **24/24 lulus** pada
`rapor-v217-fixed/index.html`:
- Senam: dimensi beralih otomatis ke Kesehatan; tabel 1 kolom ("Kebugaran,
  kesehatan fisik, dan kesehatan mental"); `#p5Sub` tersembunyi; 1 dropdown
  Terapkan; 6 select capaian.
- Sekolahku Bersih: tabel 2 kolom urut ("Hidup bersih dan sehat",
  "Kesehatan Lingkungan"); `#p5Sub` tersembunyi; 2 dropdown Terapkan dengan
  `data-sub` masing-masing; 12 select capaian.
- Terapkan Mahir di kolom 1 saja → kolom 1 Mahir 6/6, kolom 2 tetap kosong.
- Simpan → koku tersimpan untuk kedua subdimensi 6/6 siswa (Mahir + Cakap);
  tetap terisi setelah halaman p5 dimuat ulang; teks rapor memuat kalimat
  kedua subdimensi.
- Kegiatan baru tanpa pemetaan (lewat "Tambah kegiatan baru…") → `#p5Sub`
  tampil lagi, 1 kolom subdimensi aktif, simpan mode lama bekerja.
- Modal Alur Perkembangan menampilkan tabel 3 subdimensi Kesehatan.
- Cetak Massal tetap selesai "6 rapor dalam 1 PDF".
- `node --check` skrip utama lolos.

Kontrol negatif terhadap `rapor-v216-fixed`: **10 lulus, 14 gagal** — yang
lulus hanya perilaku lama (masuk, demo, modal kegiatan baru, toast simpan,
Cetak Massal); yang gagal tepat 14 asersi fitur baru beserta turunannya
(dimensi tidak beralih, kolom tetap "Belum tersedia", tidak ada Terapkan per
kolom, koku dua subdimensi tidak tersimpan, kalimat rapor tidak muncul).

- `index.html` v2.0.17 SHA-256: `9b09cf00200aee7386ae7d56b6ef96570cdb4055f3e29859aee4c8a5b9b9db40`
