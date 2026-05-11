const BASE = 'https://ssvfurcity-api.sbmurban.org/ss/api/cf'

export async function checkPhoneNumber(phoneNumber) {
  const res = await fetch(`${BASE}/phoneNumberExists/${phoneNumber}`)
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}

export async function generateOtp(phoneNumber, authToken) {
  const res = await fetch(`${BASE}/generate-otp/${phoneNumber}`, {
    method: 'POST',
    headers: {
      Authorization: authToken,
    },
  })
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}

export async function submitSurvey(payload, authToken) {
  const res = await fetch(`${BASE}/web/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authToken,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Server error: ${res.status}`)
  return res.json()
}
