const KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL',
  'ON', 'AND', 'OR', 'NOT', 'IN', 'LIKE', 'ILIKE', 'IS', 'NULL', 'AS',
  'ORDER', 'BY', 'GROUP', 'HAVING', 'LIMIT', 'OFFSET', 'DISTINCT', 'INSERT',
  'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP',
  'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES',
  'BETWEEN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'EXISTS', 'UNION',
  'ALL', 'ASC', 'DESC', 'WITH', 'RETURNING', 'WITH',
]

const FUNCTIONS = [
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'NULLIF', 'CAST',
  'NOW', 'CURRENT_DATE', 'CURRENT_TIMESTAMP', 'DATE_TRUNC', 'EXTRACT',
  'TO_CHAR', 'TO_DATE', 'LOWER', 'UPPER', 'TRIM', 'LENGTH', 'SUBSTRING',
  'CONCAT', 'REPLACE', 'ROUND', 'FLOOR', 'CEIL', 'ABS', 'RANDOM',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'OVER', 'PARTITION',
]

export function highlightSQL(sql: string): string {
  // Escape HTML first
  let result = sql
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  // Highlight strings (single quotes)
  result = result.replace(/'([^']*)'/g, '<span class="sql-string">\'$1\'</span>')

  // Highlight numbers
  result = result.replace(/\b(\d+\.?\d*)\b/g, '<span class="sql-number">$1</span>')

  // Highlight functions
  const funcPattern = new RegExp(`\\b(${FUNCTIONS.join('|')})\\b`, 'gi')
  result = result.replace(funcPattern, '<span class="sql-function">$1</span>')

  // Highlight keywords
  const kwPattern = new RegExp(`\\b(${KEYWORDS.join('|')})\\b`, 'gi')
  result = result.replace(kwPattern, (match) => (
    `<span class="sql-keyword">${match.toUpperCase()}</span>`
  ))

  // Highlight operators
  result = result.replace(/([=<>!]+)/g, '<span class="sql-operator">$1</span>')

  return result
}

export function formatSQL(sql: string): string {
  const BREAK_BEFORE = [
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN',
    'INNER JOIN', 'OUTER JOIN', 'GROUP BY', 'ORDER BY', 'HAVING',
    'LIMIT', 'OFFSET', 'UNION', 'ON',
  ]
  let formatted = sql.trim()
  for (const kw of BREAK_BEFORE) {
    const re = new RegExp(`\\s+${kw}\\s+`, 'gi')
    formatted = formatted.replace(re, `\n${kw} `)
  }
  // Indent continuation lines
  const lines = formatted.split('\n')
  return lines
    .map((line, i) => {
      if (i === 0) return line
      const upper = line.trimStart().toUpperCase()
      const isKeyword = BREAK_BEFORE.some((kw) => upper.startsWith(kw))
      return isKeyword ? line : `  ${line}`
    })
    .join('\n')
}
