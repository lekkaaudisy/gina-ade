/* ==========================================================================
   MAIN.JS — logika undangan
   Data diambil dari window.CONFIG (js/config.js). File ini tidak perlu diedit.

   Isi:
   1. Helper
   2. Isi teks dari config (data-bind)
   3. Tanggal (data-bind-date)
   4. Mempelai: foto & Instagram
   5. Foto cover
   6. Nama tamu dari link (?to=...)
   7. Musik
   8. Buka undangan
   9. Countdown
   10. Acara: jam & peta
   11. Galeri + lightbox
   12. Amplop digital (salin nomor)
   13. RSVP & ucapan (Google Sheets)
   14. Rapikan pembatas bunga
   15. Animasi muncul saat scroll
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var root = document.documentElement;

  // Pita peringatan merah di atas halaman. Hanya muncul kalau isi config.js
  // bermasalah, supaya kesalahan ketik langsung kelihatan saat dicek.
  function peringatan(pesan) {
    if (window.console) console.error('[Undangan] ' + pesan);
    var bar = document.createElement('p');
    bar.className = 'config-alert';
    bar.setAttribute('role', 'alert');
    bar.textContent = '⚠ ' + pesan;
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (!window.CONFIG) {
    peringatan('File js/config.js gagal dibaca. Biasanya karena ada koma, tanda kutip, atau kurung yang terhapus. Cek perubahan terakhir di config.js.');
  }

  /* ---------- 1. Helper ---------- */

  // Ambil nilai bertingkat, mis. get(C, "mempelai.pria.panggilan")
  function get(obj, path) {
    return path.split('.').reduce(function (o, key) {
      return o && o[key] !== undefined ? o[key] : undefined;
    }, obj);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  // Bersihkan teks: buang spasi berlebih
  function clean(text) {
    return String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  }

  /* ---------- 2. Isi teks dari config ----------
     <span data-bind="mempelai.pria.panggilan"></span> → diisi dari CONFIG.
     Selalu pakai textContent (bukan innerHTML) supaya aman.             */
  $all('[data-bind]').forEach(function (el) {
    var raw = get(C, el.getAttribute('data-bind'));
    // Daftar ["baris 1", "baris 2"] → tiap item jadi satu baris
    if (Array.isArray(raw)) {
      var lines = raw.map(clean).filter(Boolean);
      el.textContent = '';
      lines.forEach(function (line) {
        var span = document.createElement('span');
        span.textContent = line;
        el.appendChild(span);
      });
      if (!lines.length) el.hidden = true;
      return;
    }
    var value = clean(raw);
    if (value) {
      el.textContent = value;
    } else if (!el.textContent.trim() || el.hasAttribute('data-reveal')) {
      // Data kosong → sembunyikan elemennya
      el.hidden = true;
    }
  });

  /* ---------- 3. Tanggal ---------- */
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
               'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // Tanggal → objek Date (jam lokal, tanpa geser zona waktu).
  // Diterima: "2026-12-07", "07-12-2026", "07/12/2026", "7 Desember 2026".
  function parseTanggal(str) {
    var s = clean(str).toLowerCase();
    var m, y, mo, d;
    if ((m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(s))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
    else if ((m = /^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/.exec(s))) {
      d = +m[1]; y = +m[3];
      mo = BULAN.map(function (b) { return b.toLowerCase(); }).indexOf(m[2]) + 1;
    }
    if (!y || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var date = new Date(y, mo - 1, d);
    return date.getDate() === d ? date : null;  // tolak tanggal mustahil, mis. 31 Februari
  }

  var tgl = parseTanggal(get(C, 'acara.tanggal'));
  if (!tgl && window.CONFIG) {
    peringatan('Tanggal acara di config.js tidak terbaca. Tulis dengan format TAHUN-BULAN-TANGGAL, contoh "2026-12-07".');
    // Jangan tampilkan tanggal lama yang mungkin salah
    $all('[data-bind-date]').forEach(function (el) { el.textContent = ''; });
  }
  if (tgl) {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var format = {
      panjang: HARI[tgl.getDay()] + ', ' + tgl.getDate() + ' ' + BULAN[tgl.getMonth()] + ' ' + tgl.getFullYear(),
      titik: pad(tgl.getDate()) + ' . ' + pad(tgl.getMonth() + 1) + ' . ' + tgl.getFullYear(),
      tahun: String(tgl.getFullYear()),
      hari: HARI[tgl.getDay()],
      tgl: pad(tgl.getDate()),
      bulanTahun: BULAN[tgl.getMonth()] + ' ' + tgl.getFullYear()
    };
    $all('[data-bind-date]').forEach(function (el) {
      var f = format[el.getAttribute('data-bind-date')];
      if (f) el.textContent = f;
    });
  }

  /* ---------- 4. Mempelai: foto & Instagram ---------- */
  $all('[data-person]').forEach(function (card) {
    var data = get(C, 'mempelai.' + card.getAttribute('data-person')) || {};
    var nama = clean(data.panggilan);

    // Inisial di bingkai (dipakai kalau foto belum ada)
    var initial = card.querySelector('[data-initial]');
    if (initial && nama) initial.textContent = nama.charAt(0).toUpperCase();

    // Foto
    var img = card.querySelector('[data-photo]');
    var foto = clean(data.foto);
    if (img && foto) {
      img.alt = 'Foto ' + (clean(data.namaLengkap) || nama);
      // Catatan: jangan pakai loading="lazy" di sini. Gambar masih tersembunyi
      // sampai selesai dimuat, dan browser tidak memuat gambar lazy yang tersembunyi.
      img.decoding = 'async';
      img.onload = function () { img.hidden = false; if (initial) initial.hidden = true; };
      img.src = foto;
    }

    // Instagram (opsional)
    var ig = card.querySelector('[data-ig]');
    var handle = clean(data.instagram).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
    if (ig && /^[A-Za-z0-9._]{1,30}$/.test(handle)) {
      ig.href = 'https://instagram.com/' + handle;
      ig.querySelector('[data-ig-text]').textContent = '@' + handle;
      ig.setAttribute('aria-label', 'Instagram ' + nama + ' (@' + handle + ')');
      ig.hidden = false;
    }
  });

  /* ---------- 5. Foto cover (opsional) ---------- */
  var coverFoto = clean(get(C, 'cover.foto'));
  if (coverFoto) {
    var wadahFoto = $all('[data-cover-photo]');
    // Tema "foto" (teks terang di atas gradasi gelap) langsung dipasang supaya
    // tampilan tidak berkedip dari krem ke gelap saat foto selesai dimuat.
    // Alamat lengkap (bukan relatif) supaya semua browser membacanya sama di dalam variabel CSS
    var alamatFoto = coverFoto;
    try { alamatFoto = new URL(coverFoto, window.location.href).href; } catch (e) { /* browser lama */ }
    wadahFoto.forEach(function (el) {
      el.style.setProperty('--foto', 'url("' + alamatFoto.replace(/["\\]/g, '') + '")');
      el.parentElement.classList.add('has-photo');
    });
    var probe = new Image();
    probe.onload = function () {
      wadahFoto.forEach(function (el) { el.classList.add('is-loaded'); });
    };
    probe.onerror = function () {
      // Foto tidak ketemu → kembali ke cover krem dengan bunga
      wadahFoto.forEach(function (el) { el.parentElement.classList.remove('has-photo'); });
    };
    probe.src = coverFoto;
  }

  /* ---------- 6. Nama tamu dari link ----------
     /?to=Budi+Santoso  → "Budi Santoso"
     /?to=Dr.%20H.%20Ahmad%2C%20S.H.  → "Dr. H. Ahmad, S.H."              */
  function namaTamu() {
    var raw = null;
    try {
      raw = new URLSearchParams(window.location.search).get('to');
    } catch (e) {
      // Browser lama: baca manual
      var m = /[?&]to=([^&#]*)/.exec(window.location.search);
      if (m) {
        try { raw = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e2) { raw = m[1].replace(/\+/g, ' '); }
      }
    }
    var nama = clean(raw);
    if (nama.length > 120) nama = nama.slice(0, 120).replace(/[\s,.;:–-]+\S*$/, '') + '…';
    return nama;
  }

  var tamuEl = document.getElementById('nama-tamu');
  if (tamuEl) {
    tamuEl.textContent = namaTamu() || clean(get(C, 'cover.tamuDefault')) || 'Tamu Undangan';
    // Nama panjang (mis. "Bapak ... beserta Keluarga") dikecilkan sedikit supaya muat
    tamuEl.classList.toggle('is-long', tamuEl.textContent.length > 38);
  }

  /* ---------- 7. Musik ----------
     File MP3 baru diunduh setelah halaman selesai tampil (hemat kuota).
     Browser HP melarang musik autoplay, jadi musik baru diputar saat
     tamu menekan "Buka Undangan".                                     */
  var musicBtn = document.getElementById('tombol-musik');
  var musicFile = clean(get(C, 'musik.file'));
  var audio = null;
  var musicBroken = false;
  var resumeOnReturn = false;

  function setMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', playing);
    // Label tetap "Musik latar"; status putar/jeda dibacakan lewat aria-pressed
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }

  function loadMusic() {
    if (audio || !musicFile) return;
    audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.addEventListener('error', function () {
      // File tidak ada / rusak → sembunyikan tombol, undangan tetap jalan
      musicBroken = true;
      if (musicBtn) musicBtn.hidden = true;
    });
    // "playing" (bukan "play"): cincin baru berputar saat suara benar-benar keluar
    audio.addEventListener('playing', function () { setMusicUI(true); });
    audio.addEventListener('pause', function () { setMusicUI(false); });
    audio.src = musicFile;
  }

  function playMusic() {
    loadMusic();
    if (!audio || musicBroken) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { setMusicUI(false); });
  }

  if (musicFile) {
    if (document.readyState === 'complete') loadMusic();
    else window.addEventListener('load', loadMusic);
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (!audio) return;
      if (audio.paused) playMusic(); else audio.pause();
    });
  }

  // Jeda saat tamu pindah aplikasi/tab, lanjut lagi saat kembali
  document.addEventListener('visibilitychange', function () {
    if (!audio || musicBroken) return;
    if (document.hidden) {
      resumeOnReturn = !audio.paused;
      audio.pause();
    } else if (resumeOnReturn) {
      playMusic();
    }
  });

  /* ---------- 8. Buka undangan ---------- */
  var cover = document.getElementById('cover');
  var openBtn = document.getElementById('buka-undangan');
  var layout = document.querySelector('.layout');
  var opened = false;

  // Selama cover menutupi layar, isi undangan di belakangnya tidak bisa
  // di-tab / dibacakan pembaca layar.
  if (cover && layout) layout.inert = true;

  function bukaUndangan(event) {
    if (event) event.preventDefault();
    if (opened) return;
    opened = true;

    playMusic();
    window.scrollTo(0, 0);
    root.classList.remove('is-locked');
    if (layout) layout.inert = false;
    cover.classList.add('is-opening');
    // Animasi muncul dimulai saat tirai terangkat, bukan di balik cover
    setTimeout(mulaiReveal, 250);

    var done = false;
    function selesai() {
      if (done) return;
      done = true;
      cover.hidden = true;
      if (musicBtn && musicFile && !musicBroken) musicBtn.hidden = false;

      // Link dengan tujuan, mis. /?to=Budi#acara → langsung ke bagian acara
      var target = null;
      try { target = window.location.hash.length > 1 && document.querySelector(window.location.hash); } catch (e) { target = null; }
      if (target && target.id !== 'isi') {
        target.scrollIntoView();
        return;
      }

      // Pindahkan fokus ke judul pertama (untuk pembaca layar & keyboard)
      var first = document.querySelector('#salam .title');
      if (first) {
        try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
      }
    }
    cover.addEventListener('transitionend', function (e) {
      if (e.target === cover && e.propertyName === 'transform') selesai();
    });
    setTimeout(selesai, 1300); // cadangan kalau transitionend tidak terpanggil
  }

  if (cover && openBtn) openBtn.addEventListener('click', bukaUndangan);

  /* ---------- 9. Countdown ----------
     Dihitung ke jam akad sesuai zona waktu di config (WIB/WITA/WIT),
     jadi tetap benar walau jam HP tamu memakai zona lain.            */
  var ZONA = { WIB: 7, WITA: 8, WIT: 9 };

  // "09:00" atau "09.00" → { h: 9, m: 0 }; selain itu null
  function parseJam(str) {
    var m = /^(\d{1,2})[:.](\d{2})$/.exec(clean(str));
    return m ? { h: +m[1], m: +m[2] } : null;
  }

  // Waktu (milidetik) untuk tanggal acara + jam tertentu di zona acara
  function waktuAcara(jam) {
    var t = parseTanggal(get(C, 'acara.tanggal'));
    var j = parseJam(jam);
    if (!t || !j) return null;
    var offset = ZONA[clean(get(C, 'acara.zonaWaktu')).toUpperCase()] || 7;
    return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), j.h - offset, j.m);
  }

  (function countdown() {
    var box = document.querySelector('[data-countdown]');
    var doneEl = document.querySelector('[data-countdown-done]');
    if (!box) return;

    var mulai = waktuAcara(get(C, 'acara.akad.mulai')) || waktuAcara('08:00');
    if (!mulai) { box.closest('section').hidden = true; return; }
    // Acara dianggap selesai di jam selesai resepsi; kalau tidak diisi, akhir hari itu
    var selesai = waktuAcara(get(C, 'acara.resepsi.selesai')) || (mulai + 14 * 3600 * 1000);

    var el = {};
    ['hari', 'jam', 'menit', 'detik'].forEach(function (k) { el[k] = box.querySelector('[data-cd="' + k + '"]'); });
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var timer = null;

    function tick() {
      var now = Date.now();
      var sisa = mulai - now;
      if (sisa <= 0) {
        clearInterval(timer);
        box.hidden = true;
        doneEl.textContent = now < selesai
          ? 'Alhamdulillah, hari bahagia itu telah tiba.'
          : 'Alhamdulillah, acara telah berlangsung. Terima kasih atas doa restunya.';
        doneEl.hidden = false;
        return;
      }
      var s = Math.floor(sisa / 1000);
      el.hari.textContent = two(Math.floor(s / 86400));
      el.jam.textContent = two(Math.floor(s % 86400 / 3600));
      el.menit.textContent = two(Math.floor(s % 3600 / 60));
      el.detik.textContent = two(s % 60);
    }
    tick();
    timer = setInterval(tick, 1000);
  })();

  /* ---------- 10. Acara: jam & peta ---------- */
  function fmtJam(str) {
    var j = parseJam(str);
    return j ? two2(j.h) + '.' + two2(j.m) : '';
  }
  function two2(n) { return (n < 10 ? '0' : '') + n; }

  // { mulai: "09:00", selesai: "selesai" } → "09.00 WIB – selesai"
  // { mulai: "11:00", selesai: "15:00" }   → "11.00 – 15.00 WIB"
  function teksJam(acara) {
    var zona = clean(get(C, 'acara.zonaWaktu')) || 'WIB';
    var a = fmtJam(acara && acara.mulai);
    var b = fmtJam(acara && acara.selesai);
    if (!a) return '';
    if (b) return a + ' – ' + b + ' ' + zona;
    var sisa = clean(acara && acara.selesai);
    return a + ' ' + zona + (sisa ? ' – ' + sisa.toLowerCase() : '');
  }

  $all('[data-event-time]').forEach(function (el) {
    var teks = teksJam(get(C, 'acara.' + el.getAttribute('data-event-time')));
    if (teks) el.textContent = teks;
    else el.closest('.event').hidden = true;
  });

  (function peta() {
    var tempat = clean(get(C, 'acara.tempat'));
    var alamat = clean(get(C, 'acara.alamat'));
    var query = [tempat, alamat].filter(Boolean).join(', ');

    // Tombol "Buka di Google Maps": pakai link dari config, kalau kosong cari dari alamat
    var link = document.querySelector('[data-maps-link]');
    var linkMaps = clean(get(C, 'acara.linkMaps'));
    var href = /^https:\/\//i.test(linkMaps) ? linkMaps
      : (query ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query) : '');
    if (link) {
      if (href) link.href = href; else link.hidden = true;
    }

    // Peta embed: boleh diisi alamat embed (atau seluruh kode <iframe>) dari Google Maps
    var wrap = document.querySelector('[data-map-wrap]');
    var frame = document.querySelector('[data-map]');
    if (!wrap || !frame) return;
    var embed = clean(get(C, 'acara.embedMaps'));
    var m = /src=["']([^"']+)["']/i.exec(embed);
    if (m) embed = m[1];
    var src = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(embed) ? embed
      : (query ? 'https://maps.google.com/maps?q=' + encodeURIComponent(query) + '&z=16&output=embed' : '');
    if (!src) { wrap.hidden = true; return; }
    frame.title = 'Peta lokasi ' + (tempat || 'acara');

    // Muat peta baru saat hampir terlihat, supaya halaman awal tetap ringan
    function muat() { if (!frame.src) frame.src = src; }
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { muat(); mo.disconnect(); }
      }, { rootMargin: '600px 0px' });
      mo.observe(wrap);
    } else {
      muat();
    }
  })();

  /* ---------- 11. Galeri + lightbox ---------- */
  (function galeri() {
    var grid = document.querySelector('[data-gallery]');
    var section = document.getElementById('galeri');
    // galeri: { tampilkan: true/false, foto: [...] }  (format lama berupa daftar saja juga diterima)
    var g = get(C, 'galeri') || {};
    var daftarFoto = Array.isArray(g) ? g : (g.foto || []);
    var fotos = daftarFoto.map(clean).filter(Boolean);
    if (!grid) return;
    if (g.tampilkan === false || !fotos.length) { section.hidden = true; return; }

    var namaPasangan = [clean(get(C, 'mempelai.wanita.panggilan')), clean(get(C, 'mempelai.pria.panggilan'))]
      .filter(Boolean).join(' & ');
    function altFoto(i) { return 'Foto ' + (i + 1) + ' dari ' + fotos.length + (namaPasangan ? ', ' + namaPasangan : ''); }

    // Susun thumbnail. Tombol (bukan div) supaya bisa dibuka dengan keyboard juga.
    fotos.forEach(function (src, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery__item';
      btn.setAttribute('data-reveal', 'zoom');
      btn.setAttribute('aria-label', 'Lihat ' + altFoto(i).charAt(0).toLowerCase() + altFoto(i).slice(1));
      var img = document.createElement('img');
      img.className = 'gallery__img';
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = function () { btn.classList.add('is-broken'); };
      // Foto mendatar dibuat selebar 2 kolom supaya tidak terpotong
      img.onload = function () {
        if (img.naturalWidth > img.naturalHeight * 1.15) btn.classList.add('is-wide');
      };
      img.src = src;
      btn.appendChild(img);
      btn.addEventListener('click', function () { buka(i, btn); });
      grid.appendChild(btn);
    });

    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var lbImg = lb.querySelector('.lightbox__img');
    var lbCount = lb.querySelector('.lightbox__count');
    var current = 0;
    var opener = null;
    var pushed = false;   // apakah kita menambah riwayat (untuk tombol kembali di HP)

    // Tanpa lebih dari 1 foto, tombol geser tidak perlu
    if (fotos.length < 2) $all('.lightbox__nav', lb).forEach(function (b) { b.hidden = true; });

    function tampil(i) {
      current = (i + fotos.length) % fotos.length;
      lbImg.src = fotos[current];
      lbImg.alt = altFoto(current);
      lbCount.textContent = (current + 1) + ' / ' + fotos.length;
      // Siapkan foto berikutnya supaya geser terasa cepat
      new Image().src = fotos[(current + 1) % fotos.length];
    }

    function buka(i, btn) {
      opener = btn;
      tampil(i);
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      root.classList.add('is-lightbox');
      try { history.pushState({ lightbox: true }, ''); pushed = true; } catch (e) { pushed = false; }
    }

    function tutup() {
      if (typeof lb.close === 'function') { if (lb.open) lb.close(); }
      else { lb.removeAttribute('open'); selesaiTutup(); }
    }

    function selesaiTutup() {
      root.classList.remove('is-lightbox');
      if (pushed) { pushed = false; history.back(); }
      if (opener) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
    }

    lb.addEventListener('close', selesaiTutup);
    // Tombol "kembali" di HP menutup foto, bukan keluar dari undangan
    window.addEventListener('popstate', function () {
      if (lb.open || lb.hasAttribute('open')) { pushed = false; tutup(); }
    });

    lb.querySelector('.lightbox__close').addEventListener('click', tutup);
    lb.querySelector('.lightbox__nav--prev').addEventListener('click', function () { tampil(current - 1); });
    lb.querySelector('.lightbox__nav--next').addEventListener('click', function () { tampil(current + 1); });

    // Ketuk area gelap di luar foto = tutup
    lb.addEventListener('click', function (e) { if (e.target === lb) tutup(); });

    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') tampil(current - 1);
      else if (e.key === 'ArrowRight') tampil(current + 1);
    });

    // Geser (swipe) kiri/kanan di HP
    var startX = null, startY = null;
    lb.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (startX === null || fotos.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) tampil(current + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  })();

  /* ---------- 12. Amplop digital ---------- */
  (function amplop() {
    var wrap = document.querySelector('[data-gifts]');
    var section = document.getElementById('amplop');
    var status = document.querySelector('[data-copy-status]');
    if (!wrap) return;

    var daftar = (get(C, 'amplop.rekening') || []).filter(function (r) { return r && clean(r.nomor); });
    var qris = clean(get(C, 'amplop.qris'));
    if (get(C, 'amplop.tampilkan') === false || (!daftar.length && !qris)) { section.hidden = true; return; }

    var ICON_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.5 5.5v-.5a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 5v8A1.5 1.5 0 0 0 6 14.5h.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    var ICON_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // "1234567890" → "1234 5678 90" (lebih mudah dibaca)
    function kelompok(angka) { return angka.replace(/(\d{4})(?=\d)/g, '$1 '); }

    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    }

    daftar.forEach(function (r) {
      var bank = clean(r.bank);
      var angka = clean(r.nomor).replace(/\D/g, '');  // yang disalin: angka saja
      var nama = clean(r.atasNama);

      var card = el('article', 'gift');
      card.setAttribute('data-reveal', '');
      card.appendChild(el('p', 'gift__bank', bank));
      var num = el('p', 'gift__number', kelompok(angka));
      card.appendChild(num);
      if (nama) card.appendChild(el('p', 'gift__name', 'a.n. ' + nama));

      var btn = el('button', 'btn-copy');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Salin nomor ' + bank + ' ' + angka);
      // Ikon berupa SVG tetap milik kita sendiri (bukan data dari config), jadi aman
      btn.innerHTML = ICON_COPY;
      var label = el('span', '', 'Salin nomor');
      btn.appendChild(label);
      var reset = null;

      btn.addEventListener('click', function () {
        salin(angka).then(function () {
          btn.classList.add('is-copied');
          btn.innerHTML = ICON_OK;
          label.textContent = 'Tersalin';
          btn.appendChild(label);
          if (status) status.textContent = 'Nomor ' + bank + ' ' + angka + ' sudah disalin.';
          clearTimeout(reset);
          reset = setTimeout(function () {
            btn.classList.remove('is-copied');
            btn.innerHTML = ICON_COPY;
            label.textContent = 'Salin nomor';
            btn.appendChild(label);
          }, 2500);
        }, function () {
          // Gagal menyalin otomatis: blok nomornya supaya bisa disalin manual
          pilihTeks(num);
          label.textContent = 'Tekan lama nomornya';
          if (status) status.textContent = 'Gagal menyalin otomatis. Silakan salin nomor secara manual.';
        });
      });

      card.appendChild(btn);
      wrap.appendChild(card);
    });

    if (qris) {
      var fig = document.querySelector('[data-qris]');
      var img = fig.querySelector('img');
      img.onload = function () { fig.hidden = false; };
      img.src = qris;
    }

    // Salin teks ke clipboard. Cara modern dulu, lalu cara lama
    // (dibutuhkan sebagian browser bawaan aplikasi, mis. WhatsApp versi lama).
    function salin(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).catch(function () {
          return salinLama(text) ? undefined : Promise.reject();
        });
      }
      return salinLama(text) ? Promise.resolve() : Promise.reject();
    }

    function salinLama(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    function pilihTeks(node) {
      try {
        var range = document.createRange();
        range.selectNodeContents(node);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (e) { /* biarkan */ }
    }
  })();

  /* ---------- 13. RSVP & ucapan (Google Sheets) ----------
     Dikirim ke Google Apps Script (lihat apps-script/Code.gs & README).
     Selama alamatnya belum diisi di config.js, kedua bagian disembunyikan. */
  (function sheets() {
    var url = clean(get(C, 'sheets.url'));
    var bagian = $all('[data-needs-sheets]');

    if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/i.test(url)) {
      bagian.forEach(function (s) { s.hidden = true; });
      if (url) peringatan('Alamat Apps Script di config.js (bagian sheets.url) tidak dikenali. Harus diawali https://script.google.com/ dan berakhiran /exec.');
      return;
    }

    var tamu = namaTamu();
    var PESAN_GAGAL = 'Maaf, belum terkirim. Periksa koneksi internet Anda, lalu coba lagi.';

    // Simpan & baca jawaban di HP tamu (dibungkus try karena sebagian browser aplikasi memblokirnya)
    function simpan(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* abaikan */ } }
    function baca(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }

    // Kirim data ke Apps Script. Format form biasa supaya tidak diblokir aturan CORS browser.
    function kirim(data) {
      var body = Object.keys(data).map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(data[k] == null ? '' : data[k]);
      }).join('&');
      return ambil(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body
      }).then(function (json) {
        if (!json || !json.ok) throw new Error((json && json.error) || 'gagal');
        return json;
      });
    }

    // fetch + batas waktu 20 detik (sinyal HP bisa lambat)
    function ambil(alamat, opsi) {
      opsi = opsi || {};
      var ctrl = window.AbortController ? new AbortController() : null;
      var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      if (ctrl) opsi.signal = ctrl.signal;
      return fetch(alamat, opsi).then(function (r) {
        clearTimeout(t);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }, function (err) { clearTimeout(t); throw err; });
    }

    // Bantuan form
    function tandaiError(form, key, salah) {
      var msg = form.querySelector('[data-error-for="' + key + '"]');
      if (msg) msg.hidden = !salah;
      var input = form.querySelector('#' + key);
      if (input) input.setAttribute('aria-invalid', salah ? 'true' : 'false');
      return salah;
    }
    function sibuk(form, ya, labelSibuk) {
      var btn = form.querySelector('.form__submit');
      var label = btn.querySelector('[data-label]');
      if (!btn.dataset.idle) btn.dataset.idle = label.textContent;
      btn.disabled = ya;
      btn.setAttribute('aria-busy', ya ? 'true' : 'false');
      label.textContent = ya ? labelSibuk : btn.dataset.idle;
    }
    function status(form, teks, jenis) {
      var el = form.querySelector('[data-status]');
      el.textContent = teks || '';
      el.className = 'form__status' + (jenis ? ' is-' + jenis : '');
    }

    /* ----- RSVP ----- */
    var fr = document.getElementById('form-rsvp');
    var done = document.querySelector('[data-rsvp-done]');
    if (fr && done) {
      var kunciRsvp = 'undangan-rsvp:' + (tamu || '-');
      var jumlahBox = fr.querySelector('[data-jumlah]');
      var jumlahOpsi = fr.querySelector('[data-jumlah-options]');
      var maks = Math.min(Math.max(parseInt(get(C, 'sheets.maksTamu'), 10) || 5, 1), 10);

      // Tombol jumlah orang 1..maks
      for (var n = 1; n <= maks; n++) {
        var lab = document.createElement('label');
        lab.className = 'choice choice--num';
        var inp = document.createElement('input');
        inp.type = 'radio';
        inp.name = 'jumlah';
        inp.value = String(n);
        inp.setAttribute('aria-label', n + ' orang');
        if (n === 1) inp.checked = true;
        var sp = document.createElement('span');
        sp.textContent = String(n);
        lab.appendChild(inp);
        lab.appendChild(sp);
        jumlahOpsi.appendChild(lab);
      }

      fr.elements.nama.value = tamu;

      function pilihan(name) {
        var el = fr.querySelector('input[name="' + name + '"]:checked');
        return el ? el.value : '';
      }

      fr.addEventListener('change', function (e) {
        if (e.target.name === 'kehadiran') {
          jumlahBox.hidden = e.target.value !== 'hadir';
          tandaiError(fr, 'kehadiran', false);
        }
      });
      fr.elements.nama.addEventListener('input', function () { tandaiError(fr, 'rsvp-nama', false); });

      function tampilSelesai(data, fokus) {
        var namaDepan = clean(data.nama);
        done.querySelector('[data-done-title]').textContent = 'Terima kasih' + (namaDepan ? ', ' + namaDepan : '') + '!';
        done.querySelector('[data-done-text]').textContent = data.kehadiran === 'hadir'
          ? 'Konfirmasi kehadiran Anda (' + data.jumlah + ' orang) sudah kami terima. Sampai jumpa di hari bahagia kami.'
          : 'Konfirmasi Anda sudah kami terima. Terima kasih atas doa restunya.';
        fr.hidden = true;
        done.hidden = false;
        if (fokus) { try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); } }
      }

      // Tamu yang sudah konfirmasi dari HP ini langsung melihat jawabannya
      var lama = baca(kunciRsvp);
      if (lama && lama.kehadiran) tampilSelesai(lama, false);

      done.querySelector('[data-rsvp-ubah]').addEventListener('click', function () {
        var prev = baca(kunciRsvp) || {};
        if (prev.nama) fr.elements.nama.value = prev.nama;
        var r = fr.querySelector('input[name="kehadiran"][value="' + prev.kehadiran + '"]');
        if (r) { r.checked = true; jumlahBox.hidden = prev.kehadiran !== 'hadir'; }
        var j = fr.querySelector('input[name="jumlah"][value="' + prev.jumlah + '"]');
        if (j) j.checked = true;
        status(fr, '');
        done.hidden = true;
        fr.hidden = false;
        fr.classList.add('is-visible');
        fr.elements.nama.focus();
      });

      fr.addEventListener('submit', function (e) {
        e.preventDefault();
        var nama = clean(fr.elements.nama.value);
        var kehadiran = pilihan('kehadiran');
        var salahNama = tandaiError(fr, 'rsvp-nama', !nama);
        var salahHadir = tandaiError(fr, 'kehadiran', !kehadiran);
        if (salahNama) { fr.elements.nama.focus(); return; }
        if (salahHadir) { fr.querySelector('input[name="kehadiran"]').focus(); return; }

        var data = {
          type: 'rsvp',
          nama: nama,
          kehadiran: kehadiran,
          jumlah: kehadiran === 'hadir' ? pilihan('jumlah') || '1' : '0',
          website: fr.elements.website.value
        };
        sibuk(fr, true, 'Mengirim…');
        status(fr, '');
        kirim(data).then(function () {
          simpan(kunciRsvp, { nama: nama, kehadiran: kehadiran, jumlah: data.jumlah });
          tampilSelesai(data, true);
        }, function () {
          status(fr, PESAN_GAGAL, 'error');
        }).then(function () { sibuk(fr, false); });
      });
    }

    /* ----- Ucapan ----- */
    var fu = document.getElementById('form-ucapan');
    var box = document.querySelector('[data-wishes]');
    if (!fu || !box) return;

    var list = box.querySelector('[data-wishes-list]');
    var info = box.querySelector('[data-wishes-info]');
    var countEl = box.querySelector('[data-wishes-count]');
    var more = box.querySelector('[data-wishes-more]');
    var counter = fu.querySelector('[data-counter]');
    var semua = [];       // semua ucapan dari Sheets (terbaru di atas)
    var tampil = 0;       // berapa yang sedang ditampilkan
    var PER_HALAMAN = 8;
    var sudahMuat = false;

    fu.elements.nama.value = tamu;
    fu.elements.nama.addEventListener('input', function () { tandaiError(fu, 'ucapan-nama', false); });
    fu.elements.pesan.addEventListener('input', function () {
      counter.textContent = fu.elements.pesan.value.length;
      tandaiError(fu, 'ucapan-pesan', false);
    });

    // "2 jam lalu", "3 hari lalu", atau tanggal
    function waktuLalu(iso) {
      var t = Date.parse(iso);
      if (!t) return '';
      var detik = Math.max(0, (Date.now() - t) / 1000);
      if (detik < 60) return 'baru saja';
      if (detik < 3600) return Math.floor(detik / 60) + ' menit lalu';
      if (detik < 86400) return Math.floor(detik / 3600) + ' jam lalu';
      if (detik < 7 * 86400) return Math.floor(detik / 86400) + ' hari lalu';
      var d = new Date(t);
      return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
    }

    function buatItem(u) {
      var li = document.createElement('li');
      li.className = 'wish';
      var head = document.createElement('p');
      head.className = 'wish__head';
      var nm = document.createElement('span');
      nm.className = 'wish__name';
      nm.textContent = u.nama;
      head.appendChild(nm);
      var w = waktuLalu(u.waktu);
      if (w) {
        var tm = document.createElement('time');
        tm.className = 'wish__time';
        tm.dateTime = u.waktu;
        tm.textContent = w;
        head.appendChild(tm);
      }
      var msg = document.createElement('p');
      msg.className = 'wish__text';
      msg.textContent = u.pesan;   // textContent: aman dari kode jahil
      li.appendChild(head);
      li.appendChild(msg);
      return li;
    }

    function render() {
      list.textContent = '';
      semua.slice(0, tampil).forEach(function (u) { list.appendChild(buatItem(u)); });
      more.hidden = tampil >= semua.length;
      countEl.hidden = !semua.length;
      countEl.textContent = semua.length + ' ucapan & doa';
      if (!semua.length) {
        info.textContent = 'Belum ada ucapan. Jadilah yang pertama mendoakan kedua mempelai.';
        info.hidden = false;
      } else {
        info.hidden = true;
      }
    }

    function muatUcapan() {
      info.hidden = false;
      info.textContent = 'Memuat ucapan…';
      ambil(url + (url.indexOf('?') < 0 ? '?' : '&') + 'action=ucapan', { method: 'GET' }).then(function (json) {
        semua = (json && json.ucapan || []).filter(function (u) { return u && clean(u.nama) && clean(u.pesan); });
        tampil = Math.min(PER_HALAMAN, semua.length);
        render();
      }, function () {
        info.textContent = 'Ucapan belum bisa dimuat. ';
        var retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'link-btn';
        retry.textContent = 'Coba lagi';
        retry.addEventListener('click', muatUcapan);
        info.appendChild(retry);
      });
    }

    more.addEventListener('click', function () {
      tampil = Math.min(tampil + PER_HALAMAN, semua.length);
      render();
    });

    // Daftar ucapan dimuat saat bagian ini hampir terlihat (hemat kuota)
    function mulaiMuat() { if (!sudahMuat) { sudahMuat = true; muatUcapan(); } }
    if ('IntersectionObserver' in window) {
      var uo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { mulaiMuat(); uo.disconnect(); }
      }, { rootMargin: '800px 0px' });
      uo.observe(box);
    } else {
      mulaiMuat();
    }

    fu.addEventListener('submit', function (e) {
      e.preventDefault();
      var nama = clean(fu.elements.nama.value);
      var pesan = String(fu.elements.pesan.value || '').trim();
      var salahNama = tandaiError(fu, 'ucapan-nama', !nama);
      var salahPesan = tandaiError(fu, 'ucapan-pesan', !pesan);
      if (salahNama) { fu.elements.nama.focus(); return; }
      if (salahPesan) { fu.elements.pesan.focus(); return; }

      sibuk(fu, true, 'Mengirim…');
      status(fu, '');
      kirim({ type: 'ucapan', nama: nama, pesan: pesan, website: fu.elements.website.value }).then(function () {
        // Langsung tampilkan di paling atas tanpa menunggu muat ulang
        semua.unshift({ nama: nama, pesan: pesan, waktu: new Date().toISOString() });
        tampil = Math.min(Math.max(tampil, PER_HALAMAN) + 1, semua.length);
        render();
        fu.elements.pesan.value = '';
        counter.textContent = '0';
        status(fu, 'Terima kasih, ucapan Anda sudah terkirim.', 'ok');
      }, function () {
        status(fu, PESAN_GAGAL, 'error');
      }).then(function () { sibuk(fu, false); });
    });
  })();

  /* ---------- 14. Rapikan pembatas bunga ----------
     Kalau ada bagian yang disembunyikan, jangan sampai dua pembatas
     bunga muncul berdempetan.                                         */
  (function rapikanDivider() {
    var main = document.getElementById('isi');
    if (!main) return;
    var sebelumnya = null;
    Array.prototype.forEach.call(main.children, function (el) {
      if (el.hidden || el.classList.contains('sr-only') || el.tagName === 'FOOTER') return;
      if (el.classList.contains('divider') && (!sebelumnya || sebelumnya.classList.contains('divider'))) {
        el.hidden = true;
        return;
      }
      sebelumnya = el;
    });

    // Pita gelap (hitung mundur & RSVP) sudah jadi pemisah sendiri,
    // jadi ornamen pembatas yang menempel di atas/bawahnya disembunyikan.
    var terlihat = Array.prototype.filter.call(main.children, function (el) {
      return !el.hidden && !el.classList.contains('sr-only');
    });
    terlihat.forEach(function (el, i) {
      if (!el.classList.contains('divider')) return;
      var gelap = function (x) { return x && x.classList.contains('section--dark'); };
      if (gelap(terlihat[i - 1]) || gelap(terlihat[i + 1])) el.hidden = true;
    });
  })();

  /* ---------- 15. Animasi muncul saat scroll ---------- */
  var revealEls = $all('[data-reveal]');

  // Elemen yang muncul bersamaan diberi jeda kecil berurutan
  revealEls.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.hasAttribute('data-reveal');
    });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--delay', Math.min(i * 0.08, 0.4) + 's');
  });

  var revealStarted = false;
  function mulaiReveal() {
    if (revealStarted) return;
    revealStarted = true;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  // Tanpa cover (mis. sudah dibuka), animasi langsung jalan
  if (!cover || !openBtn) mulaiReveal();
})();
