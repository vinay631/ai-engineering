import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { DomainChart } from '../components/DomainChart'
import { DOMAIN_STATS } from '../data/mock'

const WEAK = DOMAIN_STATS.filter((d) => d.accuracy < 60)
const TOTAL_ANSWERED = DOMAIN_STATS.reduce((s, d) => s + d.answered, 0)
const OVERALL = Math.round(
  DOMAIN_STATS.reduce((s, d) => s + d.accuracy * d.answered, 0) / TOTAL_ANSWERED
)

export function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <Helmet><title>Dashboard — Coach</title></Helmet>
      <div className="mb-10 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        <p className="text-xs font-mono text-ink-faint uppercase tracking-wider mb-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-3xl font-semibold text-ink tracking-tight">Good morning.</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Questions answered', value: TOTAL_ANSWERED },
          { label: 'Overall accuracy', value: `${OVERALL}%` },
          { label: 'Domains studied', value: DOMAIN_STATS.length },
        ].map(({ label, value }, i) => (
          <div
            key={label}
            className="bg-white border border-line rounded-xl p-5 animate-fade-up"
            style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: `${i * 60}ms` }}
          >
            <p className="text-2xl font-semibold text-ink font-mono">{value}</p>
            <p className="text-xs text-ink-muted mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Weak areas */}
      {WEAK.length > 0 && (
        <div
          className="mb-8 p-4 border border-wrong-border bg-wrong-bg rounded-xl animate-fade-up"
          style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: '180ms' }}
        >
          <p className="text-xs font-mono font-medium text-wrong uppercase tracking-wider mb-2">
            Needs work
          </p>
          <div className="flex flex-wrap gap-2">
            {WEAK.map((d) => (
              <span
                key={d.domain}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-wrong-border text-sm text-wrong font-medium"
              >
                {d.domain}
                <span className="text-xs font-mono opacity-70">{d.accuracy}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Domain chart */}
      <div
        className="bg-white border border-line rounded-xl p-6 mb-8 animate-fade-up"
        style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: '240ms' }}
      >
        <h2 className="text-sm font-medium text-ink mb-5">Performance by domain</h2>
        <DomainChart data={DOMAIN_STATS} />
      </div>

      {/* CTA */}
      <div
        className="animate-fade-up"
        style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: '300ms' }}
      >
        <button
          onClick={() => navigate('/quiz')}
          className="w-full py-4 bg-accent text-white font-medium rounded-xl hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
        >
          Start a quiz session
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
