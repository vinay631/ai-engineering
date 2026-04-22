import { useEffect, useState } from 'react'

interface DomainStat {
  domain: string
  accuracy: number
  answered: number
}

interface Props {
  data: DomainStat[]
}

export function DomainChart({ data }: Props) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 80)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="space-y-4">
      {data.map(({ domain, accuracy, answered }, i) => {
        const weak = accuracy < 60
        return (
          <div
            key={domain}
            className="animate-fade-up"
            style={{ animationDelay: `${i * 60}ms`, opacity: 0 }}
          >
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm font-medium text-ink">{domain}</span>
              <div className="flex items-baseline gap-3">
                <span className="text-xs text-ink-faint">{answered} answered</span>
                <span
                  className={`text-sm font-mono font-medium ${
                    weak ? 'text-wrong' : 'text-ink-muted'
                  }`}
                >
                  {accuracy}%
                </span>
              </div>
            </div>
            <div className="h-1.5 bg-line rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  weak ? 'bg-wrong' : 'bg-accent'
                }`}
                style={{ width: animated ? `${accuracy}%` : '0%' }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
