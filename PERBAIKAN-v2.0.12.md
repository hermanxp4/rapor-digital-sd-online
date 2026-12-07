# PERBAIKAN v2.0.12 — Menu Tema Aplikasi (10 tema)

Tanggal: 2026-12-07. Sumber: `rapor-v211-fixed/` → `rapor-v212-fixed/`.
Server tidak berubah (tetap v2.0.2).

## Yang ditambahkan
- Menu baru **"Tema Aplikasi"** (setelah "Tentang", terlihat semua peran):
  10 tema modern — **Marun e-Rapor** (bawaan, tetap default), **Senja**,
  **Samudra**, **Zamrud**, **Royal**, **Aurora**, **Sakura**, **Mint**,
  **Malam Neon** (gelap), **Kaca** (glassmorphism, tembus pandang).
- Halaman Tema menampilkan kartu pratinjau tiap tema (strip bar atas +
  sidebar + contoh tombol/teks). Klik kartu (atau Enter/Spasi) langsung
  menerapkan tema; kartu aktif berlabel "Aktif", Marun berlabel "Default".
- Yang ikut tema: warna sidebar (gradien), bar atas (gradien), spanduk
  sambutan, tombol utama (gradien), tombol ghost, judul bagian, avatar,
  foto profil placeholder, footer, dan seluruh permukaan/kartu/tabel
  (lewat variabel CSS). Menu aktif kini pil gradien (dulu emas); hover
  menu kini putih tembus pandang.
- **Kaca**: latar gradien ungu-pink, semua permukaan jadi kaca buram
  (`backdrop-filter: blur`) — sidebar, bar atas, spanduk, kartu, panel,
  kartu statistik (gradien warna dibuat tembus pandang), footer.
- Perbaikan keterbacaan yang ditemukan saat pratinjau: tombol ghost kini
  memakai warna teks `var(--ink)` (dulu `var(--navy)`) sehingga tetap
  terbaca di tema gelap; palet Sakura diperdalam (sidebar/bar atas/
  spanduk pink tua) karena putih di pink muda terlalu samar; teks bar
  atas di tema Kaca diberi bayangan halus.

## Keputusan desain (penting)
- **Tema disimpan PER PERANGKAT di localStorage** (kunci
  `raporDigitalSD_tema`), BUKAN di `S.settings`. Alasan: `mergeScoped()`
  server membuang perubahan `settings` dari guru/wali, sehingga tema di
  settings akan hilang saat guru/wali menyimpan; dan tema memang
  preferensi tampilan pribadi (tiap perangkat boleh beda). Konsekuensi:
  tema **tidak ikut backup/restore** dan tidak menambah versi state /
  tidak menimbulkan konflik 409. Diterapkan di setiap `render()`,
  termasuk layar login.
- **Cetak rapor TIDAK ikut tema**: CSS print (`.sheet`/`.rpage`/`.rt`)
  memakai warna eksplisit tanpa `var()`, dan jendela print tidak membawa
  `data-tema` — rapor selalu hitam-putih resmi. Halaman Tema menuliskan
  hal ini di bawah kartu.
- Tema tidak valid di localStorage (mis. ketikan tangan) kembali ke Marun.

## Verifikasi (headless Chromium, aplikasi asli)
- `node --check` skrip utama: OK.
- 13/13 uji Puppeteer: default Marun; ganti tema mengubah gradien sidebar;
  10 kartu tema + label Aktif benar; klik kartu Kaca; latar Kaca gradien
  ungu + kartu tembus pandang; tema tidak valid ditolak; tema bertahan
  setelah reload; tema Malam Neon teks terang + tombol ghost terbaca.
- Screenshot aplikasi asli: halaman Tema (Samudra aktif) dan dashboard
  (Kaca) — keduanya tampil benar.

## Batas yang diketahui
- `backdrop-filter` (Kaca) bisa terasa berat di HP lama; itu satu tema
  dari sepuluh, pengguna bisa kembali ke tema lain kapan saja.
- Kartu statistik dashboard dan kartu panduan tetap memakai gradien
  warna tetapnya (sengaja, sudah warna-warni) di semua tema.
- `.imphead` kini memakai `var(--sky2)`; di tema gelap tampil gelap.
