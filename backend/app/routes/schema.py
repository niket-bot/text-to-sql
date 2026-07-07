from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.schemas import SchemaResponse, TableInfo
from app.services.db_service import get_schema_info, get_tables_list

router = APIRouter()


@router.get("/schema", response_model=SchemaResponse)
async def get_database_schema(
    schema_name: str = "public", db: AsyncSession = Depends(get_db)
):
    """Retrieve the current database schema."""
    tables = await get_tables_list(db, schema_name)
    raw_schema = await get_schema_info(db, schema_name)
    return SchemaResponse(
        schema_name=schema_name,
        tables=[TableInfo(**t) for t in tables],
        raw_schema=raw_schema,
    )
