# CLAUDE.md — Web Undangan Pernikahan

File ini dibaca otomatis oleh Claude Code setiap kali kerja di repo ini. Ikuti semua aturan di sini.

## 1. Ringkasan proyek

- **Jenis:** undangan pernikahan digital untuk **satu pasangan** (acara beneran), sekaligus jadi **portofolio** untuk bisnis undangan digital nanti. Kualitas dan kelengkapan fitur harus setara undangan berbayar.
- **Deadline:** **kurang dari 2 minggu** sampai siap disebar. Fitur inti dulu, poles belakangan.
- **Pemilik proyek:** Rakan. **Tidak bisa coding sama sekali.** Claude menulis semua kode; Rakan hanya mengisi data, mengecek hasil, dan deploy.
- **Mempelai:** **Gina & Ade** (nama panggilan; nama lengkap menyusul). Tulis urutan "Gina & Ade" di seluruh halaman.
- **Hosting:** GitHub (repo `gina-ade`) → Vercel, target alamat `gina-ade.vercel.app`.

## 2. Keputusan teknis

| Hal | Keputusan | Alasan |
|---|---|---|
| Stack | HTML + CSS + JavaScript polos (tanpa framework, tanpa build step) | Paling gampang dirawat non-coder; Vercel langsung serve file statis |
| Data pasangan | Semua di **satu file** `js/config.js` | Rakan cukup edit satu file untuk ganti nama, tanggal, rekening, dll. |
| RSVP & ucapan | **Google Sheets** lewat **Google Apps Script** (Web App) | Gratis, data langsung kelihatan, pasangan bisa ikut lihat |
| Domain | `namapasangan.vercel.app` | Bisa ganti ke domain sendiri nanti tanpa ubah kode |
| Target layar | **Mobile-first** (tamu buka dari WhatsApp di HP), tetap rapi di desktop | |

### Struktur folder

```
/
├── CLAUDE.md
├── index.html
├── css/style.css
├── js/
│   ├── config.js        ← SATU-SATUNYA file yang diedit Rakan
│   └── main.js
├── assets/
│   ├── img/             ← foto (cover, mempelai, galeri), WebP/JPG terkompres
│   ├── ornaments/       ← ornamen bunga (PNG transparan / SVG)
│   └── music/           ← lagu latar (MP3)
├── apps-script/Code.gs  ← disalin ke Google Apps Script, bukan dijalankan di Vercel
└── README.md            ← panduan langkah demi langkah untuk Rakan
```

## 3. Gaya visual

