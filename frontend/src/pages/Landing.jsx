import { useState, useEffect } from 'react'
import {
  Fingerprint,
  MapPin,
  ShieldCheck,
  BarChart3,
  Lock,
  Users,
  Terminal,
  ChevronRight,
  Menu,
  X,
  Mail,
  Phone,
  MapPinned,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTheme } from '../context/theme'
import { LOGIN_ARTWORK, artworkFor } from '../assets/artwork'
import { resolveLandingImage } from '../assets/placeholders'

const NAV_ITEMS = [
  { label: 'Problem', href: '#problem' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'Accountability', href: '#accountability' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
]

const HOW_STEPS = [
  {
    title: 'Enrol the employee',
    description:
      'Create a staff record and capture a fingerprint template. The template is never stored on the terminal — it stays server-side.',
    icon: Users,
  },
  {
    title: 'Register a terminal',
    description:
      'Each terminal holds an X-Terminal-Key. Terminals are deactivated, never deleted, so the history is always complete.',
    icon: Terminal,
  },
  {
    title: 'Check in',
    description:
      'A fingerprint match at a terminal records the event. Status freezes as present or late at that moment. GPS is captured and validated server-side.',
    icon: Fingerprint,
  },
  {
    title: 'Check out',
    description:
      'A second scan completes the record. Hours, location and status are now closed for the shift.',
    icon: Clock,
  },
  {
    title: 'Absences materialise',
    description:
      'After the configured cutoff, expected attendance that never happened is automatically marked absent. Nothing to reconcile by hand.',
    icon: FileText,
  },
  {
    title: 'Report and export',
    description:
      'Attendance trend, department breakdowns and a full CSV export are available from the Reports screen at any time.',
    icon: BarChart3,
  },
]

const PROBLEMS = [
  {
    title: 'Buddy punching',
    description:
      'Shared passwords and PINs make it impossible to know who actually worked. Fingerprint templates make every person provable.',
    icon: AlertTriangle,
    accent: 'red',
  },
  {
    title: 'Phantom attendance',
    description:
      'Manual entry can be altered after the fact. Our event-id deduplication makes replays idempotent and the audit trail immutable.',
    icon: ShieldCheck,
    accent: 'amber',
  },
  {
    title: 'Unverifiable location',
    description:
      'Most systems record a location they never validate. Ours flags invalid GPS without blocking the punch, so you get evidence without lost shifts.',
    icon: MapPin,
    accent: 'blue',
  },
  {
    title: 'No accountability trail',
    description:
      'Who changed whose role, and when? A four-tier permission model with an immutable audit log means every privilege change is recorded.',
    icon: Lock,
    accent: 'purple',
  },
]

const FAQS = [
  {
    q: 'What happens when GPS fails?',
    a: 'The location is flagged invalid and attendance still records — by design. You get the evidence without blocking the shift.',
  },
  {
    q: 'Can someone check in for a colleague?',
    a: 'No. Fingerprint matching happens on the server. The template is never stored on the terminal, and a staff login can only record attendance for their own linked record.',
  },
  {
    q: 'What if a terminal goes offline?',
    a: 'Events queue locally and replay when connectivity returns. The terminal heartbeat drives the online/offline indicator in real time.',
  },
  {
    q: 'How are absences determined?',
    a: 'After the configured cutoff, expected attendance with no check-in is automatically materialised as absent.',
  },
  {
    q: 'Can a manager change permissions?',
    a: 'Only a superuser can grant or revoke admin or superuser. Every change is atomic, quota-checked and written to the role audit log.',
  },
  {
    q: 'What happens to a deactivated employee or terminal?',
    a: 'They are deactivated, never deleted. History remains intact, and deactivated principals cannot submit new attendance.',
  },
]

function useScrollSpy(ids, offset = 120) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const handler = () => {
      const scroll = window.scrollY + offset
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (scroll >= el.offsetTop && scroll < el.offsetTop + el.offsetHeight) {
          setActive(id)
          return
        }
      }
    }
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [ids, offset])
  return active
}

function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  return (
    <div className={`mx-auto max-w-3xl ${align === 'center' ? 'text-center' : 'text-left'}`}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--aas-accent)]">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--aas-text)] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-[color:var(--aas-text-muted)]">
          {description}
        </p>
      )}
    </div>
  )
}

