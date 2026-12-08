import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent / "ai-service"))
from app import app  # Vercel Python Serverless Function entrypoint
