from typing import Any, Dict, List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ml_engine import recommend_schools, generate_chat_response

app = FastAPI(title="EduCompass Python ML Recommender", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class RecommendRequest(BaseModel):
    preferences: Dict[str, Any] = {}
    schools: List[Dict[str, Any]] = []


class ChatRequest(BaseModel):
    message: str
    preferences: Optional[Dict[str, Any]] = None
    schools: List[Dict[str, Any]] = []


@app.get("/health")
def health():
    return {"status": "ok", "engine": "python-sklearn-tfidf-v1"}


@app.post("/recommend")
def recommend(req: RecommendRequest):
    recs = recommend_schools(req.schools, req.preferences)
    return {"engine": "python-sklearn-tfidf-v1", "recommendations": recs}


@app.post("/chat")
def chat(req: ChatRequest):
    return generate_chat_response(req.message, req.schools, req.preferences)
