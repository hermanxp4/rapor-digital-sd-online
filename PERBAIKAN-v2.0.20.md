# Perbaikan v2.0.20 — Kartu "Online" di Dashboard Terlihat (Latar Teal Eksplisit)

Tanggal: 2026-12-10. Sumber: `rapor-v219-fixed/` (v2.0.19) → `rapor-v220-fixed/`.

## ⚠️ CATATAN DEPLOY: `server.js` TIDAK PERLU DIUNGGAH

Versi ini **tidak mengubah `server.js`** (tetap SHA-256 `98af1033…`, sama seperti
v2.0.18–v2.0.19). Deploy cukup mengunggah `index.html`, `package.json`, dan
`PERBAIKAN-v2.0.20.md`.

## Latar

Setelah v2.0.18 live, Herman mengirim tangkapan layar dashboard sebagai Admin:
6 kartu Rekap Data berwarna, ditambah 1 kotak putih kosong di posisi kartu ke-7.
Pesan Herman: "kartu online belum ada". Kartu itu sebenarnya ADA di DOM — teks
"Online" dan angkanya terbaca bila dibaca dari DOM (itu sebabnya pemeriksaan
live v2.0.18 "lolos") — tapi secara visual tidak kelihatan.

## Akar penyebab (ditemukan di kode)

1. Kartu-kartu Rekap Data mendapat warna latar dari aturan CSS
   `.rekstats .stat:nth-child(1)` sampai `:nth-child(6)` (gradasi
   ungu/hijau/oranye/biru/oranye/marun).
2. Teks di dalam `.rekstats .stat` dipaksa putih: `.stat{color:#fff}`,
   `.slbl`/`.num` putih, `.sub` putih 82%, `.sicon` putih.
3. Kartu Online adalah anak ke-7 dalam grid `.rekstats` (ditambahkan setelah
   kartu "Peserta Ekskul", hanya untuk Admin) — tidak ada aturan
   `:nth-child(7)` — sehingga latarnya jatuh ke bawaan `.stat`
   (`background:var(--surface)`, terang) sementara tulisannya tetap putih.
   Hasilnya: kotak terang berisi teks putih yang tidak terbaca.
4. Varian tema Kaca juga hanya mendefinisikan `:nth-child(1..4)` untuk
   `.stat`, jadi perbaikan harus berlaku di semua tema, bukan hanya tema
   bawaan.

## Perbaikan (hanya `index.html`, hanya CSS)

Satu aturan baru, diletakkan setelah semua aturan `.stat:nth-child(...)` dan
setelah semua varian tema (Kaca, Islami, Ceria), tepat sebelum blok
`@media print`:

```css
#statOnline{background:linear-gradient(135deg,#00695C,#26A69A)}
```

Teal, berbeda dari 6 kartu lain. Karena memakai ID, aturan ini menang atas
aturan `.stat:nth-child(...)` di semua tema berdasarkan spesifisitas, dan
posisinya yang terakhir juga memenangi aturan lain yang setara.

## Yang tidak berubah

- Warna 6 kartu Rekap Data lain tidak diubah.
- Teks, ikon, angka, daftar nama, dan logika kartu Online tidak diubah:
  jumlah + nama pengguna aktif 5 menit terakhir, "—" bila gagal memuat,
  "1 (perangkat ini)" di mode offline.
- Menu Data Pengguna, Cetak Massal, Kokurikuler per kegiatan, indikator
  "Memuat data…", dan semua fitur lain tidak diubah.
- `server.js` tidak berubah (byte-identik dengan v2.0.18).

## Verifikasi

- `node --check` skrip utama lolos.
- Headless (puppeteer-core + hatch-chromium-sandbox, session tanpa password,
  muatDemo, sebagai Admin): computed style `#statOnline` menunjukkan gradasi
  teal (bukan `var(--surface)`); tangkapan layar dashboard menunjukkan kartu
  ke-7 berwarna teal dengan tulisan "Online" + angka terbaca; 6 kartu lain
  warnanya tidak berubah; dengan tema Kaca aktif kartu Online tetap berwarna
  dengan tulisan terbaca.
- Regresi: kartu Online (jumlah + nama), menu Data Pengguna (hitungan tab
  benar), Cetak Massal "6 rapor dalam 1 PDF", Kokurikuler Senam 1 kolom /
  Sekolahku Bersih 2 kolom, "Memuat data…" tetap ada.
- Kontrol negatif vs v2.0.19: computed style + tangkapan layar kartu ke-7
  berlatar terang dengan teks putih (tidak terbaca).

## Batasan jujur

- Bila tema lain di masa depan menimpa latar `.stat` dengan aturan yang juga
  memakai ID atau `!important`, aturan `#statOnline` ini bisa kalah — tetapi
  untuk 16 tema yang ada saat ini, aturan ini menang di semuanya karena
  spesifisitas ID dan posisinya yang terakhir.
- Perbaikan ini hanya soal tampilan. Data "Online" (heartbeat 120 detik,
  aktif 5 menit terakhir) tidak berubah.
