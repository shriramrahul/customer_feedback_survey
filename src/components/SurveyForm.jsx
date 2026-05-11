import { useState } from 'react'
import { z } from 'zod'
import { submitSurvey } from '../api'
import { logToSheet } from '../sheets'

const VOLUNTEER_NAMES = [
  'Other', 'Arundhaty', 'Drishti', 'Ritu', 'Isha', 'Anamika', 'Ankita',
  'Baby Boruah', 'Bhanita', 'Ghanin', 'Parag', 'Janmoni', 'Juli',
  'Jyotimay', 'Mayuri', 'Minakshi', 'Namita', 'Panchi', 'Pankaj',
  'Parashmoni', 'Pompi', 'Rikha', 'Rimpi', 'Rupan', 'Saurov',
]

const FQ5_OPTIONS = [
  { value: 'VP', label: 'Very Poor' },
  { value: 'P',  label: 'Poor' },
  { value: 'AVG', label: 'Average' },
  { value: 'G',  label: 'Good' },
  { value: 'EX', label: 'Excellent' },
]

const surveySchema = z.object({
  volunteer_name: z.string().min(1, 'Volunteer name is required'),
  location_name: z.string().min(1, 'Location is required'),
  res_gender: z.enum(['M', 'F'], {
    errorMap: () => ({ message: 'Please select a gender' }),
  }),
  res_age: z
    .number({ invalid_type_error: 'Age must be a number' })
    .int('Age must be a whole number')
    .min(20, 'Age must be at least 20')
    .max(60, 'Age must be at most 60'),
  fq5: z.enum(['VP', 'P', 'AVG', 'G', 'EX'], {
    errorMap: () => ({ message: 'Please select a cleanliness rating' }),
  }),
  otp: z
    .string().length({ min: 6, max: 6 }, 'OTP must be 6 digits')
    .regex(/^\d+$/, 'OTP must contain only digits'),
})

function buildCfResponse(fq5) {
  return [
    {
      FQ1: 'HH',
      FQ2: 'YA',
      FQ3: 'SEG',
      FQ4: 'Y',
      FQ5: 'EX',
      FQ6: 'N',
      FQ7: 'VE',
      FQ8: 'NN',
      FQ9: 'VS',
      FQ10: 'Y_USED',
      FQ11: 'ULB',
      FQ12: 'OTHER',
      FQ13: '5',
    },
  ]
}

function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

