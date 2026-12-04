# Undangan Digital Gina & Ade

Undangan pernikahan digital (HTML + CSS + JavaScript polos, tanpa build step).
Target alamat: **https://gina-ade.vercel.app**

---

## Status pengerjaan

| Tahap | Isi | Status |
|---|---|---|
| 1 | Kerangka halaman, tema floral, `config.js` dummy, nama tamu dari link, musik | ✅ selesai |
| 2 | Countdown, acara + peta, galeri, amplop digital | ✅ selesai (foto & rekening masih contoh) |
| 3 | RSVP & ucapan ke Google Sheets | ✅ kode selesai — tinggal setup Google Sheet (bagian 9) |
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

Selama foto belum ada: bingkai mempelai menampilkan inisial, dan **bagian galeri disembunyikan**
(`galeri: { tampilkan: false, ... }` di `config.js`). Setelah foto asli masuk, ubah `false` jadi `true`.
Folder `assets/img/contoh/` (foto contoh) boleh dihapus setelah foto asli masuk.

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

- **Data di atas masih CONTOH**, jadi bagian amplop disembunyikan dulu (`tampilkan: false`).
  Setelah rekening asli diisi, ubah jadi `tampilkan: true`.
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

## 9. Google Sheets untuk RSVP & ucapan (sekali saja, ±10 menit)

Selama langkah ini belum selesai, bagian **Konfirmasi Kehadiran** dan **Ucapan & Doa** otomatis
tersembunyi, jadi tamu tidak melihat form yang belum jalan.

Pakai laptop/PC supaya gampang. Nama menu di bawah ditulis versi Bahasa Indonesia (versi Inggris di dalam kurung).

### A. Buat Google Sheet
1. Buka **https://sheets.google.com** dan login dengan akun Google yang akan menyimpan data tamu.
2. Klik kotak **Kosong** (*Blank*) bertanda **+**.
3. Klik tulisan **Spreadsheet tanpa judul** di kiri atas → ketik `Undangan Gina & Ade` → tekan Enter.

### B. Pasang kode Apps Script
1. Di Sheet tadi, klik menu **Ekstensi** (*Extensions*) → **Apps Script**. Tab baru terbuka.
2. Klik **Proyek tanpa judul** (*Untitled project*) di kiri atas → ketik `Undangan Gina Ade` → **Ganti nama**.
3. Di kotak kode (file `Code.gs`) ada tulisan `function myFunction() { ... }`. Klik di kotak itu,
   tekan **Ctrl+A** (Mac: Cmd+A) lalu **Delete** sampai kosong.
4. Di tab lain, buka repo **gina-ade** di GitHub → folder **apps-script** → file **Code.gs** →
   klik ikon **Copy raw file** (dua kotak bertumpuk, kanan atas kotak kode).
5. Kembali ke tab Apps Script, klik di kotak kode → **Ctrl+V** (Mac: Cmd+V).
6. Klik ikon **disket** (Simpan / *Save project*) di atas kotak kode.

### C. Jalankan "setup" & beri izin (sekali saja)
1. Di baris tombol atas kotak kode ada pilihan nama fungsi. Klik → pilih **setup**.
2. Klik **▷ Jalankan** (*Run*).
3. Muncul **Otorisasi diperlukan** (*Authorization required*) → klik **Tinjau izin** (*Review permissions*) → pilih akun Google kamu.
4. Muncul **Google belum memverifikasi aplikasi ini** (*Google hasn't verified this app*). Ini normal karena script buatan sendiri:
   klik **Lanjutan** (*Advanced*) → klik **Buka Undangan Gina Ade (tidak aman)** (*Go to … (unsafe)*) → klik **Izinkan** (*Allow*).
5. Tunggu sampai di bawah muncul **Eksekusi selesai** (*Execution completed*).
6. Buka lagi tab Google Sheet: sekarang ada tab **RSVP**, **Ucapan**, dan **Ringkasan** di bawah.

### D. Terbitkan jadi Web App
1. Di tab Apps Script, klik tombol biru **Terapkan** (*Deploy*) kanan atas → **Deployment baru** (*New deployment*).
2. Klik ikon **roda gigi** di sebelah tulisan **Pilih jenis** (*Select type*) → pilih **Aplikasi web** (*Web app*).
3. Isi:
   - **Deskripsi:** `v1`
   - **Jalankan sebagai** (*Execute as*): **Saya** (*Me*, email kamu)
   - **Yang memiliki akses** (*Who has access*): **Siapa saja** (*Anyone*) — **bukan** "Siapa saja yang memiliki Akun Google".
4. Klik **Terapkan** (*Deploy*). Kalau diminta izin lagi, ulangi langkah C.3–C.4.
5. Muncul **URL aplikasi web** (*Web app URL*) yang berakhiran **/exec**. Klik **Salin** (*Copy*).
6. Cek: tempel URL itu di tab baru browser → harus muncul tulisan
   `{"ok":true,"info":"Undangan Gina & Ade — Apps Script aktif."}`.

### E. Sambungkan ke undangan
- **Paling gampang:** kirim URL `/exec` tadi ke Claude, biar Claude yang pasang dan tes.
- Atau sendiri: buka `js/config.js` di GitHub (cara edit di bagian 1) → cari bagian `sheets` →
  tempel di `url: ""` jadi `url: "https://script.google.com/macros/s/....../exec",` → **Commit changes**.

Tunggu ±1 menit, buka undangan dari HP, coba kirim satu RSVP dan satu ucapan, lalu cek muncul di Sheet.
Baris percobaan boleh dihapus setelahnya (klik kanan nomor baris → **Hapus baris**).

### Sehari-hari
- **Rekap tamu:** buka tab **Ringkasan** (jumlah yang hadir, total orang, yang tidak hadir, jumlah ucapan).
  Kalau satu tamu mengirim RSVP lebih dari sekali, yang berlaku baris paling bawah.
- **Hapus ucapan tidak pantas:** tab **Ucapan** → klik kanan nomor barisnya → **Hapus baris**. Hilang dari undangan saat halaman dimuat ulang.
- **Biar pasangan ikut lihat:** tombol **Bagikan** (*Share*) kanan atas Sheet → masukkan email Gina/Ade → pilih **Pelihat** (*Viewer*).
- **Kalau kode Apps Script diganti** (Claude akan bilang): tempel kode baru → Simpan → **Terapkan** → **Kelola deployment**
  (*Manage deployments*) → ikon **pensil** → **Versi**: **Versi baru** (*New version*) → **Terapkan**. URL-nya tetap sama.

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
apps-script/Code.gs   ← kode Google Apps Script (disalin ke Google, lihat bagian 9)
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
