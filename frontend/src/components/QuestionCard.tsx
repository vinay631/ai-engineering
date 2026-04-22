interface Question {
  id: number
  stem: string
  options: Record<string, string>
  correct_answer: string
  explanation: string
  domain_tag: string
}

interface Props {
  question: Question
  selected: string | null
  submitted: boolean
  onSelect: (key: string) => void
}

export function QuestionCard({ question, selected, submitted, onSelect }: Props) {
  const optionStyle = (key: string) => {
    const base =
      'w-full text-left px-4 py-3.5 rounded-lg border transition-all duration-150 flex items-start gap-3 cursor-pointer disabled:cursor-default'

    if (!submitted) {
      if (selected === key)
        return `${base} border-accent bg-accent-bg text-ink ring-1 ring-accent`
      return `${base} border-line bg-white hover:border-ink-faint hover:bg-canvas`
    }

    if (key === question.correct_answer)
      return `${base} border-correct-border bg-correct-bg text-correct`
    if (key === selected)
      return `${base} border-wrong-border bg-wrong-bg text-wrong`
    return `${base} border-line bg-canvas text-ink-faint`
  }

  const letterStyle = (key: string) => {
    const base = 'w-5 h-5 rounded flex items-center justify-center text-xs font-mono font-medium shrink-0 mt-px'

    if (!submitted) {
      return selected === key
        ? `${base} bg-accent text-white`
        : `${base} bg-line text-ink-muted`
    }

    if (key === question.correct_answer) return `${base} bg-correct text-white`
    if (key === selected) return `${base} bg-wrong text-white`
    return `${base} bg-line text-ink-faint`
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-mono text-ink-faint uppercase tracking-wider">
          {question.domain_tag}
        </span>
      </div>

      <p className="text-lg font-medium text-ink leading-relaxed mb-6">
        {question.stem}
      </p>

      <div className="space-y-2.5">
        {Object.entries(question.options).map(([key, text]) => (
          <button
            key={key}
            onClick={() => !submitted && onSelect(key)}
            disabled={submitted}
            className={optionStyle(key)}
          >
            <span className={letterStyle(key)}>{key}</span>
            <span className="text-sm leading-relaxed">{text}</span>
          </button>
        ))}
      </div>

      {submitted && (
        <div className="mt-5 p-4 bg-canvas border border-line rounded-lg animate-fade-in">
          <p className="text-xs font-mono font-medium text-ink-muted uppercase tracking-wider mb-2">
            Explanation
          </p>
          <p className="text-sm text-ink-muted leading-relaxed">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}
