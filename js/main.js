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
   9. Animasi muncul saat scroll
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var root = document.documentElement;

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
    var value = clean(get(C, el.getAttribute('data-bind')));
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

  // "2026-12-26" → objek Date (jam lokal, tanpa geser zona waktu)
  function parseTanggal(str) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(clean(str));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }

  var tgl = parseTanggal(get(C, 'acara.tanggal'));
  if (tgl) {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var format = {
      panjang: HARI[tgl.getDay()] + ', ' + tgl.getDate() + ' ' + BULAN[tgl.getMonth()] + ' ' + tgl.getFullYear(),
      titik: pad(tgl.getDate()) + ' . ' + pad(tgl.getMonth() + 1) + ' . ' + tgl.getFullYear(),
      tahun: String(tgl.getFullYear())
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
    if (nama.length > 80) nama = nama.slice(0, 80).trim() + '…';
    return nama;
  }

  var tamuEl = document.getElementById('nama-tamu');
  if (tamuEl) tamuEl.textContent = namaTamu() || clean(get(C, 'cover.tamuDefault')) || 'Tamu Undangan';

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
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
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
    audio.addEventListener('play', function () { setMusicUI(true); });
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
  var opened = false;

  function bukaUndangan(event) {
    if (event) event.preventDefault();
    if (opened) return;
    opened = true;

    playMusic();
    window.scrollTo(0, 0);
    root.classList.remove('is-locked');
    cover.classList.add('is-opening');

    var done = false;
    function selesai() {
      if (done) return;
      done = true;
      cover.hidden = true;
      if (musicBtn && musicFile && !musicBroken) musicBtn.hidden = false;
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

  /* ---------- 9. Animasi muncul saat scroll ---------- */
  var revealEls = $all('[data-reveal]');

  // Elemen yang muncul bersamaan diberi jeda kecil berurutan
  revealEls.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.hasAttribute('data-reveal');
    });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--delay', Math.min(i * 0.08, 0.4) + 's');
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
