import { MOCK_DOCUMENTS } from '../data/mock'

const STATUS_STYLE: Record<string, string> = {
  active: 'bg-correct-bg text-correct border-correct-border',
  archived: 'bg-canvas text-ink-faint border-line',
  processing: 'bg-accent-bg text-accent border-accent',
}

export function Corpus() {
  const total = MOCK_DOCUMENTS.reduce((s, d) => s + d.chunks, 0)

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8 animate-fade-up" style={{ opacity: 0, animationFillMode: 'forwards' }}>
        <h1 className="text-2xl font-semibold text-ink tracking-tight">Corpus</h1>
        <p className="text-sm text-ink-muted mt-1">
          {MOCK_DOCUMENTS.length} documents · {total} chunks indexed
        </p>
      </div>

      <div
        className="bg-white border border-line rounded-xl overflow-hidden animate-fade-up"
        style={{ opacity: 0, animationFillMode: 'forwards', animationDelay: '80ms' }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="text-left px-5 py-3 text-xs font-mono text-ink-muted uppercase tracking-wider font-medium">
                File
              </th>
              <th className="text-left px-5 py-3 text-xs font-mono text-ink-muted uppercase tracking-wider font-medium">
                Domains
              </th>
              <th className="text-left px-5 py-3 text-xs font-mono text-ink-muted uppercase tracking-wider font-medium">
                Chunks
              </th>
              <th className="text-left px-5 py-3 text-xs font-mono text-ink-muted uppercase tracking-wider font-medium">
                Status
              </th>
              <th className="text-left px-5 py-3 text-xs font-mono text-ink-muted uppercase tracking-wider font-medium">
                Added
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {MOCK_DOCUMENTS.map((doc) => (
              <tr key={doc.id} className="hover:bg-canvas transition-colors">
                <td className="px-5 py-4">
                  <p className="font-medium text-ink">{doc.title}</p>
                  <p className="text-xs text-ink-faint font-mono mt-0.5">{doc.filename}</p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {doc.domain_tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-xs bg-accent-bg text-accent font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="font-mono text-ink-muted">{doc.chunks || '—'}</span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-md text-xs font-medium border capitalize ${STATUS_STYLE[doc.status]}`}
                  >
                    {doc.status}
                  </span>
                </td>
                <td className="px-5 py-4 font-mono text-xs text-ink-muted">
                  {doc.created_at}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
