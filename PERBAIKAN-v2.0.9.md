# PERBAIKAN v2.0.9 (2026-12-07)

Perbaikan atas v2.0.8 — ditemukan saat verifikasi build offline:
centangan TP di Input Nilai ternyata BELUM mengubah deskripsi di
Cetak Rapor.

## Akar masalah (v2.0.8)
- `gabungDeskripsi()` — jalur yang dipakai `raporData` untuk mengisi
  kolom Capaian di rapor — bila tidak ada teks deskripsi tersimpan,
  memanggil `buatDeskripsi()`, yang hanya memakai TP PERTAMA dan
  TERAKHIR dan tidak pernah membaca `S.ketercapaian`.
- `buatDeskripsiDua()` — fungsi yang membaca centangan TP (Tertinggi
  dari TP "Tercapai", Terendah dari TP "Belum") — di v2.0.8 hanya
  dipanggil dari ekspor CSV.
- Di v2.0.7 jembatan itu masih ada secara tidak langsung (textarea
  terisi otomatis lalu tersimpan sebagai teks `deskTinggi`/`deskRendah`
  dan dipakai rapor); v2.0.8 menghapus textarea sehingga jembatan itu
  putus. Akibatnya centangan TP hanya memengaruhi ekspor CSV.

## Perbaikan (index.html saja; server.js tidak berubah)
- `gabungDeskripsi()`: bila nilai ada DAN siswa/mapel itu punya
  centangan TP aktif, deskripsi diambil dari `buatDeskripsiDua()`
  (Tinggi + Rendah digabung). Bila belum ada centangan sama sekali,
  tetap memakai `buatDeskripsi()` — kata-kata rapor siswa yang belum
  dicentang TP-nya tidak berubah sepatah kata pun.
- Teks deskripsi yang sudah tersimpan (menu Deskripsi / teks lama)
  tetap diutamakan seperti sebelumnya; centangan TP hanya dipakai
  bila tidak ada teks tersimpan.
- Panduan (menu Panduan): kalimat tentang tombol "Lihat dan Edit
  Ketercapaian TP" yang sudah dihapus di v2.0.8 diganti dengan
  penjelasan dua kolom centang TP.

## Uji
- `node --check` script utama index.html lolos.
- Uji headless pada build offline v2.0.9: uji Bagian 10(e) — centangan
  TP "Tercapai" muncul di Capaian Tertinggi dan "Belum" di Capaian
  Terendah pada `raporData` — yang GAGAL di v2.0.8, kini harus lolos;
  seluruh 225 uji offline lolos.

## Deploy
- Naikkan `index.html`, `package.json`, dan file ini ke GitHub
  (repo hermanxp4/rapor-digital-sd-online); Railway TIDAK auto-deploy —
  picu manual via Settings → Check for updates → Update.
- Verifikasi: buka Input Nilai, centang satu TP di Tertinggi dan satu
  di Terendah untuk seorang siswa, Simpan, lalu buka pratinjau Cetak
  Rapor siswa itu — deskripsi capaian harus menyebut TP yang
  dicentang (bukan lagi TP pertama/terakhir).
