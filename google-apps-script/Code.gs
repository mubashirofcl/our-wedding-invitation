/**
 * Wishes for the Nikkah invitation.
 * Paste this into Extensions → Apps Script of your Google Sheet and deploy it as a Web app
 * (see WISHES_SETUP.md). Every wish becomes a row in the "Wishes" tab.
 * To remove a wish from the website, delete its row in the sheet.
 */

const SHEET_NAME = 'Wishes'
const MAX_NAME = 40
const MAX_WISH = 300
const MAX_SHOWN = 300

// Wishes containing any of these words are refused. Add more words here if you need to.
const BLOCKED_WORDS = [
  'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'pussy', 'cunt', 'slut', 'whore',
  'motherfucker', 'nigger', 'retard', 'porn', 'sex',
]

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(SHEET_NAME)
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME)
    sheet.appendRow(['Time', 'Name', 'Wish'])
    sheet.setFrozenRows(1)
    sheet.getRange('A:A').setNumberFormat('dd mmm yyyy, h:mm am/pm')
    sheet.setColumnWidth(2, 180)
    sheet.setColumnWidth(3, 480)
  }
  return sheet
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)
}

// Trim, collapse spaces, cap the length, and stop text being read as a spreadsheet formula
function clean_(value, max) {
  let text = String(value || '').replace(/\s+/g, ' ').trim().slice(0, max)
  if (/^[=+\-@]/.test(text)) text = "'" + text
  return text
}

function isBlocked_(text) {
  const plain = text.toLowerCase().replace(/[^a-z]+/g, ' ')
  const squashed = plain.replace(/ /g, '')
  return BLOCKED_WORDS.some(function (w) {
    return new RegExp('\\b' + w + '\\b').test(plain) || (w.length > 4 && squashed.indexOf(w) !== -1)
  })
}

// GET → the latest wishes, newest first
function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1)
  const wishes = rows
    .filter(function (r) { return r[1] && r[2] })
    .map(function (r) {
      return {
        name: String(r[1]).replace(/^'/, ''),
        wish: String(r[2]).replace(/^'/, ''),
        time: r[0] instanceof Date ? r[0].getTime() : 0,
      }
    })
    .reverse()
    .slice(0, MAX_SHOWN)
  return json_({ wishes: wishes })
}

// POST {name, wish, website} → saves one wish
function doPost(e) {
  let data = {}
  try { data = JSON.parse(e.postData.contents) } catch (err) { /* ignore */ }

  if (data.website) return json_({ ok: true }) // hidden field only bots fill in

  const name = clean_(data.name, MAX_NAME)
  const wish = clean_(data.wish, MAX_WISH)
  if (!name || !wish) return json_({ ok: false, error: 'Please add your name and a wish.' })
  if (isBlocked_(name + ' ' + wish)) return json_({ ok: false, error: 'Please keep your wish kind and family-friendly.' })

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    getSheet_().appendRow([new Date(), name, wish])
  } finally {
    lock.releaseLock()
  }
  return json_({ ok: true })
}
