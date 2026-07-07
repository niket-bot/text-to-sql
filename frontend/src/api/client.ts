import axios from 'axios'
import type {
  TextToSQLRequest,
  TextToSQLResponse,
  ExecuteSQLRequest,
  ExecuteSQLResponse,
  SchemaResponse,
  OllamaStatus,
} from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const convertTextToSQL = async (
  request: TextToSQLRequest
): Promise<TextToSQLResponse> => {
  const { data } = await api.post<TextToSQLResponse>('/convert', request)
  return data
}

export const executeSQL = async (
  request: ExecuteSQLRequest
): Promise<ExecuteSQLResponse> => {
  const { data } = await api.post<ExecuteSQLResponse>('/execute', request)
  return data
}

export const getSchema = async (
  schemaName = 'public'
): Promise<SchemaResponse> => {
  const { data } = await api.get<SchemaResponse>('/schema', {
    params: { schema_name: schemaName },
  })
  return data
}

export const getOllamaStatus = async (): Promise<OllamaStatus> => {
  const { data } = await api.get<OllamaStatus>('/ollama/status')
  return data
}
