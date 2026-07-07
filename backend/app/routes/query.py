from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.schemas import (
    TextToSQLRequest,
    TextToSQLResponse,
    ExecuteSQLRequest,
    ExecuteSQLResponse,
    SQLResult,
    OllamaStatus,
)
from app.services.ollama_service import generate_sql, check_ollama_status
from app.services.db_service import get_schema_info, execute_sql

router = APIRouter()


@router.post("/convert", response_model=TextToSQLResponse)
async def convert_text_to_sql(
    request: TextToSQLRequest, db: AsyncSession = Depends(get_db)
):
    """Convert natural language to SQL using Ollama + Qwen2.5."""
    # Get database schema
    schema_info = await get_schema_info(db, request.schema_name)

    # Generate SQL via Ollama
    ollama_result = await generate_sql(request.question, schema_info)

    if not ollama_result["success"]:
        return TextToSQLResponse(
            success=False,
            question=request.question,
            error=ollama_result["error"],
        )

    sql = ollama_result["sql"]
    response = TextToSQLResponse(success=True, question=request.question, sql=sql)

    # Optionally execute the query
    if request.execute:
        exec_result = await execute_sql(db, sql)
        if exec_result["success"]:
            response.result = SQLResult(
                columns=exec_result["columns"],
                rows=exec_result["rows"],
                row_count=exec_result["row_count"],
            )
        else:
            response.execution_error = exec_result["error"]

    return response


@router.post("/execute", response_model=ExecuteSQLResponse)
async def execute_sql_query(
    request: ExecuteSQLRequest, db: AsyncSession = Depends(get_db)
):
    """Execute a SQL query directly against the database."""
    result = await execute_sql(db, request.sql)
    if result["success"]:
        return ExecuteSQLResponse(
            success=True,
            columns=result["columns"],
            rows=result["rows"],
            row_count=result["row_count"],
        )
    return ExecuteSQLResponse(success=False, error=result["error"])


@router.get("/ollama/status", response_model=OllamaStatus)
async def get_ollama_status():
    """Check if Ollama is running and the model is available."""
    status = await check_ollama_status()
    return OllamaStatus(**status)
