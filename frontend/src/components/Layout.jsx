import { ArrowLeft, RefreshCw } from 'lucide-react'

import { WATERMARK_ARTWORK, artworkFor } from '../assets/artwork'
import { useTheme } from '../context/theme'

/**
 * Shared watermark for the session splash and authenticated app shell.
 * It is mounted inside their backdrop so the backdrop cannot paint over it.
 *
 * The artwork is chosen by theme rather than recoloured with a filter: the
 * dark plate is near-black and disappears against a white shell, so light
 * mode carries its own mark. See `artwork.js`.
 *
 * Purely decorative, so it is hidden from assistive technology and cannot
 * intercept pointer events.
 */
export function Watermark({ className = '' }) {
  const { resolvedTheme } = useTheme()
  const artwork = artworkFor(WATERMARK_ARTWORK, resolvedTheme)

  return (
    <img
      src={artwork.src}
      width={artwork.width}
      height={artwork.height}
      alt=""
      aria-hidden="true"
      className={`aas-watermark ${className}`.trim()}
      draggable={false}
    />
  )
}

export function BackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back"
      className="aas-icon-btn shrink-0"
    >
      <ArrowLeft size={20} />
    </button>
  )
}

export function RefreshButton({ onClick, loading = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="aas-ghost-btn group"
    >
      <RefreshCw
        size={17}
        className={`transition-transform duration-500 ${
          loading ? 'animate-spin' : 'group-hover:rotate-180'
        }`}
      />
      Refresh
    </button>
  )
}

export function PageHeader({ title, description, onBack, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-4">
        {onBack && <BackButton onClick={onBack} />}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      )}
    </div>
  )
}

export function PageWrapper({ children, className = '' }) {
  return (
    <main className={`relative z-10 p-5 sm:p-7 lg:p-8 ${className}`}>
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </main>
  )
}

export function ErrorAlert({ message, children }) {
  if (!message && !children) return null

  return (
    <div className="aas-error mb-6 px-4 py-3 text-sm">{children || message}</div>
  )
}
