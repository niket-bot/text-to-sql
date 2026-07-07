from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from typing import Optional


async def get_schema_info(db: AsyncSession, schema_name: str = "public") -> str:
    """Fetch all table/column info from PostgreSQL and format as a schema string."""
    query = text("""
        SELECT
            t.table_name,
            c.column_name,
            c.data_type,
            c.is_nullable,
            c.column_default,
            CASE WHEN pk.column_name IS NOT NULL THEN 'PRIMARY KEY' ELSE '' END AS key_type
        FROM information_schema.tables t
        JOIN information_schema.columns c
            ON t.table_name = c.table_name AND t.table_schema = c.table_schema
        LEFT JOIN (
            SELECT ku.table_name, ku.column_name
            FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage ku
                ON tc.constraint_name = ku.constraint_name
                AND tc.table_schema = ku.table_schema
            WHERE tc.constraint_type = 'PRIMARY KEY'
              AND tc.table_schema = :schema
        ) pk ON pk.table_name = c.table_name AND pk.column_name = c.column_name
        WHERE t.table_schema = :schema
          AND t.table_type = 'BASE TABLE'
        ORDER BY t.table_name, c.ordinal_position
    """)

    result = await db.execute(query, {"schema": schema_name})
    rows = result.fetchall()

    if not rows:
        return "No tables found in the database."

    # Group by table
    tables: dict = {}
    for row in rows:
        tname = row.table_name
        if tname not in tables:
            tables[tname] = []
        col_info = f"  {row.column_name} {row.data_type.upper()}"
        if row.key_type:
            col_info += f" ({row.key_type})"
        if row.is_nullable == "NO" and not row.key_type:
            col_info += " NOT NULL"
        if row.column_default:
            col_info += f" DEFAULT {row.column_default}"
        tables[tname].append(col_info)

    # Also fetch foreign keys
    fk_query = text("""
        SELECT
            kcu.table_name,
            kcu.column_name,
            ccu.table_name AS foreign_table,
            ccu.column_name AS foreign_column
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
        JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
            AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_schema = :schema
    """)
    fk_result = await db.execute(fk_query, {"schema": schema_name})
    fk_rows = fk_result.fetchall()

    foreign_keys: dict = {}
    for row in fk_rows:
        key = row.table_name
        if key not in foreign_keys:
            foreign_keys[key] = []
        foreign_keys[key].append(
            f"  -- FK: {row.column_name} -> {row.foreign_table}.{row.foreign_column}"
        )

    # Build schema string
    schema_parts = []
    for tname, cols in tables.items():
        parts = [f"Table: {tname}"]
        parts.extend(cols)
        if tname in foreign_keys:
            parts.extend(foreign_keys[tname])
        schema_parts.append("\n".join(parts))

    return "\n\n".join(schema_parts)


async def get_tables_list(db: AsyncSession, schema_name: str = "public") -> list:
    """Return a list of table names with their column details."""
    query = text("""
        SELECT
            t.table_name,
            COUNT(c.column_name) AS column_count
        FROM information_schema.tables t
        JOIN information_schema.columns c
            ON t.table_name = c.table_name AND t.table_schema = c.table_schema
        WHERE t.table_schema = :schema
          AND t.table_type = 'BASE TABLE'
        GROUP BY t.table_name
        ORDER BY t.table_name
    """)
    result = await db.execute(query, {"schema": schema_name})
    rows = result.fetchall()
    return [{"name": row.table_name, "column_count": row.column_count} for row in rows]


async def execute_sql(db: AsyncSession, sql: str) -> dict:
    """Execute a SQL query and return results."""
    try:
        # Basic safety: only allow SELECT statements
        stripped = sql.strip().upper()
        if not stripped.startswith("SELECT"):
            return {
                "success": False,
                "error": "Only SELECT queries are allowed for safety.",
            }

        result = await db.execute(text(sql))
        rows = result.fetchmany(100)  # limit to 100 rows
        columns = list(result.keys()) if result.keys() else []

        return {
            "success": True,
            "columns": columns,
            "rows": [list(row) for row in rows],
            "row_count": len(rows),
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
