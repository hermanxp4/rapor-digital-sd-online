# Perbaikan v2.0.28 — Nilai Kokurikuler tidak hilang lagi

Tanggal: 13 Desember 2026

## Laporan

Nilai Kokurikuler sudah diisi (Terapkan "Cakap" ke semua siswa) dan
disimpan oleh wali kelas, tetapi setelah keluar/masuk kembali semua
kembali kosong "Pilih Capaian".

## Akar masalah (terbukti dengan reproduksi)

Kunci record Kokurikuler/P5 di aplikasi adalah
`siswaId|tahun|semester` (fungsi `getP5`), tetapi server mencari
record dengan kunci `siswaId` polos:

1. **Simpanan wali dibuang server.** Penggabungan di server
   (`mergeScoped`) untuk wali mengambil `p5[siswaId]`, padahal klien
   mengirim `p5["siswaId|2026/2027|Ganjil"]` — tidak pernah cocok,
   jadi nilai kokurikuler wali selalu dibuang walau dijawab berhasil
   (200). Guru mapel bahkan tidak digabung p5-nya sama sekali.
2. **Nilai tidak pernah dikirim kembali.** Penyaringan data saat
   login (`filteredState`) memakai kunci polos yang sama, sehingga
   wali/guru selalu menerima `p5` kosong — termasuk nilai yang diisi
   Admin. Inilah yang terlihat sebagai "hilang setelah login".
3. **Toast sukses tanpa menunggu server.** Tombol Simpan Nilai
   Kokurikuler menampilkan "Nilai kokurikuler tersimpan." seketika,
   sebelum jawaban server, jadi kegagalan simpan terlihat berhasil.
4. **Kegiatan lain hilang dari dropdown.** Daftar kegiatan diambil
   dari bidang `projek` record P5, padahal Simpan menimpa `projek`
   semua record dengan kegiatan terakhir. Sesudah menyimpan kegiatan
   pertama, kegiatan kedua hilang dari pilihan dan nilainya terlihat
   hilang.

Catatan, kehadiran, dan ekskul wali diperiksa sekalian: ketiganya
memakai kunci/bidang `siswaId` polos dan terbukti persisten, tidak
terkena bug ini.

## Perbaikan

- Server: `mergeScoped` menggabung record p5 berkunci komposit milik
  siswa dalam lingkup pengirim (wali rombelnya, guru ampuannya);
  `filteredState` mengirim record yang sama kembali saat login.
  Record siswa rombel lain tetap tidak bisa disentuh. Hapus siswa
  ikut membersihkan record p5 berkunci komposit (tanpa yatim).
- Klien: Simpan Nilai Kokurikuler menunggu jawaban server seperti
  formulir siswa v2.0.27 — toast sukses hanya bila server menerima;
  gagal berarti pesan galat tampil dan nilai tetap di tabel untuk
  dicoba lagi. Daftar kegiatan selalu memuat kegiatan terpetakan
  semester ini (Gerakan Senam Raga Ceria; Sekolahku Bersih, Tamanku
  Indah). Hapus siswa di klien ikut membersihkan record p5 komposit.

Deploy versi ini mengubah server juga: unggah 4 file (`index.html`,
`package.json`, `server.js`, `PERBAIKAN-v2.0.28.md`).

## Verifikasi

- Harness server asli (`test-server-v228.js`): v2.0.28 **18/18** —
  wali menerima p5 rombelnya; isi Cakap semua + kegiatan kedua
  2 kolom persisten; login kembali nilai tetap ada; nilai dari Admin
  tampil di wali; guru ampuan persisten dan luar ampuan ditolak;
  hapus siswa membersihkan record p5. Kontrol negatif server
  v2.0.27: 11 lulus/**7 gagal** tepat pada asersi p5 (wali menerima
  `p5={}`, simpanan koku tidak masuk server).
- E2E klien (`e2e-koku.js`, stub setia kontrak server v2.0.28):
  **9/9** — wali Terapkan Cakap semua → Simpan → masuk kembali nilai
  tetap Cakap; kegiatan kedua tetap di dropdown dan 2 kolomnya
  persisten; simpan gagal tanpa toast sukses; Admin persisten.
  Kontrol negatif klien v2.0.27: 6 lulus/**3 gagal** (kegiatan kedua
  hilang dari dropdown, toast sukses tampil walau server menolak).
- Regresi: suite verify-v226 terhadap v2.0.28 **30/30** (saring
  agama, Edit Siswa, Peringkat, Cetak Massal ×2, Online teal, tab
  Data Pengguna, lingkup TP, Kokurikuler 1+2 kolom, dialog login);
  e2e agama v2.0.27 **9/9**; harness server lama **85/85**, v227
  **19/19**, v222 **20/20**; `node --check` skrip utama (366.610
  byte) + `server.js` lolos.

## Batasan jujur

Nilai kokurikuler yang sudah terlanjur hilang sebelum versi ini
tidak bisa dikembalikan dari server — wali perlu mengisi ulang sekali
sesudah deploy. Dua pengguna mengubah record siswa yang sama
bersamaan: yang terakhir menyimpan menang per record. Belum diuji di
perangkat asli dan belum di-deploy saat catatan ini ditulis.
