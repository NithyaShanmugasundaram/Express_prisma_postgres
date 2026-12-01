import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLoginMutation } from '../services/productsApi'

function getNextPath(search) {
  const nextPath = new URLSearchParams(search).get('next')
  return nextPath?.startsWith('/') && !nextPath.startsWith('//')
    ? nextPath
    : '/checkout'
}

function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [login, { error, isLoading }] = useLoginMutation()
  const [formError, setFormError] = useState('')
  const nextPath = getNextPath(location.search)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const formData = new FormData(event.currentTarget)
    try {
      await login({
        email: String(formData.get('email') || ''),
        password: String(formData.get('password') || ''),
      }).unwrap()
      navigate(nextPath, { replace: true })
    } catch (loginError) {
      setFormError(
        loginError?.data?.error || 'Could not sign in. Please try again.',
      )
    }
  }

  return (
    <section className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in</h1>

        <label>
          Email
          <input autoComplete="email" name="email" required type="email" />
        </label>

        <label>
          Password
          <input
            autoComplete="current-password"
            name="password"
            required
            type="password"
          />
        </label>

        {(formError || error) && (
          <p className="auth-error" role="alert">
            {formError || error?.data?.error || 'Could not sign in.'}
          </p>
        )}

        <button className="auth-submit" disabled={isLoading} type="submit">
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="auth-switch">
          New here?{' '}
          <Link to={`/signup?next=${encodeURIComponent(nextPath)}`}>
            Create an account
          </Link>
        </p>
      </form>
    </section>
  )
}

export default LoginPage
