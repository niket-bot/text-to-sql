import type { QueryHistoryItem } from '../types'

interface HistoryPanelProps {
  history: QueryHistoryItem[]
  onSelect: (item: QueryHistoryItem) => void
  onClear: () => void
}

export function HistoryPanel({ history, onSelect, onClear }: HistoryPanelProps) {
  if (history.length === 0) return null

  return (
    <div className="bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-terminal-border">
        <span className="text-xs font-mono text-terminal-muted font-semibold tracking-wider uppercase">History</span>
        <button
          onClick={onClear}
          className="text-xs text-terminal-muted hover:text-terminal-red transition-colors font-mono"
        >
          Clear
        </button>
      </div>
      <div className="divide-y divide-terminal-border/50 max-h-48 overflow-y-auto">
        {[...history].reverse().map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="w-full px-4 py-2.5 text-left hover:bg-terminal-bg/40 transition-colors group"
          >
            <div className="flex items-start gap-2">
              <span className={`mt-0.5 text-xs ${item.success ? 'text-terminal-green' : 'text-terminal-red'}`}>
                {item.success ? '✓' : '✗'}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-terminal-text truncate group-hover:text-terminal-blue transition-colors">
                  {item.question}
                </p>
                <p className="text-xs text-terminal-muted font-mono truncate mt-0.5">
                  {item.sql.slice(0, 60)}{item.sql.length > 60 ? '…' : ''}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
