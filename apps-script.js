// Paste this entire file into your Google Apps Script editor,
// then click Deploy → New deployment → Web App
// Set "Execute as" = Me, "Who has access" = Anyone
// Copy the Web App URL and paste it into src/sheets.js

const SHEET_NAME = 'Sheet1' // change if your sheet tab has a different name

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)

    sheet.appendRow([
      data.timestamp,
      data.volunteer,
      data.phone,
      data.location,
      data.age,
      data.gender,
      data.fq5,
      data.status,
    ])

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON)
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON)
  }
}

// Allows preflight CORS requests from the browser
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ result: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON)
}
