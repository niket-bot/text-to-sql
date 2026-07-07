export interface TextToSQLRequest {
  question: string
  schema_name?: string
  execute?: boolean
}

export interface SQLResult {
  columns: string[]
  rows: (string | number | boolean | null)[][]
  row_count: number
}

export interface TextToSQLResponse {
  success: boolean
  question: string
  sql: string | null
  result: SQLResult | null
  error: string | null
  execution_error: string | null
}

export interface ExecuteSQLRequest {
  sql: string
  schema_name?: string
}

export interface ExecuteSQLResponse {
  success: boolean
  columns: string[]
  rows: (string | number | boolean | null)[][]
  row_count: number
  error: string | null
}

export interface TableInfo {
  name: string
  column_count: number
}

export interface SchemaResponse {
  schema_name: string
  tables: TableInfo[]
  raw_schema: string
}

export interface OllamaStatus {
  running: boolean
  models: string[]
  target_model: string
  model_available: boolean
  error?: string
}

export interface QueryHistoryItem {
  id: string
  question: string
  sql: string
  timestamp: Date
  success: boolean
}
