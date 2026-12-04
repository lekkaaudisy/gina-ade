/* ==========================================================================
   CONFIG.JS — SATU-SATUNYA FILE YANG PERLU DIEDIT
   --------------------------------------------------------------------------
   Cara edit:
   - Ganti teks di antara tanda kutip "...". Jangan hapus tanda kutip,
     koma di akhir baris, atau kurung kurawal { } dan kurung siku [ ].
   - Baris yang diawali // adalah catatan, tidak dibaca oleh website.
   - Data bertanda  // TODO  masih contoh (dummy) dan wajib diganti.
   - Kalau ada yang dikosongkan "", bagian itu otomatis disembunyikan
     (contoh: Instagram, foto, QRIS).
   ========================================================================== */

window.CONFIG = {

  /* ---------- Nama pasangan (urutan: wanita dulu, lalu pria) ---------- */
  mempelai: {
    wanita: {
      panggilan: "Gina",
      namaLengkap: "Gina Yustiani, S.Pd.",
      keterangan: "Putri dari",                     // opsional: mis. "Putri pertama dari"
      ayah: "Bapak Nadi (AZZAMI)",
      ibu: "Ibu Juju Juhati (Almh.)",
      instagram: "",                                // opsional, tanpa @ (mis. "gina.yustiani")
      foto: ""                                      // TODO: mis. "assets/img/gina.webp" (kosong = pakai inisial)
    },
    pria: {
      panggilan: "Ade",
      namaLengkap: "Ade Yudiana",
      keterangan: "Putra dari",                     // opsional: mis. "Putra kedua dari"
      ayah: "Bapak H. Emong Ahmad (Alm.)",
      ibu: "Ibu Hj. Titin Sutini (Almh.)",
      instagram: "",                                // opsional, tanpa @
      foto: ""                                      // TODO: mis. "assets/img/ade.webp"
    }
  },

  /* ---------- Acara (akad & resepsi di satu tempat) ----------
     Format tanggal: TAHUN-BULAN-TANGGAL, contoh "2026-12-07".
     Format jam: 24 jam, contoh "09:00" atau "15:00".
     Kalau jam selesai tidak pasti, tulis "selesai".                  */
  acara: {
    tanggal: "2026-12-07",
    akad: { mulai: "09:00", selesai: "selesai" },
    resepsi: { mulai: "11:00", selesai: "15:00" },
    zonaWaktu: "WIB",                               // WIB / WITA / WIT (dipakai juga untuk hitung mundur)
    tempat: "Minara Function Hall Kajene Forest",
    alamat: "Jl. Siliwangi No. 50, Cigembang, Kuningan",
    linkMaps: "https://maps.app.goo.gl/mtuh6GpAv3epkCHc6",
    // Opsional: alamat embed peta dari Google Maps (Bagikan → Sematkan peta → salin isi src="...").
    // Kalau kosong, peta dicari otomatis dari nama tempat + alamat di atas.
    embedMaps: ""
  },

  /* ---------- Galeri foto ----------
     tampilkan: true = bagian galeri muncul, false = disembunyikan.
     Tulis lokasi foto satu per baris, pakai tanda kutip dan koma.
     Foto ideal: lebar maks ±1200px, ukuran ±200–300 KB (Claude bisa bantu kompres). */
  galeri: {
    tampilkan: false,                               // TODO: ubah ke true setelah foto asli masuk
    foto: [
      "assets/img/contoh/galeri-1.jpg",             // TODO: ganti dengan foto asli (6–12 foto)
      "assets/img/contoh/galeri-2.jpg",
      "assets/img/contoh/galeri-3.jpg",
      "assets/img/contoh/galeri-4.jpg",
      "assets/img/contoh/galeri-5.jpg",
      "assets/img/contoh/galeri-6.jpg",
      "assets/img/contoh/galeri-7.jpg"
    ]
  },

  /* ---------- Amplop digital ----------
     Tambah/kurangi rekening dengan menyalin satu blok { ... }, jangan lupa koma di antaranya.
     Nomor boleh pakai spasi atau tanda hubung; yang disalin tamu hanya angkanya.
     tampilkan: true = bagian amplop muncul, false = disembunyikan.               */
  amplop: {
    tampilkan: false,                               // TODO: ubah ke true setelah rekening asli diisi
    rekening: [
      { bank: "BCA",  nomor: "1234567890",   atasNama: "Gina Yustiani" },   // TODO: data asli (INI MASIH CONTOH!)
      { bank: "DANA", nomor: "081234567890", atasNama: "Ade Yudiana" }      // TODO: data asli (INI MASIH CONTOH!)
    ],
    qris: ""                                        // opsional: mis. "assets/img/qris.jpg"
  },

  /* ---------- RSVP & ucapan (Google Sheets) ----------
     Tempel alamat Web App dari Apps Script (berakhiran /exec) di antara tanda kutip.
     Selama masih kosong, bagian RSVP & ucapan otomatis disembunyikan.
     Cara membuatnya: lihat README.md bagian "Google Sheets".                  */
  sheets: {
    url: "",                                        // TODO: mis. "https://script.google.com/macros/s/AKfy.../exec"
    maksTamu: 5                                     // pilihan jumlah orang di form RSVP: 1 sampai angka ini
  },

  /* ---------- Cover / halaman pembuka ---------- */
  cover: {
    foto: "",                                       // opsional: mis. "assets/img/cover.webp"
    tamuDefault: "Tamu Undangan"                    // dipakai kalau link tidak ada ?to=
  },

  /* ---------- Musik latar ----------
     Taruh file MP3 di folder assets/music/ lalu tulis namanya di sini.
     Kalau file belum ada, tombol musik otomatis disembunyikan.        */
  musik: {
    file: "assets/music/lagu.mp3",
    judul: ""                                       // opsional, untuk catatan saja
  },

  /* ---------- Penutup ---------- */
  penutup: {
    teks: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.",
    doa: "Semoga Allah menjadikan pernikahan ini sakinah, mawaddah, wa rahmah.",
    // Satu baris per keluarga. Tambah/kurangi baris dengan tanda kutip & koma.
    keluarga: [
      "Keluarga Besar Bapak Nadi (AZZAMI)",          // TODO: cek ulang susunan nama keluarga
      "Keluarga Besar Bapak H. Emong Ahmad (Alm.)"
    ]
  }
};
