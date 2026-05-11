import { useState } from 'react'
import { z } from 'zod'
import { checkPhoneNumber, generateOtp } from '../api'

const phoneSchema = z
  .string()
  .length(10, 'Phone number must be exactly 10 digits')
  .regex(/^\d+$/, 'Phone number must contain only digits')

export default function PhoneStep({ onVerified, onAlreadySubmitted }) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingLabel, setLoadingLabel] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const result = phoneSchema.safeParse(phone)
    if (!result.success) {
      setError(result.error.errors[0].message)
      return
    }

    setLoading(true)
    try {
      setLoadingLabel('Verifying number...')
      const checkData = await checkPhoneNumber(phone)

      if (checkData.status === 0) {
        // data: 2 means feedback already recorded; any other falsy/error is an API-level error
        if (checkData.data === 2) {
          onAlreadySubmitted()
        } else {
          setError(checkData.message || 'Request failed. Please try again.')
        }
        return
      }

      if (checkData.status !== 1) {
        setError('Unexpected response from server. Please try again.')
        return
      }

      const authToken = checkData.data

      setLoadingLabel('Sending OTP...')
      const otpData = await generateOtp(phone, authToken)

      if (otpData.status !== 1) {
        setError(otpData.message || 'Failed to send OTP. Please try again.')
        return
      }

      onVerified(phone, authToken)
    } catch {
      setError('Something went wrong. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setLoadingLabel('')
    }
  }

  return (
    <div className="card">
      <h2>Enter Mobile Number</h2>
      <p className="subtitle">We&rsquo;ll send an OTP to verify your identity.</p>
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="phone">Mobile Number</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
            }
            placeholder="Enter 10-digit mobile number"
            maxLength={10}
            disabled={loading}
            className={error ? 'input-error' : ''}
            autoComplete="tel"
          />
          {error && <span className="error-text">{error}</span>}
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? loadingLabel : 'Send OTP'}
        </button>
      </form>
    </div>
  )
}
