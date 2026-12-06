import { trackSpotlight } from './spotlight.js'

function StatCard({ title, value, description, icon, iconBg, onClick, navigateLabel }) {
  const clickable = !!onClick

  const content = (
    <div
      onMouseMove={trackSpotlight}
      className={`aas-surface aas-card-hover group overflow-hidden p-6 ${clickable ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="aas-card-body flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="aas-label text-[0.68rem] font-semibold">{title}</p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ring-white/10 transition duration-300 ${iconBg}`}
        >
          {icon}
        </div>
      </div>
    </div>
  )

  if (!clickable) return content

  return (
    <div className="group">
      {content}
      {navigateLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onClick()
          }}
          className="aas-ghost-btn mt-3 w-full justify-center text-xs"
        >
          {navigateLabel}
        </button>
      )}
    </div>
  )
}

export default StatCard
