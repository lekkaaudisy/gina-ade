/* ==========================================================================
   CODE.GS — penghubung undangan ↔ Google Sheets
   --------------------------------------------------------------------------
   File ini TIDAK dijalankan di Vercel. Isinya disalin ke Google Apps Script
   (di Google Sheet: Ekstensi → Apps Script). Langkah lengkap ada di README.md.

   Yang dikerjakan:
   - POST type=rsvp    → tambah baris ke sheet "RSVP"   (waktu, nama, kehadiran, jumlah)
   - POST type=ucapan  → tambah baris ke sheet "Ucapan" (waktu, nama, pesan)
   - GET  ?action=ucapan → kirim daftar ucapan (terbaru di atas) ke website

   Ucapan tidak pantas: hapus barisnya langsung di sheet "Ucapan".
   ========================================================================== */

var SHEET_RSVP = 'RSVP';
var SHEET_UCAPAN = 'Ucapan';
var SHEET_RINGKASAN = 'Ringkasan';

var MAKS_NAMA = 80;
var MAKS_PESAN = 500;
var MAKS_JUMLAH = 10;        // jumlah orang maksimal per konfirmasi
var MAKS_DAFTAR = 300;       // jumlah ucapan terbaru yang dikirim ke website

/**
 * Jalankan SEKALI dari editor (pilih "setup" lalu klik Jalankan/Run).
 * Membuat sheet RSVP, Ucapan, dan Ringkasan lengkap dengan judul kolom.
 * Aman dijalankan ulang: sheet yang sudah ada tidak dihapus.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  siapkanSheet(ss, SHEET_RSVP, ['Waktu', 'Nama', 'Kehadiran', 'Jumlah']);
  siapkanSheet(ss, SHEET_UCAPAN, ['Waktu', 'Nama', 'Pesan']);

  var ring = ss.getSheetByName(SHEET_RINGKASAN) || ss.insertSheet(SHEET_RINGKASAN);
  ring.getRange('A1:B5').setValues([
    ['Ringkasan RSVP', ''],
    ['Konfirmasi hadir', '=COUNTIF(RSVP!C2:C,"Hadir")'],
    ['Total orang hadir', '=SUMIF(RSVP!C2:C,"Hadir",RSVP!D2:D)'],
    ['Tidak bisa hadir', '=COUNTIF(RSVP!C2:C,"Tidak hadir")'],
    ['Jumlah ucapan', '=MAX(COUNTA(Ucapan!B2:B),0)']
  ]);
  ring.getRange('A1').setFontWeight('bold');
  ring.getRange('A7').setValue('Catatan: kalau satu tamu mengirim konfirmasi lebih dari sekali, yang berlaku baris paling bawah (terbaru).');
  ring.setColumnWidth(1, 200);
}

function siapkanSheet(ss, nama, judul) {
  var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
  if (sh.getLastRow() === 0) {
    sh.appendRow(judul);
  }
  sh.getRange(1, 1, 1, judul.length).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

/* ---------- Terima kiriman dari website ---------- */
function doPost(e) {
  var p = (e && e.parameter) || {};

  // Kolom jebakan untuk robot spam: manusia tidak melihat & tidak mengisinya
  if (p.website) return balas({ ok: true });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);   // cegah dua kiriman bersamaan saling tabrak
  } catch (err) {
    return balas({ ok: false, error: 'sibuk' });
  }

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var nama = bersihkan(p.nama, MAKS_NAMA);
    if (!nama) return balas({ ok: false, error: 'nama kosong' });

    if (p.type === 'rsvp') {
      var hadir = p.kehadiran === 'hadir';
      var jumlah = hadir ? Math.min(Math.max(parseInt(p.jumlah, 10) || 1, 1), MAKS_JUMLAH) : 0;
      var shR = ss.getSheetByName(SHEET_RSVP) || siapkanSheet(ss, SHEET_RSVP, ['Waktu', 'Nama', 'Kehadiran', 'Jumlah']);
      shR.appendRow([new Date(), nama, hadir ? 'Hadir' : 'Tidak hadir', jumlah]);
      return balas({ ok: true });
    }

    if (p.type === 'ucapan') {
      var pesan = bersihkan(p.pesan, MAKS_PESAN);
      if (!pesan) return balas({ ok: false, error: 'pesan kosong' });
      var shU = ss.getSheetByName(SHEET_UCAPAN) || siapkanSheet(ss, SHEET_UCAPAN, ['Waktu', 'Nama', 'Pesan']);
      shU.appendRow([new Date(), nama, pesan]);
      return balas({ ok: true });
    }

    return balas({ ok: false, error: 'jenis tidak dikenal' });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Kirim daftar ucapan ke website ---------- */
function doGet(e) {
  var action = e && e.parameter && e.parameter.action;
  if (action !== 'ucapan') return balas({ ok: true, info: 'Undangan Gina & Ade — Apps Script aktif.' });

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_UCAPAN);
  if (!sh || sh.getLastRow() < 2) return balas({ ok: true, ucapan: [] });

  var baris = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  var daftar = [];
  for (var i = baris.length - 1; i >= 0 && daftar.length < MAKS_DAFTAR; i--) {   // terbaru di atas
    var r = baris[i];
    var nama = String(r[1] || '').replace(/^'/, '').trim();
    var pesan = String(r[2] || '').replace(/^'/, '').trim();
    if (!nama || !pesan) continue;   // baris kosong / sudah dihapus isinya
    daftar.push({
      nama: nama,
      pesan: pesan,
      waktu: r[0] instanceof Date ? r[0].toISOString() : ''
    });
  }
  return balas({ ok: true, ucapan: daftar });
}

/* ---------- Bantuan ---------- */

// Rapikan teks: buang spasi berlebih, batasi panjang, dan cegah teks yang
// diawali = + - @ dibaca Google Sheets sebagai rumus.
function bersihkan(teks, maks) {
  var t = String(teks || '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (t.length > maks) t = t.slice(0, maks).trim();
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function balas(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
