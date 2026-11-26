# PharmaAI

PharmaAI is a research-support application for searching PubMed literature and generating AI-assisted research hypotheses. It is not a clinical decision-support tool.

## Requirements

- Python 3.10+
- Node.js 18+
- A Groq API key

## Configure and run

In one terminal:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Add GROQ_API_KEY to .env
uvicorn main:app --reload --port 8000
```

In another terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. Confirm the API is running at `http://localhost:8000/api/health`.

## Environment variables

`backend/.env` is intentionally ignored by Git.

```env
GROQ_API_KEY=your_groq_api_key_here
# Optional
GROQ_MODEL=openai/gpt-oss-20b
```

## Features

- PubMed literature search
- AI summaries of article abstracts
- Research chat
- Therapeutic and pathogen hypothesis-generation tools

All generated output requires independent scientific review and experimental validation.