export default function SurveyForm({ phone, authToken, onSuccess }) {
  const [form, setForm] = useState({
    volunteer_name: 'Other',
    location_name: 'Tinsukia Town',
    fq5: 'EX',
    res_gender: 'M',
    res_age: Math.random() < 0.5 ? 25 : 35,
    otp: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setApiError('')

    const parsed = surveySchema.safeParse({
      ...form,
      res_age: form.res_age === '' ? undefined : Number(form.res_age),
      fq5: form.fq5 || undefined,
    })

    if (!parsed.success) {
      const fieldErrors = {}
      parsed.error.errors.forEach((err) => {
        fieldErrors[err.path[0]] = err.message
      })
      setErrors(fieldErrors)
      return
    }

    setLoading(true)
    try {
      const payload = {
        m_ulb_id: '801583',
        is_resident: 'Yes',
        location_name: parsed.data.location_name,
        res_phone: phone,
        res_title: '',
        res_name: '',
        res_age: parsed.data.res_age,
        res_gender: parsed.data.res_gender,
        cf_date: formatDate(new Date()),
        cf_response: buildCfResponse(parsed.data.fq5),
        ss_period: '2026',
        otp: parsed.data.otp,
      }

      const result = await submitSurvey(payload, authToken)
      logToSheet({
        volunteer: form.volunteer_name,
        phone,
        location: parsed.data.location_name,
        age: parsed.data.res_age,
        gender: parsed.data.res_gender,
        fq5: parsed.data.fq5,
        status: 'Submitted',
      })
      if (result.status === 1 || result.status === '1') {
        onSuccess()
      } else {
        setApiError(result.message || 'Submission failed. Please try again.')
      }
    } catch {
      setApiError('Something went wrong. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>Feedback Survey</h2>
      <p className="subtitle">
        Mobile: <span className="phone-display">{phone}</span>
      </p>

      <form onSubmit={handleSubmit} className="form">
        {/* Volunteer Name */}
        <div className="form-group">
          <label htmlFor="volunteer_name">Volunteer Name</label>
          <select
            id="volunteer_name"
            value={form.volunteer_name}
            onChange={(e) => handleChange('volunteer_name', e.target.value)}
            disabled={loading}
            className={errors.volunteer_name ? 'input-error' : ''}
          >
            {VOLUNTEER_NAMES.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          {errors.volunteer_name && (
            <span className="error-text">{errors.volunteer_name}</span>
          )}
        </div>

        {/* Respondent's Name – display only */}
        <div className="form-group">
          <label htmlFor="respondent_name">Respondent's Name</label>
          <input
            id="respondent_name"
            type="text"
            placeholder="Enter respondent's name"
            disabled={loading}
          />
        </div>

        {/* Location */}
        <div className="form-group">
          <label htmlFor="location">Location Name</label>
          <input
            id="location"
            type="text"
            value={form.location_name}
            onChange={(e) => handleChange('location_name', e.target.value)}
            placeholder="Enter location name"
            disabled={loading}
            className={errors.location_name ? 'input-error' : ''}
          />
          {errors.location_name && (
            <span className="error-text">{errors.location_name}</span>
          )}
        </div>

        {/* Gender */}
        <div className="form-group">
          <label>Gender</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="gender"
                value="M"
                checked={form.res_gender === 'M'}
                onChange={() => handleChange('res_gender', 'M')}
                disabled={loading}
              />
              <span>Male</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="gender"
                value="F"
                checked={form.res_gender === 'F'}
                onChange={() => handleChange('res_gender', 'F')}
                disabled={loading}
              />
              <span>Female</span>
            </label>
          </div>
          {errors.res_gender && (
            <span className="error-text">{errors.res_gender}</span>
          )}
        </div>

        {/* FQ5 – Cleanliness rating */}
        <div className="form-group">
          <label>
            How would you rate the cleanliness of your residential area in terms
            of visible cleanliness?
          </label>
          <div className="option-list">
            {FQ5_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={loading}
                className={`option-btn${form.fq5 === opt.value ? ' option-btn--selected' : ''}`}
                onClick={() => handleChange('fq5', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.fq5 && <span className="error-text">{errors.fq5}</span>}
        </div>

        {/* Age */}
        <div className="form-group">
          <label htmlFor="age">
            Age <span className="hint">(20 – 60)</span>
          </label>
          <input
            id="age"
            type="number"
            value={form.res_age}
            onChange={(e) => handleChange('res_age', e.target.value)}
            placeholder="Enter your age"
            min={20}
            max={60}
            disabled={loading}
            className={errors.res_age ? 'input-error' : ''}
          />
          {errors.res_age && (
            <span className="error-text">{errors.res_age}</span>
          )}
        </div>

        {/* OTP */}
        <div className="form-group">
          <label htmlFor="otp">OTP</label>
          <input
            id="otp"
            type="text"
            value={form.otp}
            onChange={(e) =>
              handleChange('otp', e.target.value.replace(/\D/g, '').slice(0, 8))
            }
            placeholder="Enter OTP received on your mobile"
            maxLength={8}
            disabled={loading}
            className={errors.otp ? 'input-error' : ''}
            autoComplete="one-time-code"
          />
          {errors.otp && <span className="error-text">{errors.otp}</span>}
        </div>

        {apiError && <div className="error-banner">{apiError}</div>}

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  )
}
