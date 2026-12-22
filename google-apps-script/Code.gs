/**
 * Terima lead dari landing page Coach Am dan simpan ke Google Sheet ini.
 * Cara pasang / kemas kini: lihat SETUP-GOOGLE-SHEET.md
 */
var SHEET_NAME = "Leads";
var HEADERS = ["Masa", "Nama", "No. WhatsApp", "Umur", "Goal", "Minat", "Butang", "utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid", "Page", "Status"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (p.website) return ok_(); // honeypot: bot

    var sheet = getSheet_();
    sheet.appendRow([
      new Date(),
      clean_(p.name, 60),
      "'" + clean_(p.phone, 16),          // ' supaya 0 di depan tidak hilang
      clean_(p.age, 10),
      clean_(p.goal, 120),
      clean_(p.interest, 40),
      clean_(p.button, 20),
      clean_(p.utm_source, 200),
      clean_(p.utm_medium, 200),
      clean_(p.utm_campaign, 200),
      clean_(p.utm_content, 200),
      clean_(p.fbclid, 200),
      clean_(p.page, 200),
      "Baru"
    ]);
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  } else if (sheet.getRange(1, 6).getValue() === "Butang") {
    // Sheet versi lama (tiada kolum Minat): sisip kolum Minat selepas Goal
    sheet.insertColumnAfter(5);
    sheet.getRange(1, 6).setValue("Minat").setFontWeight("bold");
  }
  return sheet;
}

// Potong panjang & elak formula injection (=, +, -, @ di depan)
function clean_(v, max) {
  v = String(v || "").trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function ok_() {
  return ContentService.createTextOutput("ok");
}
