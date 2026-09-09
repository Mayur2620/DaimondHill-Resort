import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import SEO from '../../components/SEO/SEO'
import { useAdminAuth } from '../../context/useAdminAuth'
import './AdminLogin.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(email, password) {
  const errors = {}
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  return errors
}

function AdminLogin() {
  const { isAuthenticated, loading, login } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  const handleFieldChange = (field, value) => {
    if (field === 'email') setEmail(value)
    else setPassword(value)

    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (formError) setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const errors = validate(email, password)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      if (err.status === 401) {
        setFormError('Invalid email or password.')
      } else {
        setFormError('Unable to connect to the admin server. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="admin-login">
      <SEO title="Admin Login | Diamond Hill Resort" noindex />
      <div className="admin-login__brand">
        <div className="admin-login__brand-content">
          <span className="admin-login__logo-mark">DH</span>
          <h1>Diamond Hill Resort</h1>
          <p className="admin-login__brand-subtitle">Admin Portal</p>
          <p className="admin-login__brand-text">
            Manage enquiries and resort website content.
          </p>
        </div>
      </div>

      <div className="admin-login__panel">
        <div className="admin-login__card">
          <h2>Sign In</h2>
          <p className="admin-login__card-subtitle">Sign in to access the admin dashboard.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="admin-login__field">
              <label htmlFor="login-email">Email</label>
              <input
                type="email"
                id="login-email"
                autoComplete="email"
                value={email}
                onChange={(event) => handleFieldChange('email', event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              />
              {fieldErrors.email && (
                <span className="admin-login__field-error" id="login-email-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="admin-login__field">
              <label htmlFor="login-password">Password</label>
              <div className="admin-login__password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => handleFieldChange('password', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                />
                <button
                  type="button"
                  className="admin-login__toggle-visibility"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeOff size={18} strokeWidth={1.5} />
                  ) : (
                    <Eye size={18} strokeWidth={1.5} />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="admin-login__field-error" id="login-password-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            {formError && (
              <p className="admin-login__form-error" role="alert">
                {formError}
              </p>
            )}

            <button type="submit" className="admin-login__submit" disabled={isSubmitting}>
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
