# PERBAIKAN v2.0.11 (2026-12-07)

Atas permintaan Herman (screenshot e-Rapor): kolom Peringkat di menu
Nilai Tersimpan, setelah Rata-rata.

## Yang berubah (index.html saja; server.js tidak berubah)
- Tabel Nilai Tersimpan kini: Peserta Didik | tiap mapel | Rata-rata |
  **Peringkat** | Status. Peringkat dihitung per rombel dari rata-rata
  tertinggi (rata-rata yang sama seperti sebelumnya: rerata mapel
  yang sudah dinilai saja).
- Rata-rata sama berbagi peringkat yang sama (mis. dua siswa rata-rata
  90 sama-sama peringkat 1, siswa berikutnya peringkat 3).
- Siswa yang belum punya nilai sama sekali tidak diberi peringkat
  (tanda "–").
- Ekspor "Rekap Nilai (CSV)" di halaman yang sama ikut menyertakan
  kolom Peringkat setelah Rata-rata.
- Catatan kaki halaman menjelaskan aturan peringkat.
- TIDAK berubah: cara hitung rata-rata, predikat, dan Status
  (Lengkap/Belum lengkap); Leger Nilai tidak disentuh.

## Uji
- `node --check` script utama index.html lolos.
- Uji headless pada build offline v2.0.11: kolom Peringkat tampil
  setelah Rata-rata; urutan peringkat benar termasuk seri (1, 2, 2,
  4); siswa tanpa nilai mendapat "–"; CSV memuat kolom Peringkat;
  seluruh uji lama lolos.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka Nilai Tersimpan, pilih rombel — kolom Peringkat
  tampil setelah Rata-rata; siswa dengan rata-rata tertinggi
  berperingkat 1.
