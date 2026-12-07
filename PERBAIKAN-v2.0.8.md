# PERBAIKAN v2.0.8 (2026-12-07)

Fitur atas permintaan Herman: Input Nilai seperti e-Rapor resmi
(screenshot e-Rapor 2026/2027 yang dikirim Herman).

## Yang berubah (index.html saja; server.js tidak berubah)
- Tabel Input Nilai Rapor kini: Nilai + dua kolom centang TP per siswa
  — "TP Yang diukur dan Tercapai dengan Optimal" dan "TP yang diukur
  dan Perlu Peningkatan" — sama seperti e-Rapor. TP yang ditampilkan
  adalah TP aktif mapel itu untuk kelas & semester berjalan
  (`tpUntukRombel`); bila mapel belum punya TP, kolom menampilkan
  petunjuk untuk menambah TP di menu Tujuan Pembelajaran.
- Saling kunci: satu TP tidak bisa dicentang di kedua kolom. Mencentang
  TP A di Tertinggi langsung mengosongkan dan mengunci centang TP A di
  Terendah (dan sebaliknya) — dikunci saat tampil dan saat diklik.
- Penyimpanan memakai tempat yang sama seperti sebelumnya
  (`S.ketercapaian`, kunci siswa|mapel|tahun|semester → {tpId:
  "Tercapai"|"Belum"}), jadi tanda lama dari dialog Ketercapaian tetap
  terbaca dan tersimpan bersama tombol Simpan Nilai Akhir (termasuk
  Ctrl+S). Deskripsi rapor tetap dibuat dari centangan ini
  (`buatDeskripsiDua`: Tertinggi dari TP "Tercapai", Terendah dari TP
  "Belum") — tidak ada perubahan data.
- Dua kolom teks deskripsi di halaman Input Nilai diganti oleh kolom
  centang ini. Teks deskripsi yang sudah tersimpan TIDAK dihapus dan
  tetap dipakai di rapor; menulis deskripsi manual tetap bisa di menu
  Deskripsi. Tombol "Isi Otomatis dari TP" dan "Lihat dan Edit
  Ketercapaian TP" beserta dialog modalnya dihapus karena fungsinya
  sudah ada langsung di tabel (0 referensi tersisa).
- Ekspor CSV Nilai Ini kini menulis deskripsi efektif: teks tersimpan
  bila ada, bila kosong memakai hasil otomatis dari TP (sebelumnya
  kolom deskripsi bisa kosong walau rapor menampilkan deskripsi
  otomatis).

## Uji
- `node --check` script utama index.html lolos.
- Uji tampilan headless dilakukan pada build offline v2.0.8: kolom
  centang TP tampil, saling kunci, simpan, deskripsi rapor.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka Input Nilai Rapor, pilih rombel & mapel yang punya
  TP — tiap siswa menampilkan centang TP di dua kolom; centang satu TP
  di Tertinggi lalu lihat centang yang sama di Terendah terkunci; tekan
  Simpan, muat ulang halaman, centang tetap ada; cek pratinjau rapor,
  deskripsinya memakai TP yang dicentang.
