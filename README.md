# Undangan Digital Gina & Ade

Undangan pernikahan digital (HTML + CSS + JavaScript polos, tanpa build step).
Target alamat: **https://gina-ade.vercel.app**

---

## Status pengerjaan

| Tahap | Isi | Status |
|---|---|---|
| 1 | Kerangka halaman, tema floral, `config.js` dummy, nama tamu dari link, musik | ✅ selesai |
| 2 | Countdown, acara + peta, galeri, amplop digital | ✅ selesai (foto & rekening masih contoh) |
| 3 | RSVP & ucapan ke Google Sheets | ⏳ |
| 4 | Data asli, kompres foto, uji di berbagai HP | ⏳ |
| 5 | Poles animasi, cek preview WhatsApp, daftar link per tamu | ⏳ |

---

## 1. Mengganti data undangan

Semua data ada di **satu file**: `js/config.js`. File lain tidak perlu disentuh.

Cara edit langsung di GitHub (tanpa install apa pun):

1. Buka repo **gina-ade** di github.com.
2. Klik folder **js** → klik file **config.js**.
3. Klik ikon **pensil** (✏️ "Edit this file") di kanan atas kotak kode.
4. Ganti teks di antara tanda kutip `"..."`. Jangan hapus tanda kutip, koma, atau kurung kurawal.
5. Baris yang ada tulisan `// TODO` masih data contoh — semuanya wajib diganti.
6. Klik tombol hijau **Commit changes...** → klik **Commit changes** lagi.
7. Tunggu ±1 menit, Vercel otomatis memperbarui website.

Tips: kalau ragu, kirim datanya ke Claude saja, biar Claude yang isi.

---

## 2. Deploy pertama ke Vercel (sekali saja)

1. Buka **https://vercel.com** → klik **Sign Up** → pilih **Continue with GitHub** → izinkan akses.
2. Setelah masuk dashboard, klik **Add New...** (kanan atas) → pilih **Project**.
3. Di daftar "Import Git Repository", cari **gina-ade** → klik **Import**.
   - Kalau repo tidak muncul: klik **Adjust GitHub App Permissions** → pilih akun GitHub → centang repo **gina-ade** → **Save**.
4. Di halaman "Configure Project":
   - **Project Name:** `gina-ade` (ini yang menentukan alamat `gina-ade.vercel.app`)
   - **Framework Preset:** pilih **Other**
   - Bagian lain biarkan apa adanya.
5. Klik **Deploy**. Tunggu sampai muncul tulisan selamat / konfeti.
6. Klik **Continue to Dashboard** → di bagian **Domains** terlihat alamatnya. Klik untuk membuka.

Setelah ini, setiap ada perubahan di branch `main` (dari Claude atau edit `config.js`), Vercel otomatis deploy ulang.

> Kalau nama `gina-ade` sudah dipakai orang lain, Vercel akan memberi alamat lain (mis. `gina-ade-xxxx.vercel.app`). Kabari Claude supaya alamat di preview WhatsApp ikut disesuaikan.

---

## 3. Link per tamu

Tambahkan `?to=` + nama tamu di belakang alamat. Spasi ditulis `+` atau `%20`:

```
https://gina-ade.vercel.app/?to=Budi+Santoso
https://gina-ade.vercel.app/?to=Dr.+H.+Ahmad+Fauzi
```

Cover akan menampilkan **"Kepada Yth. Bapak/Ibu/Saudara/i — Budi Santoso"**.
Tanpa `?to=`, tertulis **"Tamu Undangan"**.

Daftar link untuk semua tamu akan dibuatkan di tahap 5.

---

## 4. Menambahkan lagu latar

1. Siapkan file MP3 instrumental, ukuran ±3–5 MB, **bebas royalti** (karena website ini juga dipakai portofolio publik). Rekomendasi: **https://pixabay.com/music/** (Pixabay Content License: boleh dipakai komersial, tanpa wajib mencantumkan nama).
2. Ganti nama filenya jadi **`lagu.mp3`**.
3. Di GitHub, buka folder **assets** → **music** → klik **Add file** → **Upload files** → seret file `lagu.mp3` → **Commit changes**.
4. Catat judul lagu & link sumbernya di bagian "Sumber & lisensi" di bawah (atau kirim ke Claude).

Selama file belum ada, tombol musik otomatis disembunyikan dan undangan tetap berjalan normal.

---

## 5. Menambahkan foto

