import { useState, useRef, useEffect } from 'react'

interface QueryInputProps {
  onSubmit: (question: string, execute: boolean) => void
  loading: boolean
}

const EXAMPLES = [
  'Show me all customers who signed up in the last 30 days',
  'What are the top 10 products by total sales revenue?',
  'List all orders with their status and customer names',
  'Count the number of users grouped by country',
  'Find all invoices where amount is greater than 1000',
]

export function QueryInput({ onSubmit, loading }: QueryInputProps) {
  const [question, setQuestion] = useState('')
  const [executeAfter, setExecuteAfter] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`
    }
  }, [question])

  const handleSubmit = () => {
    const trimmed = question.trim()
    if (!trimmed || loading) return
    onSubmit(trimmed, executeAfter)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-terminal-border bg-terminal-bg/40">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <div className="w-3 h-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="text-xs font-mono text-terminal-muted ml-2">natural_language_input</span>
      </div>

      {/* Textarea */}
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          <span className="text-terminal-green font-mono text-sm mt-0.5 select-none">❯</span>
          <textarea
            ref={textareaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your data…"
            className="flex-1 bg-transparent text-terminal-text font-sans text-sm resize-none outline-none placeholder:text-terminal-border leading-relaxed min-h-[40px]"
            rows={1}
            disabled={loading}
          />
        </div>
      </div>

      {/* Examples */}
      <div className="px-4 pb-3 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setQuestion(ex)}
            className="text-xs px-2.5 py-1 rounded-full border border-terminal-border text-terminal-muted hover:border-terminal-blue hover:text-terminal-blue transition-colors font-mono truncate max-w-[220px]"
            title={ex}
          >
            {ex.length > 34 ? ex.slice(0, 34) + '…' : ex}
          </button>
        ))}
      </div>

      {/* Footer controls */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-terminal-border bg-terminal-bg/20">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <div
            onClick={() => setExecuteAfter(!executeAfter)}
            className={`relative w-9 h-5 rounded-full transition-colors ${
              executeAfter ? 'bg-terminal-green' : 'bg-terminal-border'
            }`}
          >
            <div
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                executeAfter ? 'translate-x-4' : 'translate-x-0.5'
              }`}
            />
          </div>
          <span className="text-xs text-terminal-muted font-mono">
            Run query after generation
          </span>
        </label>

        <div className="flex items-center gap-3">
          <span className="text-xs text-terminal-border font-mono hidden sm:block">⌘↵ to submit</span>
          <button
            onClick={handleSubmit}
            disabled={!question.trim() || loading}
            className="flex items-center gap-2 px-4 py-1.5 bg-terminal-blue text-terminal-bg rounded-lg text-sm font-semibold font-mono disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-400 transition-colors"
          >
            {loading ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Generating…
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate SQL
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
