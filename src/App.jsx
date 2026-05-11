import { useState } from 'react'
import PhoneStep from './components/PhoneStep'
import SurveyForm from './components/SurveyForm'
import bgImage from './images/bg-copy.avif'

const STEP = {
  PHONE: 'phone',
  ALREADY_SUBMITTED: 'already_submitted',
  SURVEY: 'survey',
  SUCCESS: 'success',
}

export default function App() {
  const [step, setStep] = useState(STEP.PHONE)
  const [phone, setPhone] = useState('')
  const [authToken, setAuthToken] = useState('')

  const handleVerified = (phoneNumber, token) => {
    setPhone(phoneNumber)
    setAuthToken(token)
    setStep(STEP.SURVEY)
  }

  return (
    <div className="app">
      {/* <header className="header">
        <h1>Citizen Feedback Survey</h1>
      </header> */}
      <main className="main">
        {step === STEP.PHONE && (
          <div style={{ position: 'relative', width: '100%', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src={bgImage}
              alt=""
              style={{ inset: 0, width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
            />
            <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', display: 'flex', flexDirection: 'row', alignItems: 'start', justifyContent: 'center' }}>
              <PhoneStep
                onVerified={handleVerified}
                onAlreadySubmitted={() => setStep(STEP.ALREADY_SUBMITTED)}
              />
            </div>
          </div>
        )}

        {step === STEP.ALREADY_SUBMITTED && (
          <div className="card card-center">
            <span className="status-icon status-warning">&#9888;</span>
            <h2>Already Submitted</h2>
            <p className="status-screen-text">
              Your feedback has already been recorded. Thank you for your participation.
            </p>
          </div>
        )}

        {step === STEP.SURVEY && (
          <SurveyForm
            phone={phone}
            authToken={authToken}
            onSuccess={() => setStep(STEP.SUCCESS)}
          />
        )}

        {step === STEP.SUCCESS && (
          <div className="card card-center">
            <span className="status-icon status-success">&#10003;</span>
            <h2>Thank You!</h2>
            <p className="status-screen-text">
              Your feedback has been successfully submitted.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
