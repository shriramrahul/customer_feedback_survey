// Replace this URL with your deployed Google Apps Script Web App URL
const SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbw-ZG-wrXBux57gA2XejAlOI32XqXHleMsS6C7XQRlV6DG8n8ipuXE2m5i0C5K58gZP/exec'

const FQ5_LABEL = {
  VP: 'Very Poor',
  P: 'Poor',
  AVG: 'Average',
  G: 'Good',
  EX: 'Excellent',
}

export async function logToSheet({ volunteer, phone, location, age, gender, fq5, status }) {
  if (!SHEETS_WEBHOOK_URL) {
    console.warn('Google Sheets webhook URL not configured.')
    return
  }

  const row = {
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    volunteer,
    phone,
    location,
    age,
    gender: gender === 'M' ? 'Male' : 'Female',
    fq5: FQ5_LABEL[fq5] ?? fq5,
    status,
  }

  try {
    await fetch(SHEETS_WEBHOOK_URL, {
      method: 'POST',
      body: JSON.stringify(row),
    })
  } catch {
    // Non-blocking — survey submission already succeeded, sheet logging is best-effort
    console.error('Failed to log to Google Sheets.')
  }
}


// AKfycbw-ZG-wrXBux57gA2XejAlOI32XqXHleMsS6C7XQRlV6DG8n8ipuXE2m5i0C5K58gZP

// https://script.google.com/macros/s/AKfycbw-ZG-wrXBux57gA2XejAlOI32XqXHleMsS6C7XQRlV6DG8n8ipuXE2m5i0C5K58gZP/exec
