import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export function Verify() {
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => navigate('/dashboard'), 2000)
    return () => clearTimeout(t)
  }, [navigate])

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-4">
      <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-ink-muted">Signing you in…</p>
    </div>
  )
}
