"""
EduCompass Python + Machine Learning Recommendation Engine
Uses scikit-learn TfidfVectorizer + cosine_similarity + MinMaxScaler multi-factor
preference scoring with NLP query entity extraction.
"""

from __future__ import annotations
import re
from typing import Any, Dict, List, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

FACILITY_SYNONYMS: Dict[str, List[str]] = {
    "sports": ["sports", "pool", "swimming", "cricket", "turf", "squash", "olympic", "ground"],
    "tech": ["ai", "robot", "smart", "data science", "cloud", "iot", "lab", "incubation", "tbi", "riidl", "coding"],
    "arts": ["art", "auditorium", "theatre", "media", "studio", "fest", "kshitij", "umang", "cultural"],
    "placement": ["placement", "bloomberg", "startup", "incubat", "internship"],
    "campus": ["acre", "green", "botanical", "lake", "hostel"],
}


def build_school_corpus(schools: List[Dict[str, Any]]) -> List[str]:
    docs: List[str] = []
    for s in schools:
        parts = [
            s.get("name", ""),
            s.get("tagline", ""),
            s.get("locality", ""),
            s.get("city", ""),
            s.get("type", ""),
            " ".join(s.get("boards", [])),
            " ".join(s.get("facilities", [])),
            " ".join(s.get("highlights", [])),
        ]
        docs.append(" ".join(parts).lower())
    return docs


def extract_query_preferences(message: str, schools: List[Dict[str, Any]]) -> Dict[str, Any]:
    lower = (message or "").lower()
    cities = sorted({s.get("city", "") for s in schools if s.get("city")})
    boards = ["Science", "Commerce", "Arts", "Engineering", "Management", "Autonomous", "FYJC", "Deemed University"]

    matched_cities = [c for c in cities if c.lower() in lower]
    matched_boards = [b for b in boards if b.lower() in lower]

    school_type: Optional[str] = None
    if re.search(r"\b(engineering|b\.?tech|cet|jee)\b", lower):
        school_type = "Engineering & Tech"
    elif re.search(r"\b(deemed|university|iit)\b", lower):
        school_type = "Deemed University"
    elif re.search(r"\b(junior|degree|fyjc|bcom|bsc|ba)\b", lower):
        school_type = "Junior & Degree"

    max_budget: Optional[float] = None
    lakh_match = re.search(
        r"(?:under|below|upto|up to|max|within|budget)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)?",
        lower,
    )
    if lakh_match:
        val = float(lakh_match.group(1))
        max_budget = val / 100000.0 if val > 25 else val
    elif re.search(r"\b(cheap|affordable|budget|low fee)\b", lower):
        max_budget = 2.0

    priorities = [
        key for key, keywords in FACILITY_SYNONYMS.items() if any(kw in lower for kw in keywords)
    ]

    return {
        "matchedCities": matched_cities,
        "matchedBoards": matched_boards,
        "schoolType": school_type,
        "maxBudget": max_budget,
        "priorities": priorities,
    }


