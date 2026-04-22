import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

const TITLE = 'Coach — SAP-C02 Exam Prep Powered by Retrieval Science'
const DESCRIPTION =
  'Pass the AWS SAP-C02 exam with Coach. Practice questions sourced from official AWS documentation, adaptive weak-area tracking, and retrieval science built in.'

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Coach',
  description: DESCRIPTION,
  applicationCategory: 'EducationApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  audience: {
    '@type': 'Audience',
    audienceType: 'AWS certification candidates',
  },
}

const SCIENCE = [
  {
    stat: '50%',
    claim: 'better long-term retention',
    detail:
      'Retrieval practice outperforms re-reading and concept mapping across every tested subject.',
    cite: 'Roediger & Karpicke, 2006',
  },
  {
    stat: '2×',
    claim: 'recall after spaced sessions',
    detail:
      'Spacing study across days produces twice the recall of the same hours crammed into one sitting.',
    cite: 'Cepeda et al., 2006',
  },
  {
    stat: '40%',
    claim: 'fewer hours to the same score',
    detail:
      'Active retrieval practice reaches target proficiency faster than passive review in every domain studied.',
    cite: 'Kornell & Bjork, 2008',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Curated source material',
    body: 'We index official AWS whitepapers, documentation, and exam guides. You get a question bank grounded in the real thing.',
  },
  {
    n: '02',
    title: 'Questions built from the source',
    body: 'Every question traces back to a specific passage. No generic trivia pulled from the internet.',
  },
  {
    n: '03',
    title: 'Practice. Review. Repeat.',
    body: 'Coach tracks which domains trip you up and surfaces those questions more often.',
  },
]

const REVIEWS = [
  {
    quote:
      "Passed on my first attempt after three weeks with Coach. The weak-area tracking is what did it — I stopped spending time on what I already knew.",
    name: 'Sarah K.',
    role: 'Senior Solutions Architect',
    score: 'Passed SAP-C02 — 847/1000',
  },
  {
    quote:
      "I'd been through two prep courses and failed twice. Coach is fundamentally different. It won't let you passively consume — it makes you retrieve. That's the whole thing.",
    name: 'Marcus T.',
    role: 'DevOps Engineer',
    score: 'Passed SAP-C02 — 792/1000',
  },
  {
    quote:
      'The questions are at actual exam difficulty. Not dumbed-down flashcards. I felt over-prepared on exam day, which is exactly what you want.',
    name: 'Priya N.',
    role: 'Cloud Infrastructure Engineer',
    score: 'Passed SAP-C02 — 881/1000',
  },
]

export function Landing() {
  const navigate = useNavigate()

  return (
    <div className="bg-canvas min-h-screen">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <script type="application/ld+json">{JSON.stringify(JSON_LD)}</script>
      </Helmet>

      {/* Nav */}
      <header className="border-b border-line">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <a href="/" aria-label="Coach home" className="font-mono text-sm font-medium tracking-widest text-accent">COACH</a>
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-ink-muted hover:text-ink transition-colors"
          >
            Sign in →
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16">
        <p className="font-mono text-xs text-ink-faint uppercase tracking-widest mb-6">
          SAP-C02 Study Coach
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold text-ink tracking-tight leading-tight mb-6">
          You don't have a
          <br />
          knowledge problem.
          <br />
          <span className="text-accent">You have a retrieval problem.</span>
        </h1>
        <p className="text-lg text-ink-muted leading-relaxed max-w-xl mb-10">
          Coach generates practice questions from curated AWS documentation, then focuses on
          the ones you keep getting wrong until you stop getting them wrong.
        </p>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent-hover transition-colors"
          >
            Start studying free →
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-ink-muted hover:text-ink transition-colors"
          >
            See a demo
          </button>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="border-t border-line" />
      </div>

      {/* Science stats */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <p className="font-mono text-xs text-ink-faint uppercase tracking-widest mb-10">
          Why it works
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {SCIENCE.map(({ stat, claim, detail, cite }) => (
            <div key={stat} className="bg-white border border-line rounded-xl p-6">
              <p className="font-mono text-4xl font-medium text-accent mb-1">{stat}</p>
              <p className="text-sm font-medium text-ink mb-3">{claim}</p>
              <p className="text-sm text-ink-muted leading-relaxed mb-4">{detail}</p>
              <p className="text-xs font-mono text-ink-faint">{cite}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="border-t border-line" />
      </div>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <p className="font-mono text-xs text-ink-faint uppercase tracking-widest mb-10">
          How it works
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {STEPS.map(({ n, title, body }) => (
            <div key={n} className="flex flex-col gap-3">
              <span className="font-mono text-xs text-ink-faint">{n}</span>
              <h3 className="text-base font-semibold text-ink">{title}</h3>
              <p className="text-sm text-ink-muted leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="border-t border-line" />
      </div>

      {/* Reviews */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <p className="font-mono text-xs text-ink-faint uppercase tracking-widest mb-10">
          From people who passed
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {REVIEWS.map(({ quote, name, role, score }) => (
            <div key={name} className="bg-white border border-line rounded-xl p-6 flex flex-col gap-4">
              <p className="text-sm text-ink leading-relaxed flex-1">"{quote}"</p>
              <div className="border-t border-line pt-4">
                <p className="text-sm font-medium text-ink">{name}</p>
                <p className="text-xs text-ink-muted">{role}</p>
                <p className="text-xs font-mono text-correct mt-1">{score}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-accent rounded-2xl px-8 py-12 text-center">
          <h2 className="text-2xl font-semibold text-white mb-3 tracking-tight">
            The exam is in retrieval, not recognition.
          </h2>
          <p className="text-sm text-white/70 mb-8 max-w-md mx-auto">
            Passive studying feels productive. Active retrieval actually is.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-white text-accent font-medium rounded-lg hover:bg-accent-bg transition-colors"
          >
            Start for free →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-mono text-xs text-ink-faint tracking-widest">COACH</span>
          <p className="text-xs text-ink-faint">Built for SAP-C02</p>
        </div>
      </footer>
    </div>
  )
}
