from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import query, schema

app = FastAPI(
    title="Text-to-SQL API",
    description="Convert natural language to SQL using Ollama + Qwen2.5",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(query.router, prefix="/api", tags=["query"])
app.include_router(schema.router, prefix="/api", tags=["schema"])


@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "Text-to-SQL service is running"}