def recommend_schools(schools: List[Dict[str, Any]], preferences: Dict[str, Any]) -> List[Dict[str, Any]]:
    if not schools:
        return []

    query_text = preferences.get("queryText", "")
    city = preferences.get("city", "")
    board = preferences.get("board", "")
    school_type = preferences.get("schoolType", "")
    max_fee = float(preferences.get("maxFeeLakhs", 99) or 99)
    priorities: List[str] = preferences.get("priorities") or []
    top_k = int(preferences.get("topK", 5) or 5)

    corpus = build_school_corpus(schools)
    query_doc = " ".join([query_text, city, board, school_type, " ".join(priorities)]).strip().lower()

    if query_doc:
        vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
        tfidf_matrix = vectorizer.fit_transform(corpus + [query_doc])
        sims = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1]).flatten()
    else:
        sims = np.full(len(schools), 0.35)

    scored: List[Dict[str, Any]] = []
    for idx, school in enumerate(schools):
        score = 0.0

        # 1. Budget Fit (25 pts)
        fee = float((school.get("fees") or {}).get("annualTuitionLakhs", 2.0))
        if max_fee >= 99:
            budget_fit = 100
            score += 22.0
        elif fee <= max_fee:
            budget_fit = 100
            score += 25.0
        else:
            over_ratio = (fee - max_fee) / max(max_fee, 0.5)
            budget_fit = max(0, round(100 - over_ratio * 75))
            score += max(0.0, 25.0 - over_ratio * 22.0)

        # 2. Curriculum & Type Fit (25 pts)
        curr_pts = 0.0
        school_boards = [b.lower() for b in school.get("boards", [])]
        if not board or board == "Any" or board.lower() in school_boards:
            curr_pts += 13.0
        if not school_type or school_type == "All" or school_type.lower() in school.get("type", "").lower():
            curr_pts += 12.0
        curriculum_fit = round((curr_pts / 25.0) * 100)
        score += curr_pts

        # 3. Location Fit (15 pts)
        if not city or city in ("Anywhere", "All") or school.get("city", "").lower() == city.lower():
            location_fit = 100
            score += 15.0
        else:
            location_fit = 20
            score += 3.0

        # 4. Facilities & TF-IDF Cosine Similarity (20 pts)
        fac_str = " ".join(school.get("facilities", [])).lower()
        tfidf_sim = float(sims[idx])
        if priorities:
            hits = sum(
                1
                for p in priorities
                if any(kw in fac_str for kw in FACILITY_SYNONYMS.get(p.lower(), [p.lower()]))
            )
            ratio = hits / len(priorities)
            fac_score = 0.7 * ratio + 0.3 * min(1.0, tfidf_sim * 2.2)
        else:
            fac_score = min(1.0, 0.45 + tfidf_sim * 1.4)
        facility_fit = round(fac_score * 100)
        score += fac_score * 20.0

        # 5. Parent Rating Quality Signal (15 pts)
        overall_rating = float((school.get("rating") or {}).get("overall", 4.0))
        quality_norm = min(1.0, max(0.0, (overall_rating - 3.5) / 1.5))
        quality_signal = round(quality_norm * 100)
        score += quality_norm * 15.0

        match_percent = min(99, max(42, round(score)))
        scored.append(
            {
                "school": school,
                "matchPercent": match_percent,
                "tfidfSimilarity": round(tfidf_sim, 3),
                "breakdown": {
                    "budgetFit": budget_fit,
                    "curriculumFit": curriculum_fit,
                    "locationFit": location_fit,
                    "facilityFit": facility_fit,
                    "qualitySignal": quality_signal,
                },
            }
        )

    scored.sort(
        key=lambda x: (x["matchPercent"], float((x["school"].get("rating") or {}).get("overall", 0))),
        reverse=True,
    )
    return scored[:top_k]


def generate_chat_response(
    message: str, schools: List[Dict[str, Any]], current_prefs: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    current_prefs = current_prefs or {}
    extracted = extract_query_preferences(message, schools)
    merged = {
        "queryText": message,
        "city": (extracted["matchedCities"][0] if extracted["matchedCities"] else current_prefs.get("city", "")),
        "board": (extracted["matchedBoards"][0] if extracted["matchedBoards"] else current_prefs.get("board", "")),
        "schoolType": extracted["schoolType"] or current_prefs.get("schoolType", ""),
        "maxFeeLakhs": extracted["maxBudget"] or current_prefs.get("maxFeeLakhs", 99),
        "priorities": extracted["priorities"] or current_prefs.get("priorities", []),
        "topK": 3,
    }
    recs = recommend_schools(schools, merged)

    parts = []
    if merged["schoolType"]:
        parts.append(f"{merged['schoolType']} schools")
    if merged["board"]:
        parts.append(f"{merged['board']} curriculum")
    if merged["city"]:
        parts.append(f"in {merged['city']}")
    if float(merged["maxFeeLakhs"]) < 99:
        parts.append(f"within ₹{merged['maxFeeLakhs']}L/yr")
    if merged["priorities"]:
        parts.append(f"strong in {', '.join(merged['priorities'])}")

    summary = (
        f"I matched your profile for {' · '.join(parts)} using Python TF-IDF & weighted ML scoring."
        if parts
        else "Here are the top ML-ranked schools matching your query:"
    )

    return {
        "reply": summary,
        "extractedFilters": merged,
        "recommendations": recs,
        "engine": "python-sklearn-tfidf-v1",
    }
