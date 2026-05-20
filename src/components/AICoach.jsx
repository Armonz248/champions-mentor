import { useState } from 'react'
import { toAIPrompt } from '../teamExport'

export default function AICoach({ team, format }) {
  const [status,   setStatus]   = useState('idle')
  const [response, setResponse] = useState('')
  const [error,    setError]    = useState('')

  const filled = team.filter(Boolean)
  if (filled.length < 2) return null

  async function analyze() {
    setStatus('loading')
    setResponse('')
    setError('')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: toAIPrompt(team, format) }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`)

      setResponse(data.text)
      setStatus('done')
    } catch (e) {
      setError(e.message)
      setStatus('error')
    }
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-semibold text-white">AI Coach</h2>
        {status === 'done' && (
          <button onClick={analyze} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
            Re-analyze
          </button>
        )}
      </div>
      <p className="text-sm text-gray-400 mb-4">
        Get plain-English coaching feedback on your current team.
      </p>

      {status === 'idle' && (
        <button
          onClick={analyze}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-medium transition-colors"
        >
          Analyze with AI
        </button>
      )}

      {status === 'loading' && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-3">
          <span className="animate-spin text-indigo-400">⟳</span>
          <span className="text-sm text-gray-400">Analyzing your team…</span>
        </div>
      )}

      {status === 'done' && response && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <AIResponse text={response} />
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 space-y-2">
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={analyze} className="text-xs text-gray-400 hover:text-white transition-colors">
            Try again
          </button>
        </div>
      )}
    </section>
  )
}

// Renders **bold** inline and treats lines that are purely **...** as section headers
function AIResponse({ text }) {
  const lines = text.split('\n')
  return (
    <div className="text-sm text-gray-300 leading-relaxed space-y-2">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-0.5" />

        const isHeader = /^\*\*[^*]+\*\*$/.test(line.trim())
        if (isHeader) {
          return (
            <p key={i} className="text-white font-semibold mt-4 first:mt-0">
              {line.trim().replace(/\*\*/g, '')}
            </p>
          )
        }

        const parts = line.split(/\*\*(.+?)\*\*/g)
        const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-')
        return (
          <p key={i} className={isBullet ? 'pl-3' : ''}>
            {parts.map((part, j) =>
              j % 2 === 1
                ? <strong key={j} className="text-white font-medium">{part}</strong>
                : part
            )}
          </p>
        )
      })}
    </div>
  )
}
