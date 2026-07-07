# Text → SQL

Convert natural language questions into PostgreSQL queries using **Ollama + Qwen2.5:1.5b**, with a **FastAPI** backend and a **Vite + React + TypeScript + Tailwind** frontend.

```
┌─────────────────────────────────────────────────────────────┐
│  "Show me top 10 customers by total spend"                  │
│                          ↓                                  │
│  Qwen2.5:1.5b (via Ollama)                                  │
│                          ↓                                  │
│  SELECT c.name, SUM(o.total_amount) AS total_spend          │
│  FROM customers c JOIN orders o ON c.id = o.customer_id     │
│  GROUP BY c.name ORDER BY total_spend DESC LIMIT 10;        │
│                          ↓                                  │
│  ┌──────────────────┬─────────────┐                         │
│  │ name             │ total_spend │                         │
│  ├──────────────────┼─────────────┤                         │
│  │ Alice Johnson    │ 1329.98     │                         │
│  └──────────────────┴─────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
text-to-sql/
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI app
│   │   ├── database.py           # Async PostgreSQL connection
│   │   ├── routes/
│   │   │   ├── query.py          # POST /api/convert, POST /api/execute
│   │   │   └── schema.py         # GET /api/schema
│   │   ├── services/
│   │   │   ├── ollama_service.py # Qwen2.5 prompt + generation
│   │   │   └── db_service.py     # Schema introspection + query execution
│   │   └── models/
│   │       └── schemas.py        # Pydantic request/response models
│   ├── seed.sql                  # Sample database
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.tsx               # Main layout
    │   ├── components/
    │   │   ├── StatusBar.tsx     # Ollama health indicator
    │   │   ├── QueryInput.tsx    # Natural language input
    │   │   ├── SQLOutput.tsx     # SQL display + run button
    │   │   ├── SchemaPanel.tsx   # DB schema sidebar
    │   │   └── HistoryPanel.tsx  # Query history
    │   ├── api/client.ts         # Axios API calls
    │   ├── types/index.ts        # TypeScript interfaces
    │   └── utils/sqlHighlight.ts # SQL syntax highlighter
    ├── tailwind.config.js
    └── vite.config.ts
```

---

## Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **PostgreSQL** running locally
- **Ollama** installed → https://ollama.com

---

## Setup

### 1. Install and start Ollama, pull the model

```bash
# Install Ollama from https://ollama.com
ollama pull qwen2.5:1.5b
ollama serve          # starts on http://localhost:11434
```

### 2. Set up PostgreSQL database

```bash
createdb textosql
psql -U postgres -d textosql -f backend/seed.sql
```

### 3. Configure and start the backend

```bash
cd backend

# Copy and edit environment variables
cp .env.example .env
# Edit .env: set DATABASE_URL with your postgres user/password

# Install dependencies
pip install -r requirements.txt

# Start FastAPI
uvicorn app.main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs: http://localhost:8000/docs

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/convert` | Convert text to SQL (optionally execute) |
| `POST` | `/api/execute` | Execute a raw SQL query (SELECT only) |
| `GET` | `/api/schema` | Get the current database schema |
| `GET` | `/api/ollama/status` | Check Ollama health + model availability |
| `GET` | `/health` | Backend health check |

### Example request

```bash
curl -X POST http://localhost:8000/api/convert \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Show top 5 products by revenue",
    "execute": true
  }'
```

### Example response

```json
{
  "success": true,
  "question": "Show top 5 products by revenue",
  "sql": "SELECT p.name, SUM(oi.quantity * oi.unit_price) AS revenue FROM products p JOIN order_items oi ON p.id = oi.product_id GROUP BY p.name ORDER BY revenue DESC LIMIT 5",
  "result": {
    "columns": ["name", "revenue"],
    "rows": [["Laptop Pro 15", "2599.98"], ["4K Monitor", "599.99"]],
    "row_count": 2
  }
}
```

---

## Features

- **Auto schema introspection** — the model always sees your live table/column structure
- **Syntax highlighted SQL** — color-coded PostgreSQL output
- **SQL formatter** — pretty-print with one click
- **In-app query runner** — execute the generated SQL and see results in a table
- **Query history** — click any past question to reload it
- **Schema explorer** — sidebar showing all tables and their columns/foreign keys
- **Ollama health monitor** — live status bar showing if the model is available

---

## Customization

### Change the model

In `backend/.env`:
```
OLLAMA_MODEL=qwen2.5:7b   # or llama3.2, mistral, etc.
```

### Use a different database

Change `DATABASE_URL` in `backend/.env`:
```
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/mydb
```

### Adjust the prompt

Edit `build_system_prompt()` in `backend/app/services/ollama_service.py` to tune the SQL generation instructions.
