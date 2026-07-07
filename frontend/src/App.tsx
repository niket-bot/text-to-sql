import { useState } from 'react'
import { StatusBar } from './components/StatusBar'
import { QueryInput } from './components/QueryInput'
import { SQLOutput } from './components/SQLOutput'
import { SchemaPanel } from './components/SchemaPanel'
import { HistoryPanel } from './components/HistoryPanel'
import { convertTextToSQL } from './api/client'
import type { TextToSQLResponse, SQLResult, QueryHistoryItem } from './types'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<TextToSQLResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [schemaOpen, setSchemaOpen] = useState(false)
  const [history, setHistory] = useState<QueryHistoryItem[]>([])

  const handleSubmit = async (question: string, execute: boolean) => {
    setLoading(true)
    setError(null)
    setResponse(null)
    try {
      const res = await convertTextToSQL({ question, execute, schema_name: 'public' })
      setResponse(res)
      if (res.success && res.sql) {
        setHistory((prev) => [
          ...prev,
          {
            id: `${Date.now()}`,
            question,
            sql: res.sql!,
            timestamp: new Date(),
            success: true,
          },
        ])
      } else {
        setError(res.error ?? 'Unknown error')
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg.includes('Network Error') || msg.includes('ECONNREFUSED')
        ? 'Cannot connect to backend. Make sure FastAPI is running on port 8000.'
        : msg)
    } finally {
      setLoading(false)
    }
  }

  const handleResult = (result: SQLResult | null, err: string | null) => {
    if (!response) return
    setResponse({ ...response, result, execution_error: err })
  }

  const handleHistorySelect = (item: QueryHistoryItem) => {
    setResponse({
      success: true,
      question: item.question,
      sql: item.sql,
      result: null,
      error: null,
      execution_error: null,
    })
    setError(null)
  }

  return (
    <div className="min-h-screen bg-terminal-bg flex flex-col">
      <StatusBar />

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Hero header */}
        <div className="text-center space-y-2 mb-8">
          <h1 className="text-3xl font-bold font-mono">
            <span className="text-terminal-text">Text</span>
            <span className="text-terminal-border mx-3">→</span>
            <span className="text-terminal-blue">SQL</span>
          </h1>
          <p className="text-terminal-muted text-sm font-sans">
            Natural language to PostgreSQL, powered by{' '}
            <span className="text-terminal-purple font-mono">Qwen2.5:1.5b</span>{' '}
            via Ollama
          </p>
        </div>

        {/* Schema button */}
        <div className="flex justify-end">
          <button
            onClick={() => setSchemaOpen(true)}
            className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-lg border border-terminal-border text-terminal-muted hover:border-terminal-blue hover:text-terminal-blue transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 10h18M3 14h18M10 6h4M10 18h4M6 6v12M18 6v12"/>
            </svg>
            View Schema
          </button>
        </div>

        {/* Input */}
        <QueryInput onSubmit={handleSubmit} loading={loading} />

        {/* Error */}
        {error && (
          <div className="animate-fade-in p-4 rounded-xl bg-terminal-red/10 border border-terminal-red/30 text-terminal-red text-sm font-mono">
            <span className="font-semibold">Error: </span>{error}
          </div>
        )}

        {/* SQL Output */}
        {response?.success && response.sql && (
          <SQLOutput
            sql={response.sql}
            question={response.question}
            result={response.result}
            executionError={response.execution_error}
            onResult={handleResult}
          />
        )}

        {/* History */}
        <HistoryPanel
          history={history}
          onSelect={handleHistorySelect}
          onClear={() => setHistory([])}
        />

        {/* Empty state */}
        {!loading && !response && !error && history.length === 0 && (
          <div className="text-center py-16 text-terminal-border">
            <div className="text-5xl mb-4 opacity-30">⌨</div>
            <p className="text-sm font-mono">Type a question about your data above</p>
            <p className="text-xs mt-1 opacity-60">e.g. "Show me all users who signed up this week"</p>
          </div>
        )}
      </div>

      <SchemaPanel open={schemaOpen} onClose={() => setSchemaOpen(false)} />

      {/* Footer */}
      <footer className="border-t border-terminal-border py-3 px-4 text-center">
        <p className="text-xs font-mono text-terminal-border">
          FastAPI · PostgreSQL · Ollama · Qwen2.5:1.5b · React · Tailwind
        </p>
      </footer>
    </div>
  )
}
