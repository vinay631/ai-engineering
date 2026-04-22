import { Helmet } from 'react-helmet-async'
import { MOCK_MISSED } from '../data/mock'

export function Review() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <Helmet><title>Review — Coach</title></Helmet>
      <div className="mb-8 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        <h1 className="text-2xl font-semibold text-ink tracking-tight">Missed questions</h1>
        <p className="text-sm text-ink-muted mt-1">{MOCK_MISSED.length} questions to review</p>
      </div>

      <div className="space-y-4">
        {MOCK_MISSED.map((q, i) => (
          <div
            key={q.id}
            className="bg-white border border-line rounded-xl p-6 animate-fade-up"
            style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-mono text-ink-faint uppercase tracking-wider">
                {q.domain_tag}
              </span>
            </div>

            <p className="text-sm font-medium text-ink leading-relaxed mb-5">{q.stem}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-wrong-bg border border-wrong-border">
                <span className="w-4 h-4 rounded flex items-center justify-center bg-wrong text-white shrink-0 mt-px">
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-mono text-wrong mb-0.5">Your answer</p>
                  <p className="text-sm text-wrong">{q.options[q.user_answer as keyof typeof q.options]}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-correct-bg border border-correct-border">
                <span className="w-4 h-4 rounded flex items-center justify-center bg-correct text-white shrink-0 mt-px">
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-mono text-correct mb-0.5">Correct answer</p>
                  <p className="text-sm text-correct">{q.options[q.correct_answer as keyof typeof q.options]}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-line">
              <p className="text-xs font-mono text-ink-faint uppercase tracking-wider mb-1.5">Explanation</p>
              <p className="text-sm text-ink-muted leading-relaxed">{q.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
