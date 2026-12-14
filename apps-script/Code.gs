/**
 * Sangeet RSVP → Google Sheets
 *
 * Paste this into Extensions → Apps Script of your RSVP Google Sheet, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Put the web-app URL in EVENT.rsvp.endpoint (app/_lib/event-config.ts).
 * Full steps: apps-script/README.md
 */

const SHEET_NAME = 'RSVPs';
const HEADERS = ['Submitted', 'Last updated', 'Name', 'Attending', 'Guests', 'Dance-floor promise', 'Note', 'Invite link name', 'RSVP ID'];
const COL_ID = HEADERS.indexOf('RSVP ID') + 1;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // one write at a time, so two guests can't clash
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json({ ok: true }); // honeypot filled: a bot, ignore quietly

    const name = clean(d.name, 60);
    const id = clean(d.id, 64);
    if (name.length < 2 || !id) return json({ ok: false, error: 'missing name or id' });

    const sheet = getSheet();
    const now = new Date();
    const attending = d.attending === true;
    const row = [
      now,
      now,
      name,
      attending ? 'Yes' : 'No',
      attending ? Math.max(1, Math.min(10, Number(d.guests) || 1)) : 0,
      attending ? clean(d.promise, 40) : '',
      clean(d.note, 300),
      clean(d.invitedAs, 40),
      id,
    ];

    // same RSVP ID = the guest edited their reply: update their row
    const last = sheet.getLastRow();
    const ids = last > 1 ? sheet.getRange(2, COL_ID, last - 1, 1).getValues().map((r) => r[0]) : [];
    const i = ids.indexOf(id);
    if (i >= 0) {
      row[0] = sheet.getRange(i + 2, 1).getValue(); // keep the first submitted time
      sheet.getRange(i + 2, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Opening the URL in a browser just confirms it's live. */
function doGet() {
  return json({ ok: true, message: 'Sangeet RSVP endpoint is running' });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

/** Trim, cap length, and stop text being run as a spreadsheet formula. */
function clean(v, max) {
  const s = String(v == null ? '' : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
