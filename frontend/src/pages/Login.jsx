import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogIn, AlertCircle, Loader2, ArrowLeft } from 'lucide-react'

import { useAuth } from '../context/auth'
import { ApiError } from '../config/api'
import { LOGIN_ARTWORK, artworkFor } from '../assets/artwork'
import { useTheme } from '../context/theme'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const { resolvedTheme } = useTheme()

  const artwork = artworkFor(LOGIN_ARTWORK, resolvedTheme)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!username.trim() || !password) {
      setError('Enter both your username and password.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      await signIn(username.trim(), password)
      navigate('/dashboard')
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="aas-login">
      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-[112rem] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
        <section
          className="aas-visual relative isolate flex flex-col items-center justify-center gap-6 px-5 py-10 sm:px-10 lg:py-14"
          aria-label="Product visual"
        >
          <div className="aas-visual__halo" aria-hidden="true" />

          <header className="w-full max-w-2xl text-center">
            <h1 className="aas-glow-title text-[1.7rem] font-semibold leading-tight tracking-[0.34em] uppercase sm:text-4xl sm:tracking-[0.42em]">
              Advanced Attendance System
            </h1>

            <div className="aas-wordmark-rule mt-5 w-40 sm:mt-6 sm:w-56" />
          </header>

          <div className="aas-frame">
            <span
              className="aas-glint aas-glint--tl"
              aria-hidden="true"
            />
            <span
              className="aas-glint aas-glint--tr"
              aria-hidden="true"
            />
            <span
              className="aas-glint aas-glint--br"
              aria-hidden="true"
            />
            <span
              className="aas-glint aas-glint--bl"
              aria-hidden="true"
            />

            <div className="aas-frame__inner">
              <img
                src={artwork.src}
                alt="Advanced Attendance System"
                width={artwork.width}
                height={artwork.height}
                draggable={false}
              />
              <div className="aas-frame__gloss" aria-hidden="true" />
              <div className="aas-frame__sheen" aria-hidden="true" />
            </div>
          </div>

          <p className="aas-glow-title--sub aas-label max-w-md text-center text-[0.6rem] leading-relaxed">
            Precision identity capture &middot; Verified attendance
          </p>

          <div className="aas-seam right-0" aria-hidden="true" />
        </section>

        <section className="relative flex items-center justify-center px-5 py-10 sm:px-10 lg:py-14">
          <div className="absolute top-6 left-6 z-10">
            <Link
              to="/"
              className="aas-ghost-btn inline-flex items-center gap-2 px-3 py-2 text-sm"
            >
              <ArrowLeft size={16} />
              Back to landing
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="aas-card w-full max-w-md p-7 sm:p-9">
            <span className="aas-facet aas-facet--tl" aria-hidden="true" />
            <span className="aas-facet aas-facet--br" aria-hidden="true" />

            <div className="relative">
              <div className="flex items-center gap-4">
                <div className="aas-emblem h-14 w-14 shrink-0 overflow-hidden rounded-2xl" />

                <p className="aas-glow-title text-[0.8rem] font-semibold uppercase leading-tight tracking-[0.18em]">
                  Advanced
                  <br />
                  Attendance System
                </p>
              </div>

              <h2 className="mt-6 text-lg font-semibold text-[color:var(--aas-text)]">
                Sign in
              </h2>
              <p className="mt-1 text-sm text-[color:var(--aas-text-muted)]">
                Enter your administrator credentials.
              </p>

              {error && (
                <div
                  role="alert"
                  className="aas-alert mt-6 flex items-start gap-3 px-4 py-3 text-sm"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="username"
                    className="aas-label mb-2 block text-[0.68rem] font-semibold"
                  >
                    Username
                  </label>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    autoFocus
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="aas-input"
                    placeholder="admin"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="aas-label mb-2 block text-[0.68rem] font-semibold"
                  >
                    Password
                  </label>

                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="aas-input"
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="aas-btn mt-7"
              >
                <span className="aas-btn__sheen" aria-hidden="true" />
                {submitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn size={19} />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="absolute inset-x-0 -bottom-2 px-5 pb-6 text-center text-xs text-[color:var(--aas-text-subtle)]">
            Sessions expire after 12 hours of inactivity.
          </p>
        </section>
      </div>
    </div>
  )
}