function LandingFrame({ children, className = '' }) {
  return (
    <div className={`aas-frame aas-frame--fluid ${className}`}>
      <span className="aas-glint aas-glint--tl" aria-hidden="true" />
      <span className="aas-glint aas-glint--tr" aria-hidden="true" />
      <span className="aas-glint aas-glint--br" aria-hidden="true" />
      <span className="aas-glint aas-glint--bl" aria-hidden="true" />
      <div className="aas-frame__inner h-full">
        {children}
        <div className="aas-frame__gloss" aria-hidden="true" />
        <div className="aas-frame__sheen" aria-hidden="true" />
      </div>
    </div>
  )
}

function PlaceholderImage({ slot, alt, className = '' }) {
  const info = resolveLandingImage(slot)
  const [broken, setBroken] = useState(false)

  return (
    <LandingFrame className={className}>
      {!broken ? (
        <img
          src={info.src}
          alt={alt || info.label}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--aas-surface-3)] text-[color:var(--aas-text-subtle)]">
            <Fingerprint size={24} />
          </div>
          <p className="text-xs font-medium text-[color:var(--aas-text-subtle)]">
            {info.label}
          </p>
          <p className="text-[0.65rem] text-[color:var(--aas-text-subtle)]">
            Drop landing-{slot}.png into src/assets/landing/
          </p>
        </div>
      )}
    </LandingFrame>
  )
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { resolvedTheme } = useTheme()
  const artwork = artworkFor(LOGIN_ARTWORK, resolvedTheme)
  const sectionIds = NAV_ITEMS.map((i) => i.href.replace('#', ''))
  const active = useScrollSpy(sectionIds)

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-[color:var(--aas-bg)]">
      {/* ---------- Sticky nav ---------- */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[color:var(--aas-border)] bg-[color:var(--aas-bg)]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="aas-emblem flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
              <Fingerprint size={18} className="aas-chrome-text" />
            </div>
            <span className="text-sm font-semibold uppercase tracking-widest text-[color:var(--aas-text)]">
              AAS
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors ${
                  active === item.href.replace('#', '')
                    ? 'text-[color:var(--aas-accent)]'
                    : 'text-[color:var(--aas-text-muted)] hover:text-[color:var(--aas-text)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="aas-btn inline-flex h-9 items-center gap-2 px-4 py-0 text-sm"
            >
              Login
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="aas-icon-btn md:hidden"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[color:var(--aas-border)] bg-[color:var(--aas-bg)] px-5 py-4 md:hidden">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`block py-2.5 text-sm ${
                  active === item.href.replace('#', '')
                    ? 'text-[color:var(--aas-accent)]'
                    : 'text-[color:var(--aas-text-muted)]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[color:var(--aas-accent)] py-2.5 text-sm font-medium text-white"
            >
              Login
              <ArrowRight size={15} />
            </Link>
          </nav>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative isolate pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[color:var(--aas-bg)]" />
          <div
            className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full opacity-40 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, var(--aas-accent) 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full opacity-30 blur-3xl"
            style={{
              background:
                'radial-gradient(circle, var(--aas-text-muted) 0%, transparent 70%)',
            }}
          />
        </div>

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[color:var(--aas-accent)]">
                Attendance infrastructure
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[color:var(--aas-text)] sm:text-5xl lg:text-6xl">
                Attendance that
                <span className="block text-[color:var(--aas-accent)]">
                  verifies itself.
                </span>
              </h1>
              <p className="mt-6 text-base leading-relaxed text-[color:var(--aas-text-muted)] sm:text-lg">
                Fingerprint terminals, GPS check-in, and an immutable audit trail —
                built for organisations that need proof, not promises.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/login" className="aas-btn inline-flex items-center gap-2 px-6 py-3">
                  Get started
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#how-it-works"
                  className="aas-ghost-btn inline-flex items-center gap-2 px-6 py-3"
                >
                  See how it works
                </a>
              </div>
              <div className="mt-10 flex items-center gap-6 text-xs text-[color:var(--aas-text-subtle)]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[color:var(--aas-success)]" />
                  Four-tier permissions
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[color:var(--aas-success)]" />
                  Immutable audit log
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[color:var(--aas-success)]" />
                  Offline-capable terminals
                </span>
              </div>
            </div>

            <div className="relative">
              <LandingFrame className="mx-auto max-w-lg">
                <img
                  src={artwork.src}
                  alt=""
                  aria-hidden="true"
                  width={artwork.width}
                  height={artwork.height}
                  draggable={false}
                  className="w-full"
                />
              </LandingFrame>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Problem / Need ---------- */}
      <section id="problem" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="The problem"
            title="Attendance systems that trust the wrong thing"
            description="Most systems verify a badge, not a person. The gap between 'someone swiped' and 'someone actually worked' is where fraud, disputes and compliance risk live."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map((item) => (
              <div
                key={item.title}
                className="aas-card-hover group rounded-2xl border border-transparent bg-[color:var(--aas-surface)] p-6 transition-all"
              >
                <div
                  className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${
                    item.accent === 'red'
                      ? 'bg-red-50 text-red-600'
                      : item.accent === 'amber'
                        ? 'bg-amber-50 text-amber-600'
                        : item.accent === 'blue'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-purple-50 text-purple-600'
                  }`}
                >
                  <item.icon size={20} />
                </div>
                <h3 className="text-base font-semibold text-[color:var(--aas-text)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How It Works ---------- */}
      <section id="how-it-works" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="Six steps from enrolment to report"
            description="Easy way to use our system shown here so a client can verify it in seconds."
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_STEPS.map((step, idx) => (
              <div
                key={step.title}
                className="aas-card-hover relative rounded-2xl border border-transparent bg-[color:var(--aas-surface)] p-6 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--aas-accent)] text-sm font-bold text-white">
                    {idx + 1}
                  </div>
                  <step.icon size={20} className="text-[color:var(--aas-accent)]" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[color:var(--aas-text)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- About Us ---------- */}
      <section id="about" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <PlaceholderImage
                slot="about"
                alt="About Advanced Attendance System"
                className="aspect-[4/3] w-full"
              />
            </div>
            <div className="order-1 lg:order-2">
              <SectionHeading
                eyebrow="About us"
                title="Built for organisations that need proof"
                description="The Advanced Attendance System was designed to close the gap between 'we have a record' and 'we have verified evidence'. Every design decision — from four-tier permissions to server-side GPS validation — serves that goal."
                align="left"
              />
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="aas-tile p-4 text-center">
                  <p className="text-2xl font-semibold text-[color:var(--aas-text)]">23+</p>
                  <p className="mt-1 text-xs text-[color:var(--aas-text-muted)]">Capabilities</p>
                </div>
                <div className="aas-tile p-4 text-center">
                  <p className="text-2xl font-semibold text-[color:var(--aas-text)]">4</p>
                  <p className="mt-1 text-xs text-[color:var(--aas-text-muted)]">Role tiers</p>
                </div>
                <div className="aas-tile p-4 text-center">
                  <p className="text-2xl font-semibold text-[color:var(--aas-text)]">0</p>
                  <p className="mt-1 text-xs text-[color:var(--aas-text-muted)]">Hard deletes</p>
                </div>
                <div className="aas-tile p-4 text-center">
                  <p className="text-2xl font-semibold text-[color:var(--aas-text)]">100%</p>
                  <p className="mt-1 text-xs text-[color:var(--aas-text-muted)]">Audit logged</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Accountability (supplementary) ---------- */}
      <section id="accountability" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Built for accountability"
            title="Permission, provenance, and permanence"
            description="Most attendance products stop at 'the user checked in'. AAS stops at 'the user checked in, here, at this time, and every change to that record is recorded'. Three pillars:"
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            <div className="aas-card-hover rounded-2xl border border-transparent bg-[color:var(--aas-surface)] p-7 transition-all">
              <ShieldCheck size={28} className="text-[color:var(--aas-accent)]" />
              <h3 className="mt-4 text-base font-semibold text-[color:var(--aas-text)]">
                Four-tier roles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                Superuser, admin, secretary and staff. Capabilities are defined server-side and extended per-role with RoleCapabilityOverride, so no client-side logic can drift.
              </p>
            </div>
            <div className="aas-card-hover rounded-2xl border border-transparent bg-[color:var(--aas-surface)] p-7 transition-all">
              <FileText size={28} className="text-[color:var(--aas-accent)]" />
              <h3 className="mt-4 text-base font-semibold text-[color:var(--aas-text)]">
                Immutable audit trail
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                Every role change, permission toggle and terminal event is written to the audit log. Only superusers can grant or revoke elevated roles, and every change is quota-checked and atomic.
              </p>
            </div>
            <div className="aas-card-hover rounded-2xl border border-transparent bg-[color:var(--aas-surface)] p-7 transition-all">
              <Lock size={28} className="text-[color:var(--aas-accent)]" />
              <h3 className="mt-4 text-base font-semibold text-[color:var(--aas-text)]">
                Nothing is quietly deletable
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                Staff and terminals are deactivated, never hard-deleted. Deactivated principals cannot submit attendance, but every historical record remains intact and queryable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="FAQ"
            title="Questions that actually matter"
            description="The objections that block adoption, answered from the code, not the brochure."
          />
          <div className="mt-10 divide-y divide-[color:var(--aas-border)]">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-base font-semibold text-[color:var(--aas-text)]">
                  {item.q}
                  <ChevronRight
                    size={18}
                    className="text-[color:var(--aas-text-muted)] transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[color:var(--aas-text-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Contact us"
                title="Talk to the team"
                description="Tell us about your deployment. We respond within one business day."
                align="left"
              />
              <div className="mt-8 space-y-4">
              <p className="flex items-center gap-3 text-sm text-[color:var(--aas-text-muted)]">
                <Mail size={16} className="text-[color:var(--aas-accent)]" />
                georgeassenga15@gmail.com
              </p>
              <p className="flex items-center gap-3 text-sm text-[color:var(--aas-text-muted)]">
                <Phone size={16} className="text-[color:var(--aas-accent)]" />
                0679118981
              </p>
              <p className="flex items-center gap-3 text-sm text-[color:var(--aas-text-muted)]">
                <MapPinned size={16} className="text-[color:var(--aas-accent)]" />
                P.O Box 77, Morogoro
              </p>
              </div>
              <div className="mt-8">
                <PlaceholderImage
                  slot="contact"
                  alt="Office"
                  className="aspect-[16/9] w-full max-w-md"
                />
              </div>
            </div>

            <div className="aas-card p-7 sm:p-9">
              <h3 className="text-lg font-semibold text-[color:var(--aas-text)]">
                Send us a message
              </h3>
              <form className="mt-6 space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="aas-label mb-2 block text-xs font-semibold">
                      Name
                    </label>
                    <input
                      type="text"
                      className="aas-input"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="aas-label mb-2 block text-xs font-semibold">
                      Organisation
                    </label>
                    <input
                      type="text"
                      className="aas-input"
                      placeholder="Company or school"
                    />
                  </div>
                </div>
                <div>
                  <label className="aas-label mb-2 block text-xs font-semibold">
                    Email
                  </label>
                  <input
                    type="email"
                    className="aas-input"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="aas-label mb-2 block text-xs font-semibold">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    className="aas-input resize-none"
                    placeholder="Tell us about your attendance needs…"
                  />
                </div>
                <button type="submit" className="aas-btn w-full justify-center">
                  Send message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="aas-surface relative overflow-hidden rounded-3xl p-10 text-center sm:p-14">
            <div
              className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-40 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, var(--aas-accent) 0%, transparent 70%)',
              }}
            />
            <div className="relative">
              <h2 className="text-3xl font-semibold tracking-tight text-[color:var(--aas-text)] sm:text-4xl">
                Attendance that verifies itself.
              </h2>
              <p className="mt-4 text-base text-[color:var(--aas-text-muted)]">
                Start with a deployment that already understands roles, audit trails and offline terminals.
              </p>
              <div className="mt-8">
                <Link
                  to="/login"
                  className="aas-btn inline-flex items-center gap-2 px-8 py-3"
                >
                  Access the system
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-[color:var(--aas-border)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 sm:px-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <Fingerprint size={16} className="text-[color:var(--aas-text-muted)]" />
            <span className="text-xs text-[color:var(--aas-text-subtle)]">
              Advanced Attendance System
            </span>
          </div>
          <p className="text-xs text-[color:var(--aas-text-subtle)]">
            Built with verified identity, validated location, and immutable audit.
          </p>
        </div>
      </footer>
    </div>
  )
}