- **Tema:** Floral / rustic — bunga, sentuhan cat air, nuansa hangat.
- **Palet awal:** krem/ivory untuk latar, sage green & dusty rose untuk aksen, cokelat hangat untuk teks.
- **Palet sekarang (dipilih Rakan, 4 Des 2026, "Opsi B"):** disesuaikan dengan foto prewedding — krem/ivory untuk latar, cokelat sogan untuk teks & tombol, emas tua untuk aksen, ornamen bunga zaitun-emas. Bagian Hitung Mundur & RSVP pakai pita cokelat espresso (#2E241E) dengan teks krem & aksen emas.
- **Font (Google Fonts):** script untuk nama mempelai (mis. *Great Vibes* / *Parisienne*), serif untuk judul (mis. *Cormorant Garamond*), sans-serif untuk isi (mis. *Lato* / *Poppins*).
- **Animasi:** halus — fade/slide saat scroll, ornamen bunga bergoyang pelan. Jangan berat di HP murah.
- **Aset:** ornamen harus berlisensi bebas pakai komersial. Catat sumber dan lisensi di README.

## 4. Susunan halaman & fitur

1. **Cover / pembuka** — nama pasangan, tanggal, "Kepada Yth. [nama tamu]", tombol **Buka Undangan**. Musik mulai saat tombol ditekan (browser HP memblokir autoplay).
2. **Salam & ayat** — Assalamu'alaikum, basmalah, **QS Ar-Rum: 21** (teks Arab + terjemahan).
3. **Mempelai** — foto, nama lengkap, panggilan, "Putra/Putri dari Bapak … & Ibu …", Instagram (opsional).
4. **Countdown** ke hari H.
5. **Acara** — **akad & resepsi di satu tempat**: tanggal, jam akad, jam resepsi, gedung, alamat, **Google Maps embed** + tombol "Buka di Maps".
6. **Galeri** — grid foto, klik untuk lihat besar (lightbox), lazy loading.
7. **RSVP** — nama (otomatis dari link), hadir/tidak, jumlah orang → Google Sheets.
8. **Ucapan & doa** — form + daftar ucapan dari Sheets, terbaru di atas.
9. **Amplop digital** — rekening/e-wallet dengan tombol **Salin**, QRIS (opsional).
10. **Penutup** — terima kasih, doa, Wassalamu'alaikum, nama keluarga.
11. **Tombol musik** melayang (play/pause).

### Detail penting

- **Nama tamu:** `/?to=Budi+Santoso` → "Kepada Yth. Budi Santoso". Decode dengan benar (spasi, titik, gelar), tampilkan pakai `textContent` (jangan `innerHTML`). Tanpa `?to=` → "Tamu Undangan".
- **Google Sheets:** sheet `RSVP` (waktu, nama, kehadiran, jumlah) dan `Ucapan` (waktu, nama, pesan). Apps Script terima POST, sediakan GET untuk daftar ucapan. URL Web App disimpan di `config.js`. Kalau gagal, tampilkan pesan ramah.
- **Ucapan tidak pantas** dihapus manual dari Sheets — tidak perlu moderasi.

### Di luar cakupan (sekarang)

Love story/timeline, simpan ke kalender, live streaming, dress code. Jangan dibuat kecuali Rakan minta.

## 5. Performa

- Halaman pertama idealnya < ~3 MB. Foto lebar maks ±1200px, ±200–300 KB per foto.
- MP3 ±3–5 MB, dimuat setelah halaman tampil.
- Musik sebaiknya instrumental bebas royalti (karena juga dipakai portofolio publik).
- Tambah meta `og:title`, `og:description`, `og:image` supaya preview link di WhatsApp bagus.

## 6. Data (status: sebagian sudah ada)

Selama belum lengkap, pakai data dummy di `config.js` yang ditandai `// TODO`.

- [ ] Nama lengkap + panggilan kedua mempelai
- [ ] Nama orang tua (dan urutan anak, kalau mau)
- [ ] Tanggal, jam akad, jam resepsi
- [ ] Nama tempat, alamat, link Google Maps
- [ ] Foto: 1 cover, 1 pria, 1 wanita, 6–12 galeri
- [ ] Rekening/e-wallet (bank, nomor, atas nama) + QRIS
- [ ] Lagu latar
- [ ] Instagram mempelai (opsional)
- [ ] Teks penutup / nama keluarga

## 7. Rencana kerja (< 2 minggu)

1. **Hari 1–2:** kerangka halaman, tema floral, `config.js` dummy, nama tamu dari link, musik. Deploy pertama ke Vercel.
2. **Hari 3–5:** countdown, acara + peta, galeri, amplop digital.
3. **Hari 6–8:** Google Sheets + Apps Script untuk RSVP & ucapan, uji dari HP.
4. **Hari 9–10:** data asli, kompres foto, uji di Android, iPhone, dan browser bawaan WhatsApp.
5. **Hari 11+:** poles animasi, cek preview link WhatsApp, buat daftar link per tamu, sebar.

## 8. Cara Claude bekerja di proyek ini

- Pakai **Bahasa Indonesia santai** (gw/lu).
- Rakan tidak bisa coding: Claude yang membuat/mengubah file langsung. Jangan minta Rakan edit kode selain `config.js`.
- Setelah mengubah sesuatu, jelaskan singkat apa yang berubah dan cara mengeceknya.
- Langkah yang harus Rakan lakukan sendiri (Vercel, Apps Script, upload foto) dijelaskan **step by step, klik demi klik**.
- Commit dengan pesan yang jelas dalam Bahasa Indonesia.
- Jangan tambah library/framework baru tanpa alasan kuat dan tanpa bilang dulu.
- Keputusan desain yang belum jelas: kasih 2–3 pilihan konkret, bukan pertanyaan terbuka.
- Kode rapi dan diberi komentar, karena nanti jadi dasar template bisnis undangan.

## 9. Skill desain & pengecekan

- Kalau skill `design-taste-frontend` (TasteSkill) terpasang, pakai sebelum membuat atau mengubah tampilan. Arahannya tetap mengikuti bagian 3 (floral/rustic, undangan pernikahan Islami), bukan gaya website perusahaan/SaaS.
- Hindari tampilan "template AI": font Inter, gradasi ungu-biru, kartu di dalam kartu, ikon kotak bulat di atas setiap judul.
- Kalau Impeccable terpasang, jalankan `/critique` setelah tiap tahap selesai dan perbaiki poin yang lemah.
- Kalau Playwright terpasang, cek halaman di ukuran layar HP (±390px) dan desktop: screenshot tiap section, coba tombol Buka Undangan, musik, salin rekening, dan form RSVP/ucapan sebelum bilang tahap selesai.
- Kalau Rakan kasih screenshot undangan referensi, itu acuan utama desain, di atas aturan skill mana pun.
