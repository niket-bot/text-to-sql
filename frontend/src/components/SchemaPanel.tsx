import { useEffect, useState } from 'react'
import { getSchema } from '../api/client'
import type { SchemaResponse } from '../types'

interface SchemaPanelProps {
  open: boolean
  onClose: () => void
}

export function SchemaPanel({ open, onClose }: SchemaPanelProps) {
  const [schema, setSchema] = useState<SchemaResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const s = await getSchema()
      setSchema(s)
      // Auto-expand first 3 tables
      setExpanded(new Set(s.tables.slice(0, 3).map((t) => t.name)))
    } catch {
      setError('Failed to load schema. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open && !schema) load()
  }, [open])

  const toggle = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="relative ml-auto w-80 h-full bg-terminal-surface border-l border-terminal-border flex flex-col animate-slide-up" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-terminal-border">
          <div>
            <h2 className="text-sm font-semibold text-terminal-text font-mono">Database Schema</h2>
            {schema && (
              <p className="text-xs text-terminal-muted mt-0.5">{schema.tables.length} tables in <span className="text-terminal-blue">{schema.schema_name}</span></p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="text-terminal-muted hover:text-terminal-text transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
            </button>
            <button onClick={onClose} className="text-terminal-muted hover:text-terminal-text transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {loading && (
            <div className="flex items-center justify-center py-12 text-terminal-muted text-sm font-mono">
              <svg className="w-4 h-4 animate-spin mr-2" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Loading schema…
            </div>
          )}
          {error && (
            <div className="p-3 rounded-lg bg-terminal-red/10 border border-terminal-red/30 text-terminal-red text-xs font-mono">
              {error}
            </div>
          )}
          {schema?.raw_schema && !loading && (
            <div className="space-y-1">
              {schema.raw_schema.split('\n\n').map((tableBlock) => {
                const lines = tableBlock.split('\n')
                const header = lines[0]
                const tableName = header.replace('Table: ', '').trim()
                const cols = lines.slice(1)
                const isExpanded = expanded.has(tableName)

                return (
                  <div key={tableName} className="rounded-lg border border-terminal-border overflow-hidden">
                    <button
                      onClick={() => toggle(tableName)}
                      className="w-full flex items-center justify-between px-3 py-2 bg-terminal-bg/40 hover:bg-terminal-bg/60 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-terminal-blue flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M3 10h18M3 14h18M10 6h4M10 18h4M6 6v12M18 6v12"/>
                        </svg>
                        <span className="text-xs font-mono font-semibold text-terminal-text">{tableName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-terminal-muted font-mono">{cols.filter(c => !c.startsWith('  --')).length}</span>
                        <svg
                          className={`w-3 h-3 text-terminal-muted transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                        </svg>
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="px-3 py-2 space-y-0.5">
                        {cols.map((col, i) => {
                          const isFK = col.trim().startsWith('--')
                          const parts = col.trim().replace('-- FK: ', '').split(' ')
                          const colName = parts[0]
                          const rest = parts.slice(1).join(' ')
                          return (
                            <div key={i} className={`flex items-start gap-2 py-0.5 ${isFK ? 'text-terminal-muted text-xs' : ''}`}>
                              {isFK ? (
                                <span className="font-mono text-xs text-terminal-border italic">{col.trim().replace('-- FK: ', '↳ ')}</span>
                              ) : (
                                <>
                                  <span className="font-mono text-xs text-terminal-text min-w-0 flex-shrink-0">{colName}</span>
                                  <span className="font-mono text-xs text-terminal-muted truncate">{rest}</span>
                                </>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