Paling gampang: **kirim foto ke Claude** (1 cover, 1 Gina, 1 Ade, 6–12 galeri). Claude yang kompres,
upload, dan isi `config.js`.

Kalau mau sendiri:
1. Di GitHub buka folder **assets** → **img** → **Add file** → **Upload files** → seret foto → **Commit changes**.
2. Buka `js/config.js`, ganti daftar `galeri: [ ... ]` dengan nama file foto (pakai tanda kutip dan koma),
   misalnya `"assets/img/galeri-1.jpg",`.
3. Foto mempelai: isi `foto: "assets/img/gina.jpg"` di bagian `mempelai`.

Selama foto belum ada: bingkai mempelai menampilkan inisial, galeri menampilkan **foto contoh**
(`assets/img/contoh/`) bertuliskan "FOTO CONTOH". Folder itu boleh dihapus setelah foto asli masuk.

---

## 6. Amplop digital (rekening / e-wallet)

Di `js/config.js` bagian `amplop`:

```js
rekening: [
  { bank: "BCA",  nomor: "1234567890",   atasNama: "Gina Yustiani" },
  { bank: "DANA", nomor: "081234567890", atasNama: "Ade Yudiana" }
],
qris: ""
```

- **Data di atas masih CONTOH — wajib diganti sebelum link disebar.**
- Nomor boleh pakai spasi/tanda hubung; tombol **Salin nomor** hanya menyalin angkanya.
- Mau tambah rekening: salin satu baris `{ ... },` lalu ubah isinya. Mau hapus: hapus barisnya.
- QRIS (opsional): upload gambar QRIS ke `assets/img/`, lalu isi `qris: "assets/img/qris.jpg"`.

---

## 7. Peta lokasi

Peta dicari otomatis dari **nama tempat + alamat** di `config.js`. Tombol "Buka di Google Maps" memakai `linkMaps`.

Kalau titik di peta kurang pas:
1. Buka Google Maps di laptop, cari lokasi gedungnya.
2. Klik **Bagikan** (Share) → tab **Sematkan peta** (Embed a map) → **Salin HTML**.
3. Tempel di `config.js` bagian `embedMaps: "..."` (boleh seluruh kode `<iframe ...>`; Claude/website akan ambil alamatnya).

---

## 8. Kalau ada pita merah di atas halaman

Artinya `config.js` ada yang salah ketik (koma/tanda kutip terhapus) atau format tanggal tidak terbaca.
Buka riwayat perubahan `config.js` di GitHub, cek perubahan terakhir, atau kirim screenshot ke Claude.

---

## Struktur folder

```
index.html            ← halaman utama
css/style.css         ← tampilan (warna, font, animasi)
js/config.js          ← DATA UNDANGAN (satu-satunya file yang diedit)
js/main.js            ← logika (nama tamu, musik, buka undangan, animasi)
assets/img/           ← foto + og.jpg (gambar preview WhatsApp)
assets/ornaments/     ← ornamen bunga (SVG)
assets/music/         ← lagu latar (lagu.mp3)
apps-script/          ← kode Google Apps Script (dibuat di tahap 3)
```

Folder `.agents/`, `.claude/`, `package.json`, dan `skills-lock.json` adalah alat bantu kerja Claude
(skill desain & pengecekan). Tidak ikut tampil di website.

---

## Sumber & lisensi

| Aset | Sumber | Lisensi |
|---|---|---|
| Ornamen bunga (`assets/ornaments/*.svg`) | Dibuat khusus untuk proyek ini | Milik sendiri, bebas dipakai komersial |
| Font Great Vibes, Cormorant Garamond, Lato, Amiri | Google Fonts | SIL Open Font License 1.1 (bebas komersial) |
| Terjemahan QS. Ar-Rum: 21 | Terjemahan Al-Qur'an Kementerian Agama RI | — |
| Lagu latar (`assets/music/lagu.mp3`, dikompres ke 128 kbps ±4 MB) | _judul & link sumber belum dicatat_ | _pastikan bebas royalti / boleh komersial_ |
| Foto | _belum ada_ | Milik mempelai |
| Foto contoh galeri (`assets/img/contoh/`) | Dibuat khusus untuk proyek ini | Milik sendiri (sementara, diganti foto asli) |
| Gambar preview WhatsApp (`assets/img/og.jpg`) | Dibuat khusus untuk proyek ini | Milik sendiri — dibuat ulang tiap nama/tanggal berubah |
