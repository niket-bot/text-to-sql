from pydantic import BaseModel
from typing import Optional, List, Any


class TextToSQLRequest(BaseModel):
    question: str
    schema_name: str = "public"
    execute: bool = False  # Whether to also run the query


class SQLResult(BaseModel):
    columns: List[str] = []
    rows: List[List[Any]] = []
    row_count: int = 0


class TextToSQLResponse(BaseModel):
    success: bool
    question: str
    sql: Optional[str] = None
    result: Optional[SQLResult] = None
    error: Optional[str] = None
    execution_error: Optional[str] = None


class ExecuteSQLRequest(BaseModel):
    sql: str
    schema_name: str = "public"


class ExecuteSQLResponse(BaseModel):
    success: bool
    columns: List[str] = []
    rows: List[List[Any]] = []
    row_count: int = 0
    error: Optional[str] = None


class TableInfo(BaseModel):
    name: str
    column_count: int


class SchemaResponse(BaseModel):
    schema_name: str
    tables: List[TableInfo]
    raw_schema: str


class OllamaStatus(BaseModel):
    running: bool
    models: List[str] = []
    target_model: str = ""
    model_available: bool = False
    error: Optional[str] = None
