/* ==========================================================================
   CONFIG.JS — SATU-SATUNYA FILE YANG PERLU DIEDIT
   --------------------------------------------------------------------------
   Cara edit:
   - Ganti teks di antara tanda kutip "...". Jangan hapus tanda kutip,
     koma di akhir baris, atau kurung kurawal { }.
   - Baris yang diawali // adalah catatan, tidak dibaca oleh website.
   - Data bertanda  // TODO  masih contoh (dummy) dan wajib diganti.
   - Kalau ada yang dikosongkan "", bagian itu otomatis disembunyikan
     (contoh: Instagram, foto).
   ========================================================================== */

window.CONFIG = {

  /* ---------- Nama pasangan (urutan: wanita dulu, lalu pria) ---------- */
  mempelai: {
    wanita: {
      panggilan: "Gina",
      namaLengkap: "Gina Rahmawati, S.Pd.",          // TODO: nama lengkap asli
      keterangan: "Putri pertama dari",              // TODO: mis. "Putri kedua dari"
      ayah: "Bapak Ahmad Suryana",                  // TODO
      ibu: "Ibu Siti Aminah",                       // TODO
      instagram: "",                                // opsional, tanpa @ (mis. "gina.rahma")
      foto: ""                                      // TODO: mis. "assets/img/gina.webp" (kosong = pakai inisial)
    },
    pria: {
      panggilan: "Ade",
      namaLengkap: "Ade Pratama, S.T.",              // TODO: nama lengkap asli
      keterangan: "Putra kedua dari",                // TODO
      ayah: "Bapak Hendra Wijaya",                  // TODO
      ibu: "Ibu Nur Hasanah",                       // TODO
      instagram: "",                                // opsional, tanpa @
      foto: ""                                      // TODO: mis. "assets/img/ade.webp"
    }
  },

  /* ---------- Acara (akad & resepsi di satu tempat) ----------
     Format tanggal: TAHUN-BULAN-TANGGAL, contoh "2026-12-26".
     Format jam: 24 jam, contoh "08:00" atau "11:00".               */
  acara: {
    tanggal: "2026-12-26",                          // TODO
    akad: { mulai: "08:00", selesai: "10:00" },     // TODO
    resepsi: { mulai: "11:00", selesai: "14:00" },  // TODO
    zonaWaktu: "WIB",                               // WIB / WITA / WIT
    tempat: "Gedung Serbaguna Melati",              // TODO
    alamat: "Jl. Contoh Raya, Kecamatan Contoh, Kota Contoh", // TODO
    linkMaps: ""                                    // TODO: link Google Maps (dipakai di tahap 2)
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
    file: "assets/music/lagu.mp3",                  // TODO: upload lagu instrumental bebas royalti
    judul: ""                                       // opsional, untuk catatan saja
  },

  /* ---------- Penutup ---------- */
  penutup: {
    teks: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.",
    doa: "Semoga Allah menjadikan pernikahan ini sakinah, mawaddah, wa rahmah.",
    keluarga: "Keluarga Besar Bapak Ahmad Suryana & Bapak Hendra Wijaya" // TODO
  }
};
