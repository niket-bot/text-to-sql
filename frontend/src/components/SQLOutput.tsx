import { useState } from 'react'
import { highlightSQL, formatSQL } from '../utils/sqlHighlight'
import { executeSQL } from '../api/client'
import type { SQLResult } from '../types'

interface SQLOutputProps {
  sql: string
  question: string
  result: SQLResult | null
  executionError: string | null
  onResult: (result: SQLResult | null, error: string | null) => void
}

export function SQLOutput({ sql, question, result, executionError, onResult }: SQLOutputProps) {
  const [copied, setCopied] = useState(false)
  const [running, setRunning] = useState(false)
  const [formatted, setFormatted] = useState(false)

  const displaySQL = formatted ? formatSQL(sql) : sql

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRun = async () => {
    setRunning(true)
    try {
      const res = await executeSQL({ sql })
      if (res.success) {
        onResult({ columns: res.columns, rows: res.rows, row_count: res.row_count }, null)
      } else {
        onResult(null, res.error)
      }
    } catch (e) {
      onResult(null, String(e))
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="animate-slide-up">
      {/* Question echo */}
      <div className="mb-3 flex items-start gap-2 text-sm text-terminal-muted font-mono">
        <span className="text-terminal-purple mt-0.5">?</span>
        <span>{question}</span>
      </div>

      {/* SQL Block */}
      <div className="bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-terminal-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-terminal-orange font-semibold tracking-widest uppercase">SQL</span>
            <span className="text-terminal-border text-xs">PostgreSQL</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFormatted(!formatted)}
              className={`text-xs font-mono px-2.5 py-1 rounded-md border transition-colors ${
                formatted
                  ? 'border-terminal-purple text-terminal-purple bg-terminal-purple/10'
                  : 'border-terminal-border text-terminal-muted hover:border-terminal-muted'
              }`}
            >
              Format
            </button>
            <button
              onClick={handleCopy}
              className="text-xs font-mono px-2.5 py-1 rounded-md border border-terminal-border text-terminal-muted hover:border-terminal-text hover:text-terminal-text transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            <button
              onClick={handleRun}
              disabled={running}
              className="flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-md bg-terminal-green/10 border border-terminal-green/40 text-terminal-green hover:bg-terminal-green/20 disabled:opacity-50 transition-colors"
            >
              {running ? (
                <>
                  <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Running…
                </>
              ) : (
                <>▶ Run</>
              )}
            </button>
          </div>
        </div>

        {/* Code */}
        <div className="p-4 overflow-x-auto">
          <pre className="text-sm font-mono leading-relaxed">
            <code
              dangerouslySetInnerHTML={{ __html: highlightSQL(displaySQL) }}
            />
          </pre>
        </div>
      </div>

      {/* Execution error */}
      {executionError && (
        <div className="mt-3 p-3 rounded-lg bg-terminal-red/10 border border-terminal-red/30 text-terminal-red text-xs font-mono">
          <span className="font-semibold">Execution error: </span>{executionError}
        </div>
      )}

      {/* Result table */}
      {result && result.columns.length > 0 && (
        <ResultTable result={result} />
      )}
    </div>
  )
}

function ResultTable({ result }: { result: SQLResult }) {
  return (
    <div className="mt-3 animate-fade-in">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-mono text-terminal-muted">
          {result.row_count} row{result.row_count !== 1 ? 's' : ''} returned
        </span>
      </div>
      <div className="border border-terminal-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto max-h-80">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="bg-terminal-bg/60 border-b border-terminal-border">
                {result.columns.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left text-terminal-orange font-semibold tracking-wide whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, i) => (
                <tr
                  key={i}
                  className={`border-b border-terminal-border/50 hover:bg-terminal-surface/60 transition-colors ${
                    i % 2 === 0 ? '' : 'bg-terminal-bg/20'
                  }`}
                >
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-1.5 text-terminal-text whitespace-nowrap">
                      {cell === null ? (
                        <span className="text-terminal-muted italic">NULL</span>
                      ) : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
