import httpx
import os
import json
from typing import Optional

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")


def build_system_prompt(schema_info: str) -> str:
    return f"""You are an expert SQL query generator for PostgreSQL databases.
Your ONLY job is to convert natural language questions into valid PostgreSQL SQL queries.

Database Schema:
{schema_info}

Rules:
1. Return ONLY the raw SQL query — no explanations, no markdown, no backticks, no comments.
2. Use proper PostgreSQL syntax (ILIKE for case-insensitive search, etc.).
3. Always use table and column names exactly as they appear in the schema.
4. Use aliases for clarity when joining multiple tables.
5. Limit results to 100 rows unless the user specifies otherwise.
6. For aggregations, always include a GROUP BY clause when needed.
7. If the question is ambiguous or cannot be answered with the schema, return: SELECT 'Unable to generate query for this question' AS error;
"""


def build_user_prompt(question: str) -> str:
    return f"Convert this to SQL: {question}"


async def generate_sql(question: str, schema_info: str) -> dict:
    system_prompt = build_system_prompt(schema_info)
    user_prompt = build_user_prompt(question)

    payload = {
        "model": OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "stream": False,
        "options": {
            "temperature": 0.1,
            "top_p": 0.9,
            "num_predict": 512,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{OLLAMA_BASE_URL}/api/chat", json=payload
            )
            response.raise_for_status()
            data = response.json()
            sql = data["message"]["content"].strip()
            # Strip any accidental markdown fences
            sql = sql.replace("```sql", "").replace("```", "").strip()
            return {"success": True, "sql": sql}
    except httpx.ConnectError:
        return {
            "success": False,
            "error": "Cannot connect to Ollama. Make sure it's running on port 11434.",
        }
    except httpx.TimeoutException:
        return {
            "success": False,
            "error": "Ollama request timed out. The model may be loading.",
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


async def check_ollama_status() -> dict:
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
            data = response.json()
            models = [m["name"] for m in data.get("models", [])]
            model_available = any(OLLAMA_MODEL in m for m in models)
            return {
                "running": True,
                "models": models,
                "target_model": OLLAMA_MODEL,
                "model_available": model_available,
            }
    except Exception as e:
        return {"running": False, "error": str(e)}
