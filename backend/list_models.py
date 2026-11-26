import os
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq

load_dotenv(Path(__file__).with_name(".env"), override=True)
api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    raise SystemExit("GROQ_API_KEY is not configured in backend/.env")

client = Groq(api_key=api_key)
for m in client.models.list().data:
    print(m.id)
