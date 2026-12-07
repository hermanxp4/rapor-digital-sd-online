# PERBAIKAN v2.0.13 — 6 tema baru (total 16 tema)

## Yang berubah
- Menu **Tema Aplikasi** bertambah 6 tema dari gambar showcase Herman:
  1. **Ocean Blue** — biru laut dalam (lebih gelap dari Samudra).
  2. **Purple Elegan** — ungu elegan dengan aksen lilac (lebih terang dari Royal).
  3. **Hijau Islami** — hijau islami + siluet masjid (SVG) di spanduk sambutan.
  4. **Merah Semangat** — merah menyala (lebih terang dari Marun).
  5. **Dark Mode Modern** — mode gelap slate modern (berbeda dari Malam Neon yang ungu).
  6. **Ceria Kids** — ceria langit-oranye-pink + strip pelangi di bawah bar atas.
- 10 tema lama (Marun, Senja, Samudra, Zamrud, Royal, Aurora, Sakura, Mint,
  Malam Neon, Kaca) **tidak diubah sama sekali** — termasuk Kaca yang
  tetap seperti v2.0.12 (Herman memilih "Tetap Kaca yang sekarang").
- Tema tetap per-perangkat (localStorage `raporDigitalSD_tema`), tidak ikut
  backup/restore, tidak mengubah data sekolah. Cetak rapor tetap hitam-putih.

## Catatan
- Ocean Blue / Purple Elegan / Hijau / Dark memang dekat dengan Samudra /
  Royal / Zamrud / Malam Neon — disampaikan ke Herman sebelum menambah, dan
  Herman memilih "Tambah semua, jadi 16 tema".
- Siluet masjid hanya hiasan CSS (data-URI), bukan gambar eksternal; tidak
  ada file tambahan dan tidak ada panggilan jaringan.
