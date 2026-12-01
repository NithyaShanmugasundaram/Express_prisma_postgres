import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSignUpMutation } from '../services/productsApi'

function getNextPath(search) {
  const nextPath = new URLSearchParams(search).get('next')
  console.log({ nextPath })
  return nextPath?.startsWith('/') && !nextPath.startsWith('//')
    ? nextPath
    : '/checkout'
}

function SignUpPage() {
  const location = useLocation()
  console.log({ location })
  const navigate = useNavigate()
  const [signUp, { error, isLoading }] = useSignUpMutation()
  const [formError, setFormError] = useState('')
  const nextPath = getNextPath(location.search)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    if (password !== formData.get('confirmPassword')) {
      setFormError('Passwords do not match')
      return
    }

    try {
      await signUp({
        firstName: String(formData.get('firstName') || ''),
        lastName: String(formData.get('lastName') || ''),
        email: String(formData.get('email') || ''),
        phone: String(formData.get('phone') || ''),
        dateOfBirth: String(formData.get('dateOfBirth') || ''),
        password,
      }).unwrap()
      navigate(nextPath, { replace: true })
    } catch (signupError) {
      setFormError(
        signupError?.data?.error || 'Could not create your account. Please try again.',
      )
    }
  }

  return (
    <section className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <p className="eyebrow">JOIN EVERYDAY</p>
        <h1>Create your account</h1>

        <div className="auth-name-fields">
          <label>
            First name
            <input autoComplete="given-name" name="firstName" required />
          </label>
          <label>
            Last name
            <input autoComplete="family-name" name="lastName" required />
          </label>
        </div>

        <label>
          Email
          <input autoComplete="email" name="email" required type="email" />
        </label>

        <label>
          Phone number
          <input autoComplete="tel" name="phone" required type="tel" />
        </label>

        <label>
          Date of birth
          <input
            autoComplete="bday"
            max={new Date().toISOString().slice(0, 10)}
            name="dateOfBirth"
            required
            type="date"
          />
        </label>

        <label>
          Password
          <input
            autoComplete="new-password"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>

        <label>
          Confirm password
          <input
            autoComplete="new-password"
            minLength={8}
            name="confirmPassword"
            required
            type="password"
          />
        </label>

        {(formError || error) && (
          <p className="auth-error" role="alert">
            {formError || error?.data?.error || 'Could not create your account.'}
          </p>
        )}

        <button className="auth-submit" disabled={isLoading} type="submit">
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to={`/login?next=${encodeURIComponent(nextPath)}`}>Sign in</Link>
        </p>
      </form>
    </section>
  )
}

export default SignUpPage
