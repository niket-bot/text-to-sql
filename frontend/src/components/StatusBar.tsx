import { useEffect, useState } from 'react'
import { getOllamaStatus } from '../api/client'
import type { OllamaStatus } from '../types'

export function StatusBar() {
  const [status, setStatus] = useState<OllamaStatus | null>(null)
  const [checking, setChecking] = useState(true)

  const check = async () => {
    setChecking(true)
    try {
      const s = await getOllamaStatus()
      setStatus(s)
    } catch {
      setStatus({ running: false, models: [], target_model: 'qwen2.5:1.5b', model_available: false })
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [])

  const dot = (active: boolean, pulse = false) => (
    <span
      className={`inline-block w-2 h-2 rounded-full ${
        active ? 'bg-terminal-green' : 'bg-terminal-red'
      } ${pulse && active ? 'animate-pulse-slow' : ''}`}
    />
  )

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-terminal-surface border-b border-terminal-border text-xs font-mono text-terminal-muted">
      <span className="text-terminal-blue font-semibold tracking-wider uppercase">Text→SQL</span>
      <span className="text-terminal-border">|</span>

      {checking ? (
        <span className="text-terminal-muted animate-pulse">Checking services…</span>
      ) : (
        <>
          <span className="flex items-center gap-1.5">
            {dot(!!status?.running, true)}
            <span className={status?.running ? 'text-terminal-green' : 'text-terminal-red'}>
              Ollama {status?.running ? 'running' : 'offline'}
            </span>
          </span>

          <span className="flex items-center gap-1.5">
            {dot(!!status?.model_available)}
            <span className={status?.model_available ? 'text-terminal-text' : 'text-terminal-orange'}>
              {status?.target_model ?? 'qwen2.5:1.5b'}
              {!status?.model_available && status?.running && (
                <span className="text-terminal-orange ml-1">(not pulled)</span>
              )}
            </span>
          </span>
        </>
      )}

      <span className="ml-auto flex items-center gap-1.5 cursor-pointer hover:text-terminal-text" onClick={check}>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </span>
    </div>
  )
}
