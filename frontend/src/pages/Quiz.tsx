import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { ProgressBar } from '../components/ProgressBar'
import { QuestionCard } from '../components/QuestionCard'
import { MOCK_QUESTIONS } from '../data/mock'

export function Quiz() {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [done, setDone] = useState(false)
  const [score, setScore] = useState(0)

  const question = MOCK_QUESTIONS[index]
  const total = MOCK_QUESTIONS.length

  const handleSubmit = () => {
    if (!selected) return
    if (selected === question.correct_answer) setScore((s) => s + 1)
    setSubmitted(true)
  }

  const handleNext = () => {
    if (index + 1 >= total) {
      setDone(true)
    } else {
      setIndex((i) => i + 1)
      setSelected(null)
      setSubmitted(false)
    }
  }

  if (done) {
    const pct = Math.round((score / total) * 100)
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
          <p className="font-mono text-5xl font-medium text-ink mb-2">{pct}%</p>
          <p className="text-ink-muted text-sm mb-1">
            {score} of {total} correct
          </p>
          <p className="text-xs text-ink-faint mb-8">
            {pct >= 80 ? 'Great session.' : pct >= 60 ? 'Keep at it.' : 'Review the weak areas below.'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => { setIndex(0); setSelected(null); setSubmitted(false); setDone(false); setScore(0) }}
              className="flex-1 py-3 border border-line rounded-lg text-sm text-ink hover:bg-canvas transition-colors"
            >
              Try again
            </button>
            <a
              href="/review"
              className="flex-1 py-3 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors text-center"
            >
              Review misses
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Helmet><title>Quiz — Coach</title></Helmet>
      <div className="mb-6">
        <ProgressBar current={index + 1} total={total} />
      </div>

      <div
        key={question.id}
        className="animate-fade-up"
        style={{ opacity: 0, animationFillMode: 'forwards' }}
      >
        <QuestionCard
          question={question}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
        />
      </div>

      <div className="mt-6 flex justify-end">
        {!submitted ? (
          <button
            onClick={handleSubmit}
            disabled={!selected}
            className="px-6 py-2.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Submit
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-2.5 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors"
          >
            {index + 1 >= total ? 'See results' : 'Next question →'}
          </button>
        )}
      </div>
    </div>
  )
}
