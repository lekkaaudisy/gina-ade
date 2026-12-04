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
   13. Animasi muncul saat scroll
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
      img.loading = 'lazy';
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
    var probe = new Image();
    probe.onload = function () {
      $all('[data-cover-photo]').forEach(function (el) {
        el.style.backgroundImage = 'url("' + coverFoto.replace(/"/g, '%22') + '")';
        el.classList.add('has-photo');
      });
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
    var fotos = (get(C, 'galeri') || []).map(clean).filter(Boolean);
    if (!grid) return;
    if (!fotos.length) { section.hidden = true; return; }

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
    if (!daftar.length && !qris) { section.hidden = true; return; }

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

  /* ---------- 13. Animasi muncul saat scroll ---------- */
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
